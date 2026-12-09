import { useMemo, useState } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Database,
  ExternalLink,
  X,
  RotateCcw,
  Activity,
  Bug,
  Package,
  Info,
  ArrowRight,
} from "lucide-react";

import cveRecords from "../../../data/cves.json";
import "./CVE.css";

/* ------------------------------------------------------------------
   3D ICONS
   1. Put your PNG/WEBP files in src/assets/cve/
   2. Uncomment the imports and put them in `image` below.
   While image is null, a lucide icon is shown instead (nothing breaks).
------------------------------------------------------------------- */
// import shieldTotal from "../../../assets/cve/shield-total.webp";
// import shieldCritical from "../../../assets/cve/shield-critical.webp";
// import shieldHigh from "../../../assets/cve/shield-high.webp";
// import shieldMedium from "../../../assets/cve/shield-medium.webp";
// import shieldLow from "../../../assets/cve/shield-low.webp";
// import heroArt from "../../../assets/cve/hero-bug.webp";
import heroArt from "../../../assets/heroArt.webp";
import { useLanguage } from "../../../i18n/LanguageContext.jsx";

const PAGE_SIZE = 12;

const severityOrder = { Critical: 4, High: 3, Medium: 2, Low: 1, Unknown: 0 };

const severityColors = {
  Critical: "critical",
  High: "high",
  Medium: "medium",
  Low: "low",
  Unknown: "unknown",
};

const statCards = [
  { key: "total", label: "All CVEs", description: "Records in database", Icon: Database, color: "blue", filter: "All", image: null },
  { key: "critical", label: "Critical", description: "Fix immediately", Icon: ShieldAlert, color: "red", filter: "Critical", image: null },
  { key: "high", label: "High", description: "Serious risk", Icon: Activity, color: "orange", filter: "High", image: null },
  { key: "medium", label: "Medium", description: "Moderate risk", Icon: Info, color: "yellow", filter: "Medium", image: null },
  { key: "low", label: "Low", description: "Minor risk", Icon: Bug, color: "green", filter: "Low", image: null },
];

const severityChips = ["All", "Critical", "High", "Medium", "Low"];

function normalize(value) {
  return String(value ?? "").toLowerCase().trim();
}

function formatDate(value, locale = "en-GB") {
  if (!value) return "Unknown";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getSeverity(record) {
  const severity = String(record.severity ?? "").toLowerCase();
  if (severity === "critical") return "Critical";
  if (severity === "high") return "High";
  if (severity === "medium") return "Medium";
  if (severity === "low") return "Low";
  return "Unknown";
}


function SeverityBadge({ severity }) {
  const { t } = useLanguage();

  return (
    <div className="cve-severity-inline">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="12" cy="12" r="11" fill="#f4a999" />

        <path
          d="M8.5 16.2L12 13.2L15.5 16.2"
          stroke="#1B1A1C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M8.5 12.7L12 9.7L15.5 12.7"
          stroke="#1B1A1C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M8.5 9.2L12 6.2L15.5 9.2"
          stroke="#1B1A1C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span>{t(severity)}</span>
    </div>
  );
}


function StatCard({ card, value, active, onClick }) {
  const { t } = useLanguage();
  const { Icon, image, label, description, bg } = card;

  return (
    <button
      type="button"
      className={`cve-stat-card ${active ? "active" : ""}`}
      style={bg ? { "--card": bg } : undefined}
      onClick={onClick}
    >
      <span className="cve-stat-label">{t(label)}</span>

      {image ? (
        <img src={image} alt="" className="cve-stat-image" />
      ) : (
        <span className="cve-stat-fallback">
          <Icon size={24} />
        </span>
      )}

      <p>{t(description)}</p>

      <span className="cve-stat-bottom">
        <strong>{value.toLocaleString()}</strong>
        records
        <ArrowRight size={17} />
      </span>
    </button>
  );
}

export default function CVE() {
  const { language, t } = useLanguage();
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [sortBy, setSortBy] = useState("cvss-desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCVE, setSelectedCVE] = useState(null);

  const records = Array.isArray(cveRecords) ? cveRecords : [];

  const statistics = useMemo(() => {
    return records.reduce(
      (result, record) => {
        const severity = getSeverity(record);
        result.total += 1;
        if (severity === "Critical") result.critical += 1;
        if (severity === "High") result.high += 1;
        if (severity === "Medium") result.medium += 1;
        if (severity === "Low") result.low += 1;
        return result;
      },
      { total: 0, critical: 0, high: 0, medium: 0, low: 0 }
    );
  }, [records]);

  const availableYears = useMemo(() => {
    return [
      ...new Set(
        records.map((record) => record.published?.slice(0, 4)).filter(Boolean)
      ),
    ].sort((a, b) => Number(b) - Number(a));
  }, [records]);

  const filteredRecords = useMemo(() => {
    const query = normalize(search);

    const filtered = records.filter((record) => {
      const searchableText = [
        record.id,
        record.title,
        record.description,
        record.vendor,
        record.product,
        record.category,
        ...(record.affectedVersions ?? []),
      ]
        .map(normalize)
        .join(" ");

      const matchesSearch = !query || searchableText.includes(query);
      const matchesSeverity =
        severityFilter === "All" || getSeverity(record) === severityFilter;
      const matchesYear =
        yearFilter === "All" || record.published?.startsWith(yearFilter);

      return matchesSearch && matchesSeverity && matchesYear;
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "cvss-asc":
          return (a.cvss ?? -1) - (b.cvss ?? -1);
        case "date-desc":
          return String(b.published ?? "").localeCompare(String(a.published ?? ""));
        case "date-asc":
          return String(a.published ?? "").localeCompare(String(b.published ?? ""));
        case "severity":
          return severityOrder[getSeverity(b)] - severityOrder[getSeverity(a)];
        case "cvss-desc":
        default:
          return (b.cvss ?? -1) - (a.cvss ?? -1);
      }
    });
  }, [records, search, severityFilter, yearFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRecords = filteredRecords.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasActiveFilters =
    search || severityFilter !== "All" || yearFilter !== "All" || sortBy !== "cvss-desc";

  const resetFilters = () => {
    setSearch("");
    setSeverityFilter("All");
    setYearFilter("All");
    setSortBy("cvss-desc");
    setCurrentPage(1);
  };

  const updateSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const updateSeverity = (value) => {
    setSeverityFilter(value);
    setCurrentPage(1);
  };

  const updateYear = (value) => {
    setYearFilter(value);
    setCurrentPage(1);
  };

  const updateSort = (value) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const scrollToDatabase = () =>
    document
      .getElementById("cve-database")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="cve-page">
      {/* HERO with main search */}
      <section className="cve-hero">
        <div className="cve-hero-text">
          <h1>{t("CVE Explorer")}</h1>
          <p>
            {t("Search ")}{statistics.total.toLocaleString()}{" "}{t("known vulnerabilities by CVE ID, vendor, product or keyword.")}
          </p>

          <div className="cve-hero-search">
            <Search size={20} />
            <input
              type="text"
              placeholder={t("Search CVE ID, vendor, product or keyword")}
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && scrollToDatabase()}
            />
            {search && (
              <button
                className="cve-clear-search"
                onClick={() => updateSearch("")}
                aria-label={t("Clear search")}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {heroArt && <img src={heroArt} alt="" className="cve-hero-art" />}
      </section>

      {/* STATS: click a card to filter */}
      <section className="cve-stats-grid">
        {statCards.map((card) => (
          <StatCard
            key={card.key}
            card={card}
            value={statistics[card.key]}
            active={severityFilter === card.filter}
            onClick={() => {
              updateSeverity(card.filter);
              scrollToDatabase();
            }}
          />
        ))}
      </section>

      {/* DATABASE */}
      <section className="cve-database-section" id="cve-database">
        <div className="cve-database-heading">
          <div>
            <h2>{t("All vulnerabilities")}</h2>
            <p>{t("Select a record to see its details, affected versions and references.")}</p>
          </div>

          <div className="cve-result-count">
            <strong>{filteredRecords.length.toLocaleString()}</strong> {t("results")}
          </div>
        </div>

        {/* TOOLBAR */}
        <div className="cve-toolbar">
          {severityChips.map((chip) => (
            <button
              key={chip}
              className={`cve-chip ${severityFilter === chip ? "active" : ""}`}
              onClick={() => updateSeverity(chip)}
            >
              {chip}
            </button>
          ))}

          <span className="cve-toolbar-spacer" />

          <select
            className="cve-select"
            value={yearFilter}
            onChange={(event) => updateYear(event.target.value)}
            aria-label={t("Publication year")}
          >
            <option value="All">{t("All years")}</option>
            {availableYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <select
            className="cve-select"
            value={sortBy}
            onChange={(event) => updateSort(event.target.value)}
            aria-label={t("Sort by")}
          >
            <option value="cvss-desc">{t("Highest CVSS")}</option>
            <option value="cvss-asc">{t("Lowest CVSS")}</option>
            <option value="severity">{t("Severity")}</option>
            <option value="date-desc">{t("Newest first")}</option>
            <option value="date-asc">{t("Oldest first")}</option>
          </select>

          {hasActiveFilters && (
            <button className="cve-reset-button" onClick={resetFilters}>
              <RotateCcw size={14} />
              {t("Reset")}
            </button>
          )}
        </div>

        {/* TABLE */}
        <div className="cve-table-wrapper">
          <table className="cve-table">
            <thead>
              <tr>
                <th>{t("Vulnerability")}</th>
                <th>{t("Severity")}</th>
                <th>CVSS</th>
                <th>{t("Affected product")}</th>
                <th>{t("Category")}</th>
                <th>{t("Published")}</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {paginatedRecords.map((record) => (
                <tr
                  key={record.id}
                  className={selectedCVE?.id === record.id ? "selected" : ""}
                  onClick={() => setSelectedCVE(record)}
                >
                  <td>
                    <div className="cve-id-cell">
                      <strong>{record.id}</strong>
                      <span title={record.title}>
                        {record.title || t("No title available")}
                      </span>
                    </div>
                  </td>

                  <td>
                    <SeverityBadge severity={record.severity} />
                  </td>

                  <td>
                    <span
                      className={`cve-cvss-score ${
                        Number(record.cvss) >= 9
                          ? "score-critical"
                          : Number(record.cvss) >= 7
                            ? "score-high"
                            : Number(record.cvss) >= 4
                              ? "score-medium"
                              : "score-low"
                      }`}
                    >
                      {Number.isFinite(Number(record.cvss))
                        ? Number(record.cvss).toFixed(1)
                        : "N/A"}
                    </span>
                  </td>

                  <td>
                    <div className="cve-product-cell">
                      <Package size={16} />
                      <span>
                        {record.product && record.product !== "Unknown"
                          ? record.product
                          : t("Not identified")}
                      </span>
                    </div>
                  </td>

                  <td>
                    <span className="cve-category">{record.category || t("Other")}</span>
                  </td>

                  <td>
                    <div className="cve-date-cell">{formatDate(record.published, language === "ru" ? "ru-RU" : "en-GB")}</div>
                  </td>

                  <td>
                    <button
                      className="cve-row-action"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedCVE(record);
                      }}
                      aria-label={`${t("View")} ${record.id}`}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginatedRecords.length === 0 && (
            <div className="cve-empty-state">
              <div className="cve-empty-icon">
                <Search size={26} />
              </div>
              <h3>{t("No vulnerabilities found")}</h3>
              <p>{t("Try different search terms or remove some filters.")}</p>
              <button onClick={resetFilters}>{t("Clear filters")}</button>
            </div>
          )}
        </div>

        {/* PAGINATION */}
        {filteredRecords.length > 0 && (
          <div className="cve-pagination">
            <span>
              {t("Showing")} <strong>{(safePage - 1) * PAGE_SIZE + 1}</strong>
              {" – "}
              <strong>{Math.min(safePage * PAGE_SIZE, filteredRecords.length)}</strong>
              {` ${t("of")} `}
              <strong>{filteredRecords.length.toLocaleString()}</strong>
            </span>

            <div className="cve-pagination-actions">
              <button
                disabled={safePage === 1}
                onClick={() => setCurrentPage(safePage - 1)}
                aria-label={t("Previous page")}
              >
                <ChevronLeft size={18} />
              </button>

              <span>
                {t("Page")} <strong>{safePage}</strong> {t("of")} <strong>{totalPages}</strong>
              </span>

              <button
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage(safePage + 1)}
                aria-label={t("Next page")}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* DETAILS PANEL */}
      {selectedCVE && (
        <div
          className="cve-details-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedCVE(null);
          }}
        >
          <aside className="cve-details-panel">
            <div className="cve-details-header">
              <div>
                <span>{t("Vulnerability details")}</span>
                <h2>{selectedCVE.id}</h2>
              </div>

              <button
                className="cve-details-close"
                onClick={() => setSelectedCVE(null)}
                aria-label={t("Close details")}
              >
                <X size={19} />
              </button>
            </div>

            <div className="cve-details-content">
              <div className="cve-details-summary">
                <SeverityBadge severity={selectedCVE.severity} />

                <div className="cve-details-score">
                  <span>{t("CVSS score")}</span>
                  <strong>
                    {Number.isFinite(Number(selectedCVE.cvss))
                      ? Number(selectedCVE.cvss).toFixed(1)
                      : "N/A"}
                  </strong>
                </div>
              </div>

              <div className="cve-details-block">
                <h3>{t("Description")}</h3>
                <p>
                  {selectedCVE.description ||
                    selectedCVE.title ||
                    t("No description is available for this record.")}
                </p>
              </div>

              <div className="cve-details-block">
                <h3>{t("Information")}</h3>

                <div className="cve-information-grid">
                  <div>
                    <span>{t("Vendor")}</span>
                    <strong>{selectedCVE.vendor || "Unknown"}</strong>
                  </div>
                  <div>
                    <span>{t("Product")}</span>
                    <strong>{selectedCVE.product || "Unknown"}</strong>
                  </div>
                  <div>
                    <span>Category</span>
                    <strong>{selectedCVE.category || t("Other")}</strong>
                  </div>
                  <div>
                    <span>{t("Published")}</span>
                    <strong>{formatDate(selectedCVE.published, language === "ru" ? "ru-RU" : "en-GB")}</strong>
                  </div>
                </div>
              </div>

              <div className="cve-details-block">
                <h3>{t("Affected versions")}</h3>

                {selectedCVE.affectedVersions?.length > 0 ? (
                  <div className="cve-version-list">
                    {selectedCVE.affectedVersions.map((version, index) => (
                      <span key={`${version}-${index}`}>{version}</span>
                    ))}
                  </div>
                ) : (
                  <p className="cve-muted-message">
                    {t("No affected-version information was extracted for this record.")}
                  </p>
                )}
              </div>

              <div className="cve-details-block">
                <h3>{t("References")}</h3>

                {selectedCVE.references?.length > 0 ? (
                  <div className="cve-reference-list">
                    {selectedCVE.references.map((reference, index) => (
                      <a
                        key={`${reference}-${index}`}
                        href={reference}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>{reference}</span>
                        <ExternalLink size={15} />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="cve-muted-message">{t("No references available.")}</p>
                )}
              </div>

              <div className="cve-details-note">
                <Info size={18} />
                <p>
                  {t("This record comes from the locally imported CVE dataset. No asset assessment or vulnerability detection has been performed.")}
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}