// Turns whatever shape your cve.json has into one clean list + stats.
const pick = (obj, paths) => {
  for (const p of paths) {
    const v = p.split(".").reduce((a, k) => (a == null ? undefined : a[k]), obj);
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
};
 
const severityFromScore = (s) =>
  s >= 9 ? "Critical" : s >= 7 ? "High" : s >= 4 ? "Medium" : s > 0 ? "Low" : "Unknown";
 
const capitalize = (s) =>
  typeof s === "string" && s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : undefined;
 
export function normalizeCves(raw) {
  const list = Array.isArray(raw)
    ? raw
    : raw?.vulnerabilities || raw?.cves || raw?.CVE_Items || raw?.results || raw?.data || [];
 
  return list
    .map((r) => {
      const item = r && typeof r.cve === "object" ? { ...r, ...r.cve } : r;
 
      const id = pick(item, ["id", "cveId", "cve_id", "CVE", "cveMetadata.cveId", "CVE_data_meta.ID"]);
      const score = Number(
        pick(item, [
          "cvss", "cvssScore", "cvss_score", "score", "baseScore",
          "metrics.cvssMetricV31.0.cvssData.baseScore",
          "metrics.cvssMetricV30.0.cvssData.baseScore",
          "metrics.cvssMetricV2.0.cvssData.baseScore",
          "impact.baseMetricV3.cvssV3.baseScore"
        ]) ?? 0
      );
      const sevRaw = capitalize(
        pick(item, ["severity", "baseSeverity", "metrics.cvssMetricV31.0.cvssData.baseSeverity"])
      );
      const severity = ["Critical", "High", "Medium", "Low", "Info"].includes(sevRaw)
        ? sevRaw
        : severityFromScore(score);
 
      const published = pick(item, [
        "published", "publishedDate", "datePublished", "cveMetadata.datePublished", "Published"
      ]);
      const yearFromDate = published ? new Date(published).getFullYear() : NaN;
      const yearFromId = Number(String(id || "").split("-")[1]);
      const year = Number.isFinite(yearFromDate) ? yearFromDate : yearFromId;
 
      let cwe = pick(item, ["cwe", "cweId", "cwe_id", "weakness"]);
      if (Array.isArray(cwe)) cwe = cwe[0];
 
      const summary = pick(item, ["summary", "description", "descriptions.0.value"]);
 
      return {
        id, score, severity, year, cwe: cwe ? String(cwe) : null,
        summary: typeof summary === "string" ? summary : ""
      };
    })
    .filter((c) => c.id);
}
 
export function buildCveStats(cves) {
  const severity = {};
  const years = {};
  const cwes = {};
 
  cves.forEach((c) => {
    severity[c.severity] = (severity[c.severity] || 0) + 1;
    if (Number.isFinite(c.year)) years[c.year] = (years[c.year] || 0) + 1;
    if (c.cwe) cwes[c.cwe] = (cwes[c.cwe] || 0) + 1;
  });
 
  const byYear = Object.entries(years)
    .map(([year, count]) => ({ year: Number(year), count }))
    .sort((a, b) => a.year - b.year)
    .slice(-12);
 
  const topCwe = Object.entries(cwes)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
 
  const topScored = [...cves].sort((a, b) => b.score - a.score).slice(0, 5);
 
  return { total: cves.length, severity, byYear, topCwe, topScored };
}
 