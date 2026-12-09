
import React, { useEffect, useMemo, useState } from "react";
import reconImage from "../../../assets/recon.webp";
import reconData from "../../../data/recon.json";
import "./Recon.css";
import { useLanguage } from "../../../i18n/LanguageContext.jsx";

// ======================================================
// INITIAL CONFIGURATION
// ======================================================

const INITIAL_MODULES = [
  { id: "dns", name: "DNS Intelligence", detail: "Records & configuration", enabled: true },
  { id: "subdomains", name: "Subdomain Discovery", detail: "Hosts & enumeration", enabled: true },
  { id: "whois", name: "WHOIS Lookup", detail: "Domain registration", enabled: true },
  { id: "ip", name: "IP Intelligence", detail: "Address & ASN data", enabled: true },
  { id: "ports", name: "Port Discovery", detail: "Open services", enabled: false },
  { id: "ssl", name: "SSL / TLS Analysis", detail: "Certificates & encryption", enabled: true },
  { id: "tech", name: "Technology Detection", detail: "Frameworks & servers", enabled: true },
  { id: "headers", name: "HTTP Headers", detail: "Server configuration", enabled: false },
  { id: "email", name: "Email Security", detail: "SPF, DKIM & DMARC", enabled: true },
  { id: "reverse", name: "Reverse DNS", detail: "IP-to-host mapping", enabled: false },
];

// ======================================================
// OFFLINE DEMONSTRATION DATA
// ======================================================

const RECON_SITES = reconData.sites || [];
const RECON_DNS = reconData.dns || [];
const RECON_WHOIS = reconData.whois || [];
const RECON_TECH = reconData.technologies || [];
const RECON_SERVICES = reconData.services || [];
const RECON_CERTS = reconData.certificates || [];
const RECON_FINDINGS = reconData.findings || [];

// Checks whether a hostname belongs to the target domain.
// Example: api.example.test belongs to example.test.
const belongsToDomain = (hostname, domain) => {
  if (!hostname || !domain) return false;

  const host = String(hostname).toLowerCase().trim();
  const target = String(domain).toLowerCase().trim();

  return host === target || host.endsWith(`.${target}`);
};

// ======================================================
// DATA CONVERSION HELPERS
// ======================================================

const getSubdomains = (domain) =>
  RECON_SITES
    .filter((site) => belongsToDomain(site.hostname, domain))
    .map((site) => ({
      host: site.hostname || "—",
      ip: site.ip || "—",
      status: site.status || "Unknown",
      type: site.tags?.[0] || "Host",
      source: site.discoverySource || "Dataset",
    }));

const getDNS = (domain) =>
  RECON_DNS
    .filter((record) =>
      belongsToDomain(record.domain || record.host, domain) ||
      belongsToDomain(record.host, domain)
    )
    .map((record) => ({
      host: record.host || record.domain || "—",
      record: record.record || record.type || "—",
      value: record.value || "—",
      ttl: String(record.ttl ?? "—"),
      status: record.status || "Resolved",
    }));

const getTechnologies = (domain) =>
  RECON_TECH
    .filter((item) =>
      belongsToDomain(item.hostname || item.host || item.domain, domain)
    )
    .map((item) => ({
      name: item.name || item.technology || "Unknown",
      category: item.category || "Technology",
      version: item.version || "Unknown",
      confidence: item.confidence || "Medium",
    }));

const getServices = (domain) =>
  RECON_SERVICES
    .filter((item) =>
      belongsToDomain(item.hostname || item.host || item.domain, domain)
    )
    .map((item) => ({
      port: String(item.port ?? "—"),
      protocol: item.protocol || "TCP",
      service: item.service || item.name || "Unknown",
      state: item.state || item.status || "Unknown",
      banner: item.banner || "—",
    }));

const getCertificates = (domain) =>
  RECON_CERTS
    .filter((cert) =>
      belongsToDomain(cert.hostname || cert.domain, domain)
    )
    .map((cert) => ({
      name: cert.name || cert.hostname || cert.domain || "Unknown",
      issuer: cert.issuer || "Unknown",
      valid: cert.valid || cert.validFrom || "—",
      expires: cert.expires || cert.validTo || "—",
      status: cert.status || "Unknown",
    }));

const getWhois = (domain) =>
  RECON_WHOIS.filter((item) =>
    belongsToDomain(item.domain || item.hostname, domain)
  );

const getFindings = (domain) =>
  RECON_FINDINGS.filter((item) =>
    belongsToDomain(item.domain || item.hostname, domain)
  );

// ======================================================
// SMALL UI COMPONENTS
// ======================================================

function SectionLabel({ children }) {
  const { t } = useLanguage();
  return <span className="recon-eyebrow">{t(children)}</span>;
}

function StatBlock({ number, label, note }) {
  const { t } = useLanguage();
  return (
    <div className="recon-stat">
      <span className="recon-stat-number">{number}</span>
      <span className="recon-stat-label">{t(label)}</span>
      <span className="recon-stat-note">{t(note)}</span>
    </div>
  );
}

function EmptyState({ title, description }) {
  const { t } = useLanguage();
  return (
    <div className="recon-empty">
      <span className="recon-empty-symbol">⌕</span>
      <h3>{t(title)}</h3>
      <p>{t(description)}</p>
    </div>
  );
}

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function Recon() {
  const { language, t } = useLanguage();
  // ------------------------------
  // STATES
  // ------------------------------

  const [target, setTarget] = useState("");
  const [scanMode, setScanMode] = useState("standard");
  const [modules, setModules] = useState(INITIAL_MODULES);
  const [activeTab, setActiveTab] = useState("overview");

  const [scanStatus, setScanStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [scannedTarget, setScannedTarget] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showConfiguration, setShowConfiguration] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [scanDepth, setScanDepth] = useState("Balanced");
  const [includeExternal, setIncludeExternal] = useState(false);
  const [showOnlyActive, setShowOnlyActive] = useState(false);

  // ------------------------------
  // SCAN STATUS
  // ------------------------------

  const isScanning = scanStatus === "scanning";
  const hasResults = scanStatus === "completed";

  // ------------------------------
  // SCAN PROGRESS SIMULATION
  // ------------------------------

  useEffect(() => {
    if (scanStatus !== "scanning") return;

    const timer = setInterval(() => {
      setProgress((previous) =>
        Math.min(previous + Math.floor(Math.random() * 8 + 4), 100)
      );
    }, 350);

    return () => clearInterval(timer);
  }, [scanStatus]);

  useEffect(() => {
    if (scanStatus === "scanning" && progress >= 100) {
      setScanStatus("completed");
    }
  }, [progress, scanStatus]);

  // ------------------------------
  // ENABLED MODULES
  // ------------------------------

  const enabledModules = modules.filter((module) => module.enabled);

  const toggleModule = (id) => {
    setModules((previous) =>
      previous.map((module) =>
        module.id === id
          ? { ...module, enabled: !module.enabled }
          : module
      )
    );
  };

  // ------------------------------
  // START SCAN
  // ------------------------------

  const startScan = () => {
    const cleanTarget = target
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "")
      .replace(/\.$/, "")
      .toLowerCase();

    const domainPattern =
      /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

    if (!domainPattern.test(cleanTarget)) {
      alert(t("Please enter a valid domain, such as example.com"));
      return;
    }

    // Only allow targets included in the offline dataset.
    const matchingDomain = RECON_SITES.some((site) =>
      belongsToDomain(site.hostname, cleanTarget)
    );

    if (!matchingDomain) {
      alert(
        t("This domain is not available in the offline demonstration dataset.")
      );
      return;
    }

    if (!enabledModules.length) {
      alert(t("Select at least one reconnaissance module."));
      return;
    }

    setTarget(cleanTarget);
    setScannedTarget(cleanTarget);
    setProgress(0);
    setActiveTab("overview");
    setSearch("");
    setStatusFilter("All");
    setShowOnlyActive(false);
    setScanStatus("scanning");
  };

  // ------------------------------
  // STOP SCAN
  // ------------------------------

  const stopScan = () => {
    setScanStatus("stopped");
  };

  // ------------------------------
  // RESET WORKSPACE
  // ------------------------------

  const resetWorkspace = () => {
    setScanStatus("idle");
    setProgress(0);
    setTarget("");
    setScannedTarget("");
    setActiveTab("overview");
    setSearch("");
    setStatusFilter("All");
    setShowOnlyActive(false);
  };

  // ------------------------------
  // COPY TO CLIPBOARD
  // ------------------------------

  const copyValue = async (value) => {
    try {
      await navigator.clipboard.writeText(String(value));
    } catch {
      alert(t("Clipboard access is unavailable in this browser."));
    }
  };

  // ------------------------------
  // RESULT COUNTS
  // ------------------------------

  const resultCounts = useMemo(() => {
    if (!scannedTarget) {
      return {
        subdomains: 0,
        dns: 0,
        services: 0,
        technologies: 0,
        certificates: 0,
      };
    }

    return {
      subdomains: getSubdomains(scannedTarget).length,
      dns: getDNS(scannedTarget).length,
      services: getServices(scannedTarget).length,
      technologies: getTechnologies(scannedTarget).length,
      certificates: getCertificates(scannedTarget).length,
    };
  }, [scannedTarget]);

  const RESULT_TABS = [
    { id: "overview", label: "Overview", count: null },
    { id: "subdomains", label: "Subdomains", count: resultCounts.subdomains },
    { id: "dns", label: "DNS records", count: resultCounts.dns },
    { id: "ports", label: "Ports & services", count: resultCounts.services },
    { id: "tech", label: "Technologies", count: resultCounts.technologies },
    { id: "ssl", label: "Certificates", count: resultCounts.certificates },
  ];

  // ------------------------------
  // EXPORT RESULTS
  // ------------------------------

  const exportResults = () => {
    if (!hasResults || !scannedTarget) return;

    const data = {
      target: scannedTarget,
      scanStatus,
      scanMode,
      scanDepth,
      includeExternal,
      modules: enabledModules.map((module) => module.name),

      subdomains: getSubdomains(scannedTarget),
      dns: getDNS(scannedTarget),
      whois: getWhois(scannedTarget),
      services: getServices(scannedTarget),
      technologies: getTechnologies(scannedTarget),
      certificates: getCertificates(scannedTarget),
      findings: getFindings(scannedTarget),

      note:
        "Offline simulated demonstration data. No live scan was performed.",
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${scannedTarget}-report.json`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ------------------------------
  // CURRENT TABLE ROWS
  // ------------------------------

  const currentRows = useMemo(() => {
    if (!scannedTarget) return [];

    let rows = [];

    if (activeTab === "subdomains") {
      rows = getSubdomains(scannedTarget);
    }

    if (activeTab === "dns") {
      rows = getDNS(scannedTarget);
    }

    if (activeTab === "ports") {
      rows = getServices(scannedTarget);
    }

    if (activeTab === "tech") {
      rows = getTechnologies(scannedTarget);
    }

    if (activeTab === "ssl") {
      rows = getCertificates(scannedTarget);
    }

    return rows.filter((row) => {
      const matchesSearch = Object.values(row).some((value) =>
        String(value).toLowerCase().includes(search.toLowerCase())
      );

      const matchesStatus =
        statusFilter === "All" ||
        row.status === statusFilter ||
        row.state === statusFilter ||
        row.confidence === statusFilter;

      const matchesActive =
        !showOnlyActive ||
        row.status === "Active" ||
        row.state === "Open";

      return matchesSearch && matchesStatus && matchesActive;
    });
  }, [
    activeTab,
    scannedTarget,
    search,
    statusFilter,
    showOnlyActive,
  ]);

  // ------------------------------
  // TABLE RENDERER
  // ------------------------------

  const renderTable = () => {
    if (!currentRows.length) {
      return (
        <EmptyState
          title={t("No matching results")}
          description={t("Try changing your search or filters.")}
        />
      );
    }

    const columns = {
      subdomains: [
        "Host",
        "IP address",
        "Status",
        "Type",
        "Discovery source",
      ],
      dns: ["Domain", "Type", "Value", "TTL", "Status"],
      ports: ["Port", "Protocol", "Service", "State", "Banner"],
      tech: ["Technology", "Category", "Version", "Confidence"],
      ssl: ["Certificate", "Issuer", "Valid from", "Expires", "Status"],
    }[activeTab];

    const keys = {
      subdomains: ["host", "ip", "status", "type", "source"],
      dns: ["host", "record", "value", "ttl", "status"],
      ports: ["port", "protocol", "service", "state", "banner"],
      tech: ["name", "category", "version", "confidence"],
      ssl: ["name", "issuer", "valid", "expires", "status"],
    }[activeTab];

    return (
      <div className="recon-table-scroll">
        <table className="recon-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{t(column)}</th>
              ))}
              <th>{t("Action")}</th>
            </tr>
          </thead>

          <tbody>
            {currentRows.map((row, index) => (
              <tr key={`${activeTab}-${index}`}>
                {keys.map((key) => (
                  <td key={key}>
                    {["status", "state"].includes(key) ? (
                      <span
                        className={`recon-status status-${String(
                          row[key]
                        ).toLowerCase()}`}
                      >
                        <i /> {t(row[key])}
                      </span>
                    ) : (
                      <span
                        className={
                          key === "host" || key === "name"
                            ? "recon-mono strong"
                            : "recon-mono"
                        }
                      >
                        {row[key]}
                      </span>
                    )}
                  </td>
                ))}

                <td>
                  <button
                    className="recon-copy-button"
                    onClick={() =>
                      copyValue(Object.values(row).join(" | "))
                    }
                  >
                    {t("Copy")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // ======================================================
  // JSX
  // ======================================================

  return (
    <main className="recon-page">

      {/* INTRODUCTION / TARGET SEARCH */}

      <section className="recon-hero">
        <div className="recon-hero-decoration recon-decoration-one" />
        <div className="recon-hero-decoration recon-decoration-two" />

        <div className="recon-hero-copy">
          <SectionLabel>ARDENRECON / DOMAIN INTELLIGENCE</SectionLabel>

          <h1>
            {t("Know your domain.")}
            <br />
            <span>{t("Understand its footprint.")}</span>
          </h1>

          <p>
            {t("Explore the infrastructure behind a domain. Discover subdomains, analyze DNS records and investigate the technologies that power the web.")}
          </p>

          <div className="recon-hero-meta">
            <span>{t("DOMAIN RECONNAISSANCE")}</span>
            <span className="recon-meta-divider" />
            <span>{t("PASSIVE & CONFIGURABLE ANALYSIS")}</span>
          </div>
        </div>

        <div className="recon-hero-art">
          <img className="recon-hero-image" src={reconImage} alt="" />
        </div>

        <div className="recon-target-panel">
          <div className="recon-target-heading">
            <div>
              <span className="recon-target-index">01 / {t("NEW INVESTIGATION")}</span>
              <h2>{t("Enter your target")}</h2>
              <p>
                {t("Start with a domain name. We'll organize the intelligence around it.")}
              </p>
            </div>

            <span className="recon-target-mark">ARDEN / RECON</span>
          </div>

          <div className="recon-target-input-row">
            <div className="recon-domain-input">
              <span className="recon-input-prefix">https://</span>

              <input
                type="text"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                onKeyDown={(event) =>
                  event.key === "Enter" && startScan()
                }
                placeholder="example.com"
                disabled={isScanning}
                aria-label={t("Target domain")}
              />

              {target && (
                <button
                  onClick={() => setTarget("")}
                  aria-label={t("Clear target")}
                >
                  ×
                </button>
              )}
            </div>

            <button
              className="recon-primary-button"
              onClick={startScan}
              disabled={isScanning}
            >
              {isScanning ? t("Scanning...") : t("Start reconnaissance")}
              <span>↗</span>
            </button>
          </div>

          <div className="recon-target-footer">
            <span>{t("DOMAIN TARGET")}</span>
            <span>
              {t("Only investigate domains you own or are authorized to assess.")}
            </span>
          </div>
        </div>
      </section>

      {/* CONFIGURATION */}

      <section className="recon-config-section">
        <div className="recon-section-heading">
          <div>
            <SectionLabel>02 / INVESTIGATION SETUP</SectionLabel>
            <h2>{t("Configure your reconnaissance.")}</h2>
            <p>
              {t("Choose what to investigate and how deep your analysis should go.")}
            </p>
          </div>

          <button
            className="recon-text-button"
            onClick={() => setShowConfiguration(!showConfiguration)}
          >
            {showConfiguration
              ? t("Hide configuration −")
              : t("Configure scan +")}
          </button>
        </div>

        <div className="recon-mode-row">
          {[
            {
              id: "quick",
              title: "Quick scan",
              description: "Essential domain information",
              time: "Lightweight",
            },
            {
              id: "standard",
              title: "Standard scan",
              description: "A balanced intelligence overview",
              time: "Recommended",
            },
            {
              id: "deep",
              title: "Deep scan",
              description: "Extended module coverage",
              time: "More extensive",
            },
          ].map((mode) => (
            <button
              key={mode.id}
              className={`recon-mode ${
                scanMode === mode.id ? "selected" : ""
              }`}
              onClick={() => setScanMode(mode.id)}
              type="button"
            >
              <span className="recon-mode-radio" />
              <span className="recon-mode-title">{t(mode.title)}</span>
              <span className="recon-mode-description">
                {t(mode.description)}
              </span>
              <span className="recon-mode-time">{t(mode.time)}</span>
            </button>
          ))}
        </div>

        {showConfiguration && (
          <div className="recon-configuration">
            <div className="recon-config-top">
              <div>
                <span className="recon-config-label">{t("MODULE SELECTION")}</span>
                <h3>{t("What should we investigate?")}</h3>
                <p>
                  {t("Enable the modules you want included in this investigation.")}
                </p>
              </div>

              <div className="recon-module-actions">
                <button
                  onClick={() =>
                    setModules((prev) =>
                      prev.map((module) => ({
                        ...module,
                        enabled: true,
                      }))
                    )
                  }
                >
                  {t("Select all")}
                </button>

                <button
                  onClick={() =>
                    setModules((prev) =>
                      prev.map((module) => ({
                        ...module,
                        enabled: false,
                      }))
                    )
                  }
                >
                  {t("Clear all")}
                </button>
              </div>
            </div>

            <div className="recon-module-list">
              {modules.map((module, index) => (
                <button
                  key={module.id}
                  className={`recon-module ${
                    module.enabled ? "enabled" : ""
                  }`}
                  onClick={() => toggleModule(module.id)}
                  type="button"
                >
                  <span className="recon-module-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="recon-module-copy">
                    <strong>{t(module.name)}</strong>
                    <small>{t(module.detail)}</small>
                  </span>

                  <span
                    className={`recon-toggle ${
                      module.enabled ? "on" : ""
                    }`}
                  >
                    <i />
                  </span>
                </button>
              ))}
            </div>

            <div className="recon-advanced">
              <button
                className="recon-advanced-trigger"
                onClick={() => setShowAdvanced(!showAdvanced)}
                type="button"
              >
                <span>{t("Advanced scan settings")}</span>
                <span>{showAdvanced ? "−" : "+"}</span>
              </button>

              {showAdvanced && (
                <div className="recon-advanced-content">
                  <label>
                    <span>{t("Enumeration depth")}</span>

                    <select
                      value={scanDepth}
                      onChange={(e) => setScanDepth(e.target.value)}
                    >
                      <option value="Light">{t("Light scan")}</option>
                      <option value="Balanced">{t("Balanced")}</option>
                      <option value="Extensive">{t("Extensive")}</option>
                    </select>
                  </label>

                  <label className="recon-checkbox-setting">
                    <input
                      type="checkbox"
                      checked={includeExternal}
                      onChange={(e) =>
                        setIncludeExternal(e.target.checked)
                      }
                    />
                    {t("Include externally referenced domains")}
                  </label>
                </div>
              )}
            </div>

            <div className="recon-config-bottom">
              <span>
                {enabledModules.length} / {modules.length} {t("modules enabled")}
              </span>

              <button
                className="recon-primary-button"
                onClick={startScan}
                disabled={isScanning}
              >
                {t("Apply & start scan")} ↗
              </button>
            </div>
          </div>
        )}
      </section>

      {/* SCAN PROGRESS */}

      {(isScanning || hasResults || scanStatus === "stopped") && (
        <section className="recon-progress-section">
          <div className="recon-progress-heading">
            <div>
              <SectionLabel>03 / INVESTIGATION STATUS</SectionLabel>

              <h2>
                {isScanning
                  ? t("Mapping your digital footprint.")
                  : hasResults
                    ? t("Investigation completed.")
                    : t("Investigation paused.")}
              </h2>

              <p>
                {t("Target")}: <strong>{scannedTarget}</strong>
              </p>
            </div>

            <span
              className={`recon-scan-badge ${
                isScanning
                  ? "running"
                  : hasResults
                  ? "done"
                  : "paused"
              }`}
            >
              <i />
              {isScanning
                ? t("IN PROGRESS")
                : hasResults
                ? t("COMPLETED")
                : t("STOPPED")}
            </span>
          </div>

          <div className="recon-progress-track">
            <div style={{ width: `${progress}%` }} />
          </div>

          <div className="recon-progress-bottom">
            <span>{progress}% {t("complete")}</span>

            <span>
              {isScanning
                ? t("Analyzing selected modules...")
                : hasResults
                ? t("All selected modules processed.")
                : t("Scan stopped by user.")}
            </span>

            {isScanning && (
              <button onClick={stopScan}>{t("Stop scan")}</button>
            )}

            {scanStatus === "stopped" && (
              <button onClick={() => setScanStatus("idle")}>
                {t("Dismiss")}
              </button>
            )}
          </div>
        </section>
      )}

      {/* RESULTS EXPLORER */}

      <section className="recon-results-section">
        <div className="recon-results-heading">
          <div>
            <SectionLabel>04 / INTELLIGENCE EXPLORER</SectionLabel>
            <h2>{t("Explore your findings.")}</h2>

            <p>
              {hasResults
                ? `${t("Viewing demonstration intelligence for")} ${scannedTarget}.`
                : t("Your collected domain intelligence will appear here.")}
            </p>
          </div>

          <div className="recon-results-actions">
            <button
              className="recon-outline-button"
              onClick={resetWorkspace}
            >
              {t("New investigation")}
            </button>

            <button
              className="recon-primary-button"
              onClick={exportResults}
              disabled={!hasResults}
            >
              {t("Export report")} ↓
            </button>
          </div>
        </div>

        <div className="recon-stats-strip">
          <StatBlock
            number={hasResults ? resultCounts.subdomains : "—"}
            label="Subdomains"
            note="Discovered hosts"
          />

          <StatBlock
            number={hasResults ? resultCounts.dns : "—"}
            label="DNS records"
            note="Resolved entries"
          />

          <StatBlock
            number={hasResults ? resultCounts.technologies : "—"}
            label="Technologies"
            note="Detected components"
          />

          <StatBlock
            number={hasResults ? resultCounts.certificates : "—"}
            label="Certificates"
            note="TLS certificates"
          />
        </div>

        <div className="recon-explorer">
          <div className="recon-explorer-top">
            <div>
              <span className="recon-explorer-kicker">
                {t("TARGET INTELLIGENCE")}
              </span>

              <h3>{scannedTarget || t("No target selected")}</h3>
            </div>

            <span className="recon-demo-label">{t("DEMO DATA")}</span>
          </div>

          <div className="recon-tabs">
            {RESULT_TABS.map((tab) => (
              <button
                key={tab.id}
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearch("");
                  setStatusFilter("All");
                }}
              >
                {t(tab.label)}

                {tab.count !== null && (
                  <span>{hasResults ? tab.count : "—"}</span>
                )}
              </button>
            ))}
          </div>

          {activeTab === "overview" ? (
            <div className="recon-overview">
              {!hasResults ? (
                <EmptyState
                  title={t("Your intelligence starts here.")}
                  description={t("Enter a target domain and start a reconnaissance investigation to explore its results.")}
                />
              ) : (
                <>
                  <div className="recon-overview-intro">
                    <div>
                      <SectionLabel>INVESTIGATION SUMMARY</SectionLabel>

                      <h3>
                        {t("A snapshot of the discovered infrastructure.")}
                      </h3>

                      <p>
                        {t("These are illustrative results for the frontend demonstration.")}
                      </p>
                    </div>

                    <div className="recon-overview-score">
                      <span>{t("MODULES ENABLED")}</span>
                      <strong>{enabledModules.length}</strong>
                      <small>{t("Selected modules")}</small>
                    </div>
                  </div>

                  <div className="recon-overview-columns">
                    <div className="recon-breakdown">
                      <h4>{t("Asset distribution")}</h4>

                      {[
                        [
                          "Subdomains",
                          resultCounts.subdomains,
                          `${resultCounts.subdomains} discovered`,
                        ],
                        [
                          "DNS records",
                          resultCounts.dns,
                          `${resultCounts.dns} resolved`,
                        ],
                        [
                          "Technologies",
                          resultCounts.technologies,
                          `${resultCounts.technologies} detected`,
                        ],
                        [
                          "Certificates",
                          resultCounts.certificates,
                          `${resultCounts.certificates} identified`,
                        ],
                      ].map(([label, value, note]) => (
                        <div
                          className="recon-breakdown-row"
                          key={label}
                        >
                          <div>
                            <strong>{label}</strong>
                            <span>{note}</span>
                          </div>

                          <div className="recon-breakdown-bar">
                            <i
                              style={{
                                width: `${
                                  resultCounts.subdomains +
                                    resultCounts.dns +
                                    resultCounts.technologies +
                                    resultCounts.certificates === 0
                                    ? 0
                                    : (value /
                                        Math.max(
                                          resultCounts.subdomains,
                                          resultCounts.dns,
                                          resultCounts.technologies,
                                          resultCounts.certificates,
                                          1
                                        )) *
                                      100
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="recon-observations">
                      <h4>{t("Investigation notes")}</h4>

                      <div className="recon-observation-item">
                        <span className="observation-dot blue" />

                        <div>
                          <strong>{t("Infrastructure discovered")}</strong>
                          <p>
                            {resultCounts.subdomains} {t("matching hosts are available in the demonstration dataset.")}
                          </p>
                        </div>
                      </div>

                      <div className="recon-observation-item">
                        <span className="observation-dot green" />

                        <div>
                          <strong>{t("Certificates identified")}</strong>
                          <p>
                            {resultCounts.certificates} {t("illustrative certificate entries are available.")}
                          </p>
                        </div>
                      </div>

                      <div className="recon-observation-item">
                        <span className="observation-dot orange" />

                        <div>
                          <strong>{t("Review configuration")}</strong>
                          <p>
                            {t("Investigate discovered services and security settings further.")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="recon-data-panel">
              <div className="recon-data-toolbar">
                <div className="recon-data-title">
                  <strong>
                    {RESULT_TABS.find((tab) => tab.id === activeTab)?.label}
                  </strong>

                  <span>
                    {hasResults
                      ? `${currentRows.length} ${t("entries shown")}`
                      : t("Waiting for investigation")}
                  </span>
                </div>

                <div className="recon-data-filters">
                  <input
                    type="search"
                    placeholder={t("Search results...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">{t("All")}</option>
                    <option value="Active">{t("Active")}</option>
                    <option value="Inactive">{t("Inactive")}</option>
                    <option value="Open">{t("Open")}</option>
                    <option value="Closed">{t("Closed")}</option>
                    <option value="Filtered">{t("Filtered")}</option>
                    <option value="High">{t("High")}</option>
                    <option value="Medium">{t("Medium")}</option>
                    <option value="Low">{t("Low")}</option>
                    <option value="Valid">{t("Valid")}</option>
                  </select>

                  {activeTab === "subdomains" && (
                    <label className="recon-active-filter">
                      <input
                        type="checkbox"
                        checked={showOnlyActive}
                        onChange={(e) =>
                          setShowOnlyActive(e.target.checked)
                        }
                      />
                      {t("Active only")}
                    </label>
                  )}
                </div>
              </div>

              {hasResults ? (
                renderTable()
              ) : (
                <EmptyState
                  title={t("No investigation data yet.")}
                  description={t("Start a scan to populate this explorer with demonstration results.")}
                />
              )}
            </div>
          )}
        </div>
      </section>

      {/* ADDITIONAL INTELLIGENCE MODULES */}

      <section className="recon-discovery-section">
        <div className="recon-discovery-copy">
          <SectionLabel>05 / {t("GO FURTHER")}</SectionLabel>

          <h2>{t("There is more to discover beneath the surface.")}</h2>

          <p>
            {t("Domain reconnaissance is only the beginning. Explore additional intelligence areas to understand the wider infrastructure, configuration and exposure of your authorized targets.")}
          </p>
        </div>

        <div className="recon-discovery-art">
          <span className="recon-discovery-art-ring" />
          <span className="recon-discovery-art-core">AR</span>
        </div>

        <div className="recon-discovery-links">
          {[
            ["01", "Network intelligence", "ASN, routing and IP ownership"],
            ["02", "Email authentication", "SPF, DKIM and DMARC"],
            ["03", "Web configuration", "Headers and server responses"],
            ["04", "Historical footprint", "Previously observed domain data"],
          ].map(([number, title, description]) => (
            <div className="recon-discovery-link" key={number}>
              <span>{number}</span>

              <div>
                <strong>{t(title)}</strong>
                <small>{t(description)}</small>
              </div>

              <span className="recon-discovery-arrow">↗</span>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}

      <footer className="recon-footer">
        <span>{t("ARDENRECON / DOMAIN INTELLIGENCE")}</span>
        <span>{t("DISCOVER. INVESTIGATE. UNDERSTAND.")}</span>
      </footer>
    </main>
  );
}
