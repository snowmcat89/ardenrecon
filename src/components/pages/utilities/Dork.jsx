import { useMemo, useState } from "react";
import {
  Search, ChevronLeft, ChevronRight, X, RotateCcw, ArrowRight,
  Copy, ExternalLink, SlidersHorizontal, Globe2, FileText,
  Sparkles, Check, ChevronDown
} from "lucide-react";
import dorkRecords from "../../../data/dorks.json";
import searchImage from "../../../assets/search.png";
import "./Dork.css";
import { useLanguage } from "../../../i18n/LanguageContext.jsx";

const PAGE_SIZE = 8;
const categories = ["All", "Documents", "Public Pages", "Web Assets", "Reports", "Media", "Technology"];

const categoryCards = [
  { key: "all", label: "All Dorks", description: "Complete query library", filter: "All", mark: "01" },
  { key: "documents", label: "Documents", description: "Publicly indexed files", filter: "Documents", mark: "02" },
  { key: "pages", label: "Public Pages", description: "Published website content", filter: "Public Pages", mark: "03" },
  { key: "assets", label: "Web Assets", description: "Public technical resources", filter: "Web Assets", mark: "04" },
  { key: "reports", label: "Reports", description: "Advisories and publications", filter: "Reports", mark: "05" },
];

const normalize = (value) => String(value ?? "").toLowerCase().trim();

function RiskBadge({ risk }) {
  const { t } = useLanguage();
  return <span className={`dork-risk ${normalize(risk).replace(/\s+/g, "-")}`}>{t(risk)}</span>;
}

function StatCard({ card, value, active, onClick }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      className={`dork-stat-card ${active ? "active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      <span className="dork-stat-mark">{card.mark}</span>
      <span className="dork-stat-label">{t(card.label)}</span>
      <span className="dork-stat-description">{t(card.description)}</span>
      <span className="dork-stat-bottom">
        <strong>{value}</strong><span>{t("queries")}</span><ArrowRight size={16} />
      </span>
    </button>
  );
}

export default function Dork() {
  const { language, t } = useLanguage();
  const records = Array.isArray(dorkRecords) ? dorkRecords : [];
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [riskFilter, setRiskFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [target, setTarget] = useState("");
  const [keyword, setKeyword] = useState("");
  const [orTerms, setOrTerms] = useState("");
  const [excludedTerms, setExcludedTerms] = useState("");
  const [fileType, setFileType] = useState("any");
  const [builderOperator, setBuilderOperator] = useState("site");
  const [exactPhrase, setExactPhrase] = useState(true);
  const [afterDate, setAfterDate] = useState("");
  const [beforeDate, setBeforeDate] = useState("");
  const [copied, setCopied] = useState("");

  const stats = useMemo(() => ({
    all: records.length,
    ...Object.fromEntries(categories.slice(1).map((name) => [
      name.toLowerCase().replace(/\s+/g, ""),
      records.filter((item) => item.category === name).length
    ]))
  }), [records]);

  const filtered = useMemo(() => {
    const q = normalize(search);
    const result = records.filter((item) => {
      const haystack = [item.id, item.name, item.category, item.description, item.query, ...(item.tags || [])]
        .map(normalize).join(" ");
      return (!q || haystack.includes(q))
        && (category === "All" || item.category === category)
        && (riskFilter === "All" || item.risk === riskFilter);
    });
    return result.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "risk") return a.risk.localeCompare(b.risk);
      return b.updated.localeCompare(a.updated);
    });
  }, [records, search, category, riskFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasFilters = search || category !== "All" || riskFilter !== "All" || sortBy !== "newest";

  const reset = () => {
    setSearch(""); setCategory("All"); setRiskFilter("All"); setSortBy("newest"); setPage(1);
  };
  const updateSearch = (value) => { setSearch(value); setPage(1); };
  const updateCategory = (value) => { setCategory(value); setPage(1); };

  const generatedQuery = useMemo(() => {
    const cleanTarget = target.trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "");
    const parts = [];
    if (cleanTarget) parts.push(`site:${cleanTarget}`);

    const cleanTerm = (term) => term.trim().replaceAll('"', "");
    const formatTerm = (term, grouped = false) => {
      const clean = cleanTerm(term);
      return exactPhrase || (grouped && /\s/.test(clean)) ? `"${clean}"` : clean;
    };
    const alternatives = orTerms.split(",").map(cleanTerm).filter(Boolean);
    const terms = [keyword, ...alternatives].map(cleanTerm).filter(Boolean);
    if (terms.length) {
      const operator = builderOperator === "site" ? "" : `${builderOperator}:`;
      const grouped = terms.length > 1;
      const formattedTerms = terms.map((term) => `${operator}${formatTerm(term, grouped)}`);
      parts.push(grouped ? `(${formattedTerms.join(" OR ")})` : formattedTerms[0]);
    }

    const exclusions = excludedTerms.split(",").map(cleanTerm).filter(Boolean);
    parts.push(...exclusions.map((term) => `-${formatTerm(term)}`));
    if (fileType !== "any") parts.push(`filetype:${fileType}`);
    if (afterDate) parts.push(`after:${afterDate}`);
    if (beforeDate) parts.push(`before:${beforeDate}`);

    return parts.join(" ") || "Enter a domain or keyword to build a query";
  }, [target, keyword, orTerms, excludedTerms, fileType, builderOperator, exactPhrase, afterDate, beforeDate]);

  const copyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1600);
    } catch {
      setCopied("");
    }
  };

  const searchGoogle = (query) => {
    if (!query || query.startsWith("Enter a domain")) return;
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank", "noopener,noreferrer");
  };

  const scrollToLibrary = () => document.getElementById("dork-library")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="dork-page">
      <section className="dork-hero">
        <div className="dork-hero-grid" aria-hidden="true" />
        <div className="dork-hero-orbit" aria-hidden="true"><span /><span /><span /></div>
        <div className="dork-hero-content">
          <div className="dork-eyebrow"><span className="dork-live-dot" /> {t("ARDEN RECON / SEARCH INTELLIGENCE")}</div>
          <h1>{t("Google Dorks Explorer")}</h1>
          <p>{t("Explore search operators and discover publicly indexed resources across authorized domains.")}</p>
          <div className="dork-hero-search">
            <Search size={20} />
            <input
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && scrollToLibrary()}
              placeholder={t("Search dorks, operators, file types or keywords")}
              aria-label={t("Search dork library")}
            />
            {search && <button type="button" onClick={() => updateSearch("")} aria-label={t("Clear search")}><X size={16} /></button>}
            <span className="dork-search-hint">{t("ENTER")}</span>
          </div>
        </div>
        <div className="dork-hero-art" aria-hidden="true">
          <img src={searchImage} alt="" />
        </div>
        <div className="dork-hero-foot"><span>{t("QUERY LIBRARY")}</span><span>{String(records.length).padStart(3, "0")} {t("TEMPLATES")} <i /></span></div>
      </section>

      <section className="dork-stats-grid" aria-label={t("Dork categories")}>
        {categoryCards.map((card) => {
          const statKey = card.filter === "All" ? "all" : card.filter.toLowerCase().replace(/\s+/g, "");
          return <StatCard key={card.key} card={card} value={stats[statKey] || 0}
            active={category === card.filter}
            onClick={() => { updateCategory(card.filter); scrollToLibrary(); }} />;
        })}
      </section>

      <section className="dork-builder">
        <div className="dork-builder-heading">
          <div>
            <span className="dork-section-kicker">{t("BUILD A QUERY")}</span>
            <h2>{t("Search operator studio")}</h2>
            <p>{t("Compose a query from public-search operators. Use only domains you own or are authorized to assess.")}</p>
          </div>
          <div className="dork-builder-stamp"><Sparkles size={16} /><span>{t("INTERACTIVE TOOL")}</span></div>
        </div>
        <div className="dork-builder-grid">
          <div className="dork-builder-fields">
            <label className="dork-field">
              <span>{t("Target domain")}</span>
              <div className="dork-input-wrap">
                <Globe2 size={17} />
                <input value={target} onChange={(event) => setTarget(event.target.value)} placeholder="example.com" />
              </div>
            </label>
            <label className="dork-field">
              <span>{t("Search operator")}</span>
              <div className="dork-select-wrap">
                <select value={builderOperator} onChange={(event) => setBuilderOperator(event.target.value)}>
                  <option value="site">site: — {t("domain scope")}</option>
                  <option value="intitle">intitle: — {t("page title")}</option>
                  <option value="inurl">inurl: — {t("URL keyword")}</option>
                  <option value="intext">intext: — {t("page text")}</option>
                </select>
                <ChevronDown size={16} />
              </div>
            </label>
            <label className="dork-field">
              <span>{t("Keyword")} <small>{t("OPTIONAL")}</small></span>
              <input className="dork-plain-input" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder={t("e.g. annual report")} />
            </label>
            <label className="dork-field">
              <span>{t("Keyword match")}</span>
              <div className="dork-select-wrap">
                <select value={exactPhrase ? "phrase" : "words"} onChange={(event) => setExactPhrase(event.target.value === "phrase")}>
                  <option value="phrase">{t("Exact phrase")}</option>
                  <option value="words">{t("Any words")}</option>
                </select>
                <ChevronDown size={16} />
              </div>
            </label>
            <label className="dork-field">
              <span>{t("OR alternatives")} <small>{t("COMMA-SEPARATED")}</small></span>
              <input className="dork-plain-input" value={orTerms} onChange={(event) => setOrTerms(event.target.value)} placeholder={t("e.g. filing, publication")} />
            </label>
            <label className="dork-field">
              <span>{t("Exclude terms")} <small>{t("COMMA-SEPARATED")}</small></span>
              <input className="dork-plain-input" value={excludedTerms} onChange={(event) => setExcludedTerms(event.target.value)} placeholder={t("e.g. draft, archive")} />
            </label>
            <label className="dork-field">
              <span>{t("File type")}</span>
              <div className="dork-select-wrap">
                <select value={fileType} onChange={(event) => setFileType(event.target.value)}>
                  <option value="any">{t("Any file type")}</option>
                  <option value="pdf">PDF</option>
                  <option value="docx">DOCX</option>
                  <option value="csv">CSV</option>
                  <option value="xlsx">XLSX</option>
                  <option value="png">PNG</option>
                </select>
                <ChevronDown size={16} />
              </div>
            </label>
            <label className="dork-field">
              <span>{t("After date")} <small>{t("OPTIONAL")}</small></span>
              <input className="dork-plain-input" type="date" value={afterDate} onChange={(event) => setAfterDate(event.target.value)} />
            </label>
            <label className="dork-field">
              <span>{t("Before date")} <small>{t("OPTIONAL")}</small></span>
              <input className="dork-plain-input" type="date" value={beforeDate} onChange={(event) => setBeforeDate(event.target.value)} />
            </label>
          </div>
          <div className="dork-query-preview">
            <div className="dork-preview-top"><span>{t("GENERATED QUERY")}</span><span className="dork-preview-status"><i /> {t("LIVE PREVIEW")}</span></div>
            <code>{t(generatedQuery)}</code>
            <div className="dork-preview-actions">
              <button type="button" className="dork-copy-button" onClick={() => copyText(generatedQuery, "builder")} disabled={generatedQuery.startsWith("Enter a domain")}>
                {copied === "builder" ? <Check size={16} /> : <Copy size={16} />}{copied === "builder" ? "Copied" : "Copy query"}
              </button>
              <button type="button" className="dork-google-button" onClick={() => searchGoogle(generatedQuery)} disabled={generatedQuery.startsWith("Enter a domain")}>{t("Search Google")} <ExternalLink size={15} /></button>
            </div>
            <div className="dork-preview-note">{t("Preview only · Queries run in Google in a new tab")}</div>
          </div>
        </div>
      </section>

      <section className="dork-library" id="dork-library">
        <div className="dork-library-heading">
          <div><span className="dork-section-kicker">{t("INTELLIGENCE CATALOG")}</span><h2>{t("Query library")}</h2><p>{t("Select a template to inspect its query, purpose and usage notes.")}</p></div>
          <div className="dork-result-count"><strong>{filtered.length}</strong><span>{t("results")}</span></div>
        </div>
        <div className="dork-toolbar">
          <div className="dork-category-chips">
            {categories.map((item) => <button key={item} type="button" className={`dork-chip ${category === item ? "active" : ""}`} onClick={() => updateCategory(item)}>{t(item)}</button>)}
          </div>
          <span className="dork-toolbar-spacer" />
          <div className="dork-filter-control"><SlidersHorizontal size={15} /><select value={riskFilter} onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }} aria-label={t("Filter by risk")}><option value="All">{t("All risk levels")}</option><option value="Informational">{t("Informational")}</option><option value="Low">{t("Low risk")}</option></select></div>
          <select className="dork-sort" value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }} aria-label={t("Sort queries")}><option value="newest">{t("Recently updated")}</option><option value="name">{t("Name A–Z")}</option><option value="risk">{t("Risk level")}</option></select>
          {hasFilters && <button type="button" className="dork-reset" onClick={reset}><RotateCcw size={14} /> {t("Reset")}</button>}
        </div>
        <div className="dork-table-wrap">
          <table className="dork-table">
            <thead><tr><th>{t("Query template")}</th><th>{t("Category")}</th><th>{t("Operator")}</th><th>{t("Risk")}</th><th>{t("Updated")}</th><th /></tr></thead>
            <tbody>
              {visible.map((item) => <tr key={item.id} className={selected?.id === item.id ? "selected" : ""} onClick={() => setSelected(item)}>
                <td><div className="dork-name-cell"><strong>{item.name}</strong><span>{item.description}</span></div></td>
                <td><span className="dork-category-label">{t(item.category)}</span></td>
                <td><code className="dork-operator">{item.operator}</code></td>
                <td><RiskBadge risk={item.risk} /></td>
                <td><span className="dork-date">{new Date(`${item.updated}T00:00:00`).toLocaleDateString(language === "ru" ? "ru-RU" : "en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span></td>
                <td><button type="button" className="dork-row-action" aria-label={`View ${item.name}`} onClick={(e) => { e.stopPropagation(); setSelected(item); }}><ChevronRight size={18} /></button></td>
              </tr>)}
            </tbody>
          </table>
          {visible.length === 0 && <div className="dork-empty"><div className="dork-empty-mark">?</div><h3>{t("No matching queries")}</h3><p>{t("Try another keyword or clear some filters.")}</p><button type="button" onClick={reset}>{t("Clear filters")}</button></div>}
        </div>
        {filtered.length > 0 && <div className="dork-pagination"><span>{t("Showing")} <strong>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</strong> {t("of")} <strong>{filtered.length}</strong></span><div className="dork-pagination-actions"><button type="button" disabled={safePage === 1} onClick={() => setPage(safePage - 1)} aria-label={t("Previous page")}><ChevronLeft size={18} /></button><span>{t("Page")} <strong>{safePage}</strong> {t("of")} <strong>{totalPages}</strong></span><button type="button" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} aria-label={t("Next page")}><ChevronRight size={18} /></button></div></div>}
      </section>

      {selected && <div className="dork-details-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
        <aside className="dork-details-panel">
          <div className="dork-details-header"><div><span>{t("QUERY TEMPLATE")} / {selected.id}</span><h2>{selected.name}</h2></div><button type="button" className="dork-details-close" onClick={() => setSelected(null)} aria-label={t("Close details")}><X size={19} /></button></div>
          <div className="dork-details-content">
            <div className="dork-details-summary"><span className="dork-category-label">{t(selected.category)}</span><RiskBadge risk={selected.risk} /></div>
            <div className="dork-details-block"><h3>{t("Purpose")}</h3><p>{selected.description}</p></div>
            <div className="dork-details-block"><h3>{t("Query template")}</h3><div className="dork-detail-query"><code>{selected.query}</code><button type="button" onClick={() => copyText(selected.query, "detail")}>{copied === "detail" ? <Check size={16} /> : <Copy size={16} />}{copied === "detail" ? t("Copied") : t("Copy")}</button></div><p className="dork-detail-help">{t("Replace ")}<b>example.com</b>{t(" with a domain you are authorized to assess before running this query.")}</p></div>
            <div className="dork-details-block"><h3>{t("Template information")}</h3><div className="dork-info-grid"><div><span>{t("Identifier")}</span><strong>{selected.id}</strong></div><div><span>{t("Operator")}</span><strong>{selected.operator}</strong></div><div><span>{t("Last updated")}</span><strong>{new Date(`${selected.updated}T00:00:00`).toLocaleDateString(language === "ru" ? "ru-RU" : "en-GB", { day: "2-digit", month: "short", year: "numeric" })}</strong></div><div><span>{t("Risk classification")}</span><strong>{t(selected.risk)}</strong></div></div></div>
            <div className="dork-details-block"><h3>{t("Tags")}</h3><div className="dork-tags">{selected.tags?.map((tag) => <span key={tag}>{t(tag)}</span>)}</div></div>
            <div className="dork-details-note"><FileText size={18} /><p>{t("Demo dataset for the Arden Recon frontend. Results are not fetched or verified by this interface; Google performs the search when you choose to open it.")}</p></div>
            <button type="button" className="dork-detail-search" onClick={() => searchGoogle(selected.query)}>{t("Open query in Google")} <ExternalLink size={16} /></button>
          </div>
        </aside>
      </div>}
    </div>
  );
}
