
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

const OUTPUT = path.join(ROOT, "src/data/cves.json");
const TEMP_OUTPUT = `${OUTPUT}.tmp`;
const BACKUP_OUTPUT = `${OUTPUT}.bak`;

const API_URL = "https://services.nvd.nist.gov/rest/json/cves/2.0";

const TARGET_COUNT = 500;
const FIRST_YEAR = 2020;
const PAGE_LIMIT = 2000;

const API_KEY = process.env.NVD_API_KEY || "";

const REQUEST_DELAY = API_KEY ? 700 : 6200;

let lastRequestAt = 0;

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function dateString(date) {
  return date.toISOString().slice(0, 10);
}

function getQuarterWindows(year) {
  const today = new Date();
  const windows = [];

  for (let quarter = 0; quarter < 4; quarter++) {
    const start = new Date(Date.UTC(year, quarter * 3, 1));

    const end = new Date(
      Date.UTC(year, quarter * 3 + 3, 0)
    );

    if (start > today) continue;

    const actualEnd = end > today ? today : end;

    windows.push({
      start: dateString(start),
      end: dateString(actualEnd)
    });
  }

  return windows;
}

async function fetchNvd(url) {
  const elapsed = Date.now() - lastRequestAt;

  if (elapsed < REQUEST_DELAY) {
    await sleep(REQUEST_DELAY - elapsed);
  }

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      lastRequestAt = Date.now();

      const response = await fetch(url, {
        headers: API_KEY
          ? { apiKey: API_KEY }
          : {},
        signal: AbortSignal.timeout(45000)
      });

      if (response.status === 429 || response.status >= 500) {
        if (attempt === 5) {
          throw new Error(`NVD returned HTTP ${response.status}`);
        }

        const wait = Math.min(15000 * attempt, 60000);

        console.log(
          `NVD temporarily unavailable. Retrying in ${wait / 1000}s...`
        );

        await sleep(wait);
        continue;
      }

      if (!response.ok) {
        const body = await response.text();

        throw new Error(
          `NVD HTTP ${response.status}: ${body.slice(0, 500)}`
        );
      }

      return await response.json();
    } catch (error) {
      if (attempt === 5) throw error;

      console.log(
        `Request failed (${attempt}/5): ${error.message}`
      );

      await sleep(5000 * attempt);
    }
  }
}

function getCvss(cve) {
  const metricTypes = [
    "cvssMetricV40",
    "cvssMetricV31",
    "cvssMetricV30",
    "cvssMetricV2"
  ];

  for (const type of metricTypes) {
    const metrics = cve.metrics?.[type];

    if (!metrics?.length) continue;

    const metric =
      metrics.find((item) => item.type === "Primary") ||
      metrics[0];

    const data = metric.cvssData;

    const score = Number.isFinite(Number(data?.baseScore))
      ? Number(data.baseScore)
      : null;

    return {
      score,
      severity:
        metric.baseSeverity ||
        data?.baseSeverity ||
        null
    };
  }

  return {
    score: null,
    severity: null
  };
}

function normalizeSeverity(reported, score) {
  const value = String(reported || "").toUpperCase();

  if (["CRITICAL", "HIGH", "MEDIUM", "LOW"].includes(value)) {
    return value.charAt(0) + value.slice(1).toLowerCase();
  }

  if (score === null) return "Unknown";

  if (score >= 9.0) return "Critical";
  if (score >= 7.0) return "High";
  if (score >= 4.0) return "Medium";
  if (score > 0) return "Low";

  return "Unknown";
}

function cleanCpeValue(value) {
  if (!value || value === "*" || value === "-") {
    return null;
  }

  return value
    .replace(/\\:/g, ":")
    .replace(/\\_/g, "_");
}

function collectCpeMatches(configurations = []) {
  const matches = [];

  function visit(value) {
    if (!value || typeof value !== "object") return;

    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }

    if (Array.isArray(value.cpeMatch)) {
      matches.push(...value.cpeMatch);
    }

    for (const [key, child] of Object.entries(value)) {
      if (key !== "cpeMatch") {
        visit(child);
      }
    }
  }

  visit(configurations);

  return matches;
}

function parseCpe(criteria) {
  if (!criteria) return null;

  const parts = criteria.split(":");

  if (parts.length < 6) return null;

  return {
    vendor: cleanCpeValue(parts[3]),
    product: cleanCpeValue(parts[4]),
    version: cleanCpeValue(parts[5])
  };
}

const CWE_CATEGORIES = {
  "CWE-20": "Improper Input Validation",
  "CWE-22": "Path Traversal",
  "CWE-78": "OS Command Injection",
  "CWE-79": "Cross-Site Scripting",
  "CWE-89": "SQL Injection",
  "CWE-94": "Code Injection",
  "CWE-287": "Improper Authentication",
  "CWE-269": "Privilege Management",
  "CWE-352": "Cross-Site Request Forgery",
  "CWE-434": "Unrestricted File Upload",
  "CWE-416": "Use After Free",
  "CWE-476": "NULL Pointer Dereference",
  "CWE-787": "Out-of-bounds Write",
  "CWE-125": "Out-of-bounds Read",
  "CWE-200": "Information Exposure",
  "CWE-862": "Missing Authorization"
};

function getCategory(cve) {
  const weaknesses = cve.weaknesses || [];

  for (const weakness of weaknesses) {
    for (const description of weakness.description || []) {
      const cwe = description.value;

      if (CWE_CATEGORIES[cwe]) {
        return CWE_CATEGORIES[cwe];
      }
    }
  }

  const description =
    cve.descriptions?.find((item) => item.lang === "en")
      ?.value?.toLowerCase() || "";

  if (description.includes("cross-site scripting")) {
    return "Cross-Site Scripting";
  }

  if (description.includes("sql injection")) {
    return "SQL Injection";
  }

  if (description.includes("command injection")) {
    return "OS Command Injection";
  }

  if (description.includes("buffer overflow")) {
    return "Buffer Overflow";
  }

  if (description.includes("path traversal")) {
    return "Path Traversal";
  }

  return "Other";
}

function normalizeCve(item) {
  const cve = item.cve;

  if (!cve || cve.vulnStatus === "Rejected") {
    return null;
  }

  const description =
    cve.descriptions?.find((item) => item.lang === "en")
      ?.value || "No English description available.";

  const cvss = getCvss(cve);

  const severity = normalizeSeverity(
    cvss.severity,
    cvss.score
  );

  const cpeMatches = collectCpeMatches(
    cve.configurations
  );

  const parsedProducts = cpeMatches
    .map((match) => ({
      ...parseCpe(match.criteria),
      match
    }))
    .filter((product) => product?.product);

  const mainProduct = parsedProducts.find(
    (product) =>
      product.vendor &&
      product.product
  );

  const vendor = mainProduct?.vendor || "Unknown";
  const product = mainProduct?.product || "Unknown";

  const affectedVersions = [
    ...new Set(
      parsedProducts.map((entry) => {
        const version = entry.version;
        const match = entry.match;

        if (version && version !== "Unknown") {
          return version;
        }

        if (
          match.versionStartIncluding ||
          match.versionStartExcluding ||
          match.versionEndIncluding ||
          match.versionEndExcluding
        ) {
          const start =
            match.versionStartIncluding ||
            match.versionStartExcluding;

          const end =
            match.versionEndIncluding ||
            match.versionEndExcluding;

          return `${start || "*"} to ${end || "*"}`;
        }

        return null;
      }).filter(Boolean)
    )
  ].slice(0, 10);

  const titleDescription = description
    .split(/[.!?]\s/)
    [0]
    .slice(0, 130);

  const title =
    product !== "Unknown"
      ? `${product} - ${titleDescription}`
      : titleDescription;

  const references = [
    ...new Set(
      (cve.references || [])
        .map((reference) => reference.url)
        .filter(Boolean)
    )
  ].slice(0, 10);

  return {
    id: cve.id,
    title,
    description,
    severity,
    cvss: cvss.score,
    published: cve.published?.slice(0, 10) || null,
    vendor,
    product,
    affectedVersions,
    category: getCategory(cve),
    references
  };
}

async function fetchWindow(start, end) {
  const baseParams = new URLSearchParams({
    pubStartDate: `${start}T00:00:00.000`,
    pubEndDate: `${end}T23:59:59.999`
  });

  console.log(`\nFetching ${start} -> ${end}`);

  // First request: obtain the total number of records.
  const countParams = new URLSearchParams(baseParams);

  countParams.set("resultsPerPage", "1");

  const metadata = await fetchNvd(
    `${API_URL}?${countParams}`
  );

  const total = metadata.totalResults || 0;

  if (!total) {
    console.log("No records found.");
    return [];
  }

  // NVD allows a maximum of 2,000 records per page.
  // Fetch the latest page within this date window.
  const pageSize = Math.min(total, PAGE_LIMIT);

  const startIndex = Math.max(
    0,
    total - pageSize
  );

  const pageParams = new URLSearchParams(baseParams);

  pageParams.set("resultsPerPage", String(pageSize));
  pageParams.set("startIndex", String(startIndex));

  const result = await fetchNvd(
    `${API_URL}?${pageParams}`
  );

  const records = (result.vulnerabilities || [])
    .map(normalizeCve)
    .filter(Boolean);

  console.log(
    `Found ${records.length} usable records out of ${total}.`
  );

  return records;
}

function evenlyPick(items, count) {
  if (count <= 0) return [];

  if (count >= items.length) {
    return [...items];
  }

  return Array.from(
    { length: count },
    (_, index) => {
      const position = Math.floor(
        ((index + 0.5) * items.length) / count
      );

      return items[position];
    }
  );
}

function getSeverityQuotas(target) {
  const weights = {
    Critical: 0.15,
    High: 0.35,
    Medium: 0.35,
    Low: 0.15
  };

  const quotas = {};
  const fractions = [];

  let allocated = 0;

  for (const [severity, weight] of Object.entries(weights)) {
    const raw = target * weight;
    const base = Math.floor(raw);

    quotas[severity] = base;
    allocated += base;

    fractions.push({
      severity,
      fraction: raw - base
    });
  }

  fractions.sort(
    (a, b) => b.fraction - a.fraction
  );

  for (let i = 0; i < target - allocated; i++) {
    quotas[fractions[i].severity]++;
  }

  return quotas;
}

function selectYear(records, target) {
  const selected = [];
  const selectedIds = new Set();

  const quotas = getSeverityQuotas(target);

  const chronological = (a, b) =>
    (a.published || "").localeCompare(b.published || "");

  // First, select records across severity categories.
  for (const [severity, quota] of Object.entries(quotas)) {
    const group = records
      .filter((record) => record.severity === severity)
      .sort(chronological);

    const picked = evenlyPick(
      group,
      Math.min(quota, group.length)
    );

    for (const record of picked) {
      if (selectedIds.has(record.id)) continue;

      selected.push(record);
      selectedIds.add(record.id);
    }
  }

  // Fill any remaining slots with other available CVEs.
  const remaining = records
    .filter((record) => !selectedIds.has(record.id))
    .sort(chronological);

  const extra = evenlyPick(
    remaining,
    Math.min(target - selected.length, remaining.length)
  );

  selected.push(...extra);

  return selected;
}

async function main() {
  console.log("==================================");
  console.log(" ArdenRecon CVE Dataset Importer");
  console.log("==================================");

  console.log(`Target records: ${TARGET_COUNT}`);
  console.log(`First year: ${FIRST_YEAR}`);
  console.log(`Source: NVD`);
  console.log(`API key: ${API_KEY ? "Configured" : "Not configured"}`);

  const currentYear = new Date().getUTCFullYear();

  const years = [];

  for (let year = FIRST_YEAR; year <= currentYear; year++) {
    years.push(year);
  }

  const candidates = [];

  // Retrieve records from all four quarters of each year.
  for (const year of years) {
    console.log(`\n========== YEAR ${year} ==========`);

    for (const window of getQuarterWindows(year)) {
      const records = await fetchWindow(
        window.start,
        window.end
      );

      candidates.push(...records);
    }
  }

  // Remove duplicate CVE IDs.
  const uniqueRecords = [
    ...new Map(
      candidates.map((record) => [record.id, record])
    ).values()
  ];

  console.log("\n==================================");
  console.log(`Unique candidate CVEs: ${uniqueRecords.length}`);
  console.log("==================================");

  if (uniqueRecords.length < TARGET_COUNT) {
    throw new Error(
      `Only ${uniqueRecords.length} records were collected. ` +
      `Expected at least ${TARGET_COUNT}. ` +
      "The existing cves.json has not been replaced."
    );
  }

  // Distribute the 500 records across all years.
  const baseTarget = Math.floor(
    TARGET_COUNT / years.length
  );

  const remainder = TARGET_COUNT % years.length;

  const selected = [];

  years.forEach((year, index) => {
    const extra =
      index >= years.length - remainder ? 1 : 0;

    const target = baseTarget + extra;

    const yearRecords = uniqueRecords.filter(
      (record) =>
        Number(record.published?.slice(0, 4)) === year
    );

    const yearSelection = selectYear(
      yearRecords,
      target
    );

    console.log(
      `${year}: selected ${yearSelection.length}/${target}`
    );

    selected.push(...yearSelection);
  });

  // If any year had insufficient records, fill from the
  // remaining collected records.
  const selectedIds = new Set(
    selected.map((record) => record.id)
  );

  if (selected.length < TARGET_COUNT) {
    const remaining = uniqueRecords
      .filter((record) => !selectedIds.has(record.id))
      .sort((a, b) =>
        (a.published || "").localeCompare(b.published || "")
      );

    selected.push(
      ...evenlyPick(
        remaining,
        TARGET_COUNT - selected.length
      )
    );
  }

  const finalRecords = selected
    .slice(0, TARGET_COUNT)
    .sort((a, b) =>
      (b.published || "").localeCompare(a.published || "")
    );

  if (finalRecords.length !== TARGET_COUNT) {
    throw new Error(
      `Could not produce exactly ${TARGET_COUNT} records.`
    );
  }

  await fs.mkdir(path.dirname(OUTPUT), {
    recursive: true
  });

  // Preserve the previous dataset before replacing it.
  try {
    await fs.access(OUTPUT);
    await fs.copyFile(OUTPUT, BACKUP_OUTPUT);

    console.log("\nPrevious dataset backed up.");
  } catch {
    // No existing dataset; nothing to back up.
  }

  await fs.writeFile(
    TEMP_OUTPUT,
    JSON.stringify(finalRecords, null, 2),
    "utf8"
  );

  await fs.rename(TEMP_OUTPUT, OUTPUT);

  // Print a summary.
  const severityCounts = {};
  const yearCounts = {};

  for (const record of finalRecords) {
    severityCounts[record.severity] =
      (severityCounts[record.severity] || 0) + 1;

    const year = record.published?.slice(0, 4) || "Unknown";

    yearCounts[year] =
      (yearCounts[year] || 0) + 1;
  }

  console.log("\n==================================");
  console.log(" IMPORT COMPLETED");
  console.log("==================================");

  console.log(`Total records: ${finalRecords.length}`);
  console.log(`Output: ${OUTPUT}`);

  console.log("\nYear distribution:");

  for (const [year, count] of Object.entries(yearCounts)) {
    console.log(`  ${year}: ${count}`);
  }

  console.log("\nSeverity distribution:");

  for (const [severity, count] of Object.entries(severityCounts)) {
    console.log(`  ${severity}: ${count}`);
  }

  console.log("\nArdenRecon CVE dataset is ready.");
}

main().catch(async (error) => {
  console.error("\nIMPORT FAILED:");
  console.error(error.message);

  try {
    await fs.unlink(TEMP_OUTPUT);
  } catch {
    // No temporary file to remove.
  }

  process.exitCode = 1;
});
