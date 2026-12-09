import React, { useMemo } from "react";
import { NavLink } from "react-router-dom";
import bear from "../../../assets/bear.webp";
 
import {
  Bell,
  ArrowUpRight,
  ShieldCheck,
  ShieldAlert,
  Bug,
  Globe,
  Radar,
  Search,
  Activity,
  Plus,
  ChevronRight,
  Clock3,
  Target,
  Network,
  AlertTriangle,
  ScanEye,
  BugPlay,
  MapPin,
  BarChart3
} from "lucide-react";
 
import GlobeMap from "./GlobeMap";
import { normalizeCves, buildCveStats } from "./cveData";
import cveRaw from "../../../data/cves.json";
 
import "./Dashboard.css";
import { useLanguage } from "../../../i18n/LanguageContext.jsx";
 
/* ---------- Asset locations for the globe ----------
   Replace with real API data: [{ name, lat, lon, count, risk: "high" | "normal" }]
   Set SHOW_SAMPLE_POINTS to false to show an empty globe. */
const SHOW_SAMPLE_POINTS = true;
 
const samplePoints = [
  { name: "Frankfurt, DE", lat: 50.11, lon: 8.68, count: 14, risk: "normal" },
  { name: "Ashburn, US", lat: 39.04, lon: -77.49, count: 22, risk: "high" },
  { name: "Singapore", lat: 1.35, lon: 103.82, count: 9, risk: "normal" },
  { name: "São Paulo, BR", lat: -23.55, lon: -46.63, count: 5, risk: "normal" },
  { name: "Sydney, AU", lat: -33.87, lon: 151.21, count: 4, risk: "normal" },
  { name: "Algiers, DZ", lat: 36.75, lon: 3.06, count: 3, risk: "high" },
  { name: "Tokyo, JP", lat: 35.68, lon: 139.69, count: 7, risk: "normal" },
  { name: "London, UK", lat: 51.51, lon: -0.13, count: 11, risk: "normal" }
];
 
const assetLocations = SHOW_SAMPLE_POINTS ? samplePoints : [];
 
const vulnerableTargets = [];
 
const quickActions = [
  {
    title: "Domain Recon",
    description: "Investigate domains and discover their infrastructure.",
    icon: ScanEye,
    path: "/recon"
  },
  {
    title: "CVE Intelligence",
    description: "Search and explore known vulnerabilities.",
    icon: Bug,
    path: "/cve"
  },
  {
    title: "Attack Surface",
    description: "Discover exposed assets and services.",
    icon: Radar,
    path: "/surface"
  },
  {
    title: "Google Dorks",
    description: "Build advanced search queries.",
    icon: Search,
    path: "/dork"
  }
];
 
const SEVERITY_COLORS = [
  { name: "Critical", color: "#dc3545" },
  { name: "High", color: "#ef873e" },
  { name: "Medium", color: "#e6c84c" },
  { name: "Low", color: "#8bbd68" },
  { name: "Info", color: "#4169e1" },
  { name: "Unknown", color: "#68a9d9" }
];
 
/* ---------- CVE by year bar chart ---------- */
function YearChart({ data }) {
  const { t } = useLanguage();

  if (data.length === 0) {
    return (
      <div className="table-empty">
        <BarChart3 size={25} />
        <span>{t("No dated CVEs found")}</span>
        <p>{t("Add a published date to your CVE records to see the trend.")}</p>
      </div>
    );
  }
 
  const W = 420;
  const H = 190;
  const pad = { top: 16, right: 8, bottom: 26, left: 30 };
  const max = Math.max(...data.map((d) => d.count));
  const niceMax = Math.ceil(max / 10) * 10 || 10;
  const slot = (W - pad.left - pad.right) / data.length;
  const barW = Math.min(26, slot * 0.62);
  const ticks = [0, niceMax / 2, niceMax];
 
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="year-chart" role="img" aria-label={t("CVEs published per year")}>
      {ticks.map((t) => {
        const y = pad.top + (1 - t / niceMax) * (H - pad.top - pad.bottom);
        return (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="#edf0f3" />
            <text x={pad.left - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#9299a5">
              {t}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const h = (d.count / niceMax) * (H - pad.top - pad.bottom);
        const x = pad.left + i * slot + (slot - barW) / 2;
        const y = H - pad.bottom - h;
        return (
          <g key={d.year}>
            <rect x={x} y={y} width={barW} height={h} rx="3" fill="#0860f7">
              <title>{`${d.year}: ${d.count} CVEs`}</title>
            </rect>
            <text x={x + barW / 2} y={H - 9} textAnchor="middle" fontSize="9" fill="#9299a5">
              {String(d.year).slice(2) === "" ? d.year : `'${String(d.year).slice(2)}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
 
export default function Dashboard() {
  const { t } = useLanguage();
  const cveStats = useMemo(() => buildCveStats(normalizeCves(cveRaw)), []);
 
  const stats = [
    {
      title: "Total Targets",
      value: "0",
      description: "Registered targets",
      icon: ScanEye,
      color: "blue",
      path: "/recon"
    },
    {
      title: "Total Subdomains",
      value: "0",
      description: "Discovered subdomains",
      icon: Globe,
      color: "blue",
      path: "/recon"
    },
    {
      title: "Total Endpoints",
      value: "0",
      description: "Discovered endpoints",
      icon: Network,
      color: "blue",
      path: "/surface"
    },
    {
      title: "Total Vulnerabilities",
      value: cveStats.total.toLocaleString(),
      description: "Detected findings",
      icon: BugPlay,
      color: "red",
      path: "/cve"
    }
  ];
 
  const severityData = SEVERITY_COLORS.map((s) => ({
    ...s,
    value: cveStats.severity[s.name] || 0
  }));
 
  const commonVulnerabilities = cveStats.topCwe;
 
  const totalVulnerabilities = severityData.reduce((sum, item) => sum + item.value, 0);
 
  const severityGradient = (() => {
    if (totalVulnerabilities === 0) {
      return "conic-gradient(#e9edf3 0deg 360deg)";
    }
 
    let currentAngle = 0;
 
    const segments = severityData.map((item) => {
      const nextAngle = currentAngle + (item.value / totalVulnerabilities) * 360;
      const segment = `${item.color} ${currentAngle}deg ${nextAngle}deg`;
      currentAngle = nextAngle;
      return segment;
    });
 
    return `conic-gradient(${segments.join(", ")})`;
  })();
 
  const sevColor = (name) => SEVERITY_COLORS.find((s) => s.name === name)?.color || "#68a9d9";
 
  return (
    <div className="dashboard-page">
      {/* TOP BAR */}
      <div className="dashboard-topbar">
        <div>
          <span className="dashboard-breadcrumb">
            {t("WORKSPACE")} <span>/</span> {t("OVERVIEW")}
          </span>
        </div>
 
        <div className="dashboard-top-actions">
          <button className="dashboard-notify">
            <Bell size={16} />
            <span>{t("Notifications")}</span>
          </button>
 
          <div className="dashboard-status">
            <span className="status-dot"></span>
            {t("Workspace")}
          </div>
        </div>
      </div>
 
      {/* HERO (unchanged) */}
      <section className="dashboard-hero">
        <div className="hero-decoration hero-decoration-one"></div>
        <div className="hero-decoration hero-decoration-two"></div>
 
        <div className="hero-content">
          <div className="hero-label">
            <ShieldCheck size={15} />
            {t("SECURITY INTELLIGENCE PLATFORM")}
          </div>
 
          <h1>
            {t("Welcome to ")}<span>ArdenRecon.</span>
          </h1>
 
          <p>
            {t("Your intelligence workspace for vulnerability research, reconnaissance, and attack surface analysis.")}
          </p>
 
          <div className="hero-buttons">
            <NavLink to="/recon" className="hero-primary-button">
              <Plus size={17} />
              {t("New investigation")}
            </NavLink>
 
            <NavLink to="/reports" className="hero-secondary-button">
              {t("View reports")}
              <ArrowUpRight size={16} />
            </NavLink>
          </div>
        </div>
 
        <div className="hero-security-mark">
          <img src={bear} alt="ArdenRecon" className="hero-security-image" />
        </div>
 
        <div className="hero-bottom-line">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </section>
 
      {/* STATISTICS (unchanged look) */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="section-eyebrow">{t("RECONNAISSANCE OVERVIEW")}</span>
            <h2>{t("Workspace statistics")}</h2>
            <p>{t("An overview of your discovered assets and security findings.")}</p>
          </div>
        </div>
 
        <div className="stats-grid">
          {stats.map((item) => {
            const Icon = item.icon;
 
            return (
              <NavLink to={item.path} className="stat-card" key={item.title}>
                <div className="stat-card-header">
                  <span>{t(item.title)}</span>
                  <Icon size={17} />
                </div>
 
                <h3 className={item.color}>{item.value}</h3>
 
                <p>{t(item.description)}</p>
 
                <div className="stat-card-chart">
                  <span></span>
                </div>
              </NavLink>
            );
          })}
        </div>
      </section>
 
      {/* GLOBE + CVE TREND */}
      <section className="geo-grid">
        <div className="dashboard-panel globe-panel">
          <div className="panel-heading">
            <div className="panel-title">
              <MapPin size={17} />
              <h2>{t("Asset locations")}</h2>
            </div>
            {SHOW_SAMPLE_POINTS && <span className="sample-badge">{t("Sample data")}</span>}
          </div>
 
          <GlobeMap points={assetLocations} />
        </div>
 
        <div className="geo-side">
          <div className="dashboard-panel">
            <div className="panel-heading">
              <div className="panel-title">
                <BarChart3 size={17} />
                <h2>{t("CVEs published per year")}</h2>
              </div>
              <NavLink to="/cve" className="panel-link">
                {t("Explore")}
                <ArrowUpRight size={14} />
              </NavLink>
            </div>
 
            <YearChart data={cveStats.byYear} />
          </div>
 
          <div className="dashboard-panel">
            <div className="panel-heading">
              <div className="panel-title">
                <ShieldAlert size={17} />
                <h2>{t("Highest-scoring CVEs")}</h2>
              </div>
            </div>
 
            <div className="data-table">
              {cveStats.topScored.map((c) => (
                <div className="data-table-row cve-row" key={c.id}>
                  <span className="finding-name" title={c.summary}>
                    {c.id}
                  </span>
                  <span
                    className="score-pill"
                    style={{ background: sevColor(c.severity) }}
                  >
                    {c.score ? c.score.toFixed(1) : c.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
 
      {/* ANALYTICS */}
      <section className="analytics-grid">
        {/* VULNERABILITY SEVERITY */}
        <div className="dashboard-panel severity-panel">
          <div className="panel-heading">
            <div className="panel-title">
              <ShieldAlert size={17} />
              <h2>{t("Vulnerability breakdown")}</h2>
            </div>
          </div>
 
          <div className="severity-content">
            <div className="severity-legend">
              {severityData.map((item) => (
                <div className="severity-item" key={item.name}>
                  <span className="severity-dot" style={{ background: item.color }} />
                  <span>{t(item.name)}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
 
            <div className="severity-chart-area">
              <div className="severity-donut" style={{ background: severityGradient }}>
                <div className="severity-donut-inner">
                  <span>Total</span>
                  <strong>{totalVulnerabilities}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
 
        {/* MOST VULNERABLE TARGET */}
        <div className="dashboard-panel vulnerable-panel">
          <div className="panel-heading">
            <div className="panel-title">
              <AlertTriangle size={17} />
              <h2>{t("Most vulnerable targets")}</h2>
            </div>
 
            <NavLink to="/recon" className="panel-link">
              {t("View all")}
              <ArrowUpRight size={14} />
            </NavLink>
          </div>
 
          <div className="data-table">
            <div className="data-table-header">
              <span>{t("Target")}</span>
              <span>{t("Findings")}</span>
            </div>
 
            {vulnerableTargets.length > 0 ? (
              vulnerableTargets.map((target) => (
                <div className="data-table-row" key={target.name}>
                  <span className="target-name">
                    <Globe size={14} />
                    {target.name}
                  </span>
                  <span className="finding-count">{target.count}</span>
                </div>
              ))
            ) : (
              <div className="table-empty">
                <Target size={25} />
                <span>{t("No targets investigated yet")}</span>
                <p>{t("Your most vulnerable targets will appear here.")}</p>
                <NavLink to="/recon">
                  {t("Start reconnaissance")}
                  <ArrowUpRight size={14} />
                </NavLink>
              </div>
            )}
          </div>
        </div>
 
        {/* MOST COMMON VULNERABILITIES (by weakness type) */}
        <div className="dashboard-panel common-panel">
          <div className="panel-heading">
            <div className="panel-title">
              <Bug size={17} />
              <h2>{t("Most common weaknesses")}</h2>
            </div>
 
            <NavLink to="/cve" className="panel-link">
              {t("Explore")}
              <ArrowUpRight size={14} />
            </NavLink>
          </div>
 
          <div className="data-table">
            <div className="data-table-header">
              <span>{t("Weakness (CWE)")}</span>
              <span>{t("Count")}</span>
            </div>
 
            {commonVulnerabilities.length > 0 ? (
              commonVulnerabilities.map((item) => (
                <div className="data-table-row" key={item.name}>
                  <span className="finding-name">{item.name}</span>
                  <span className="finding-count">{item.count}</span>
                </div>
              ))
            ) : (
              <div className="table-empty">
                <ShieldCheck size={25} />
                <span>{t("No weakness data")}</span>
                <p>{t("CVE records with a CWE field will be grouped here.")}</p>
              </div>
            )}
          </div>
        </div>
      </section>
 
      {/* QUICK ACCESS + RECENT ACTIVITY */}
      <section className="dashboard-lower-grid">
        <div className="dashboard-panel quick-access-panel">
          <div className="panel-heading">
            <div>
              <span className="section-eyebrow">{t("GET STARTED")}</span>
              <h2>{t("Quick access")}</h2>
            </div>
 
            <div className="panel-heading-icon">
              <Plus size={18} />
            </div>
          </div>
 
          <div className="quick-access-list">
            {quickActions.map((item) => {
              const Icon = item.icon;
 
              return (
                <NavLink to={item.path} className="quick-access-item" key={item.title}>
                  <div className="quick-access-icon">
                    <Icon size={19} />
                  </div>
 
                  <div className="quick-access-text">
                    <h3>{t(item.title)}</h3>
                    <p>{t(item.description)}</p>
                  </div>
 
                  <ChevronRight size={17} className="quick-access-arrow" />
                </NavLink>
              );
            })}
          </div>
        </div>
 
        <div className="dashboard-panel activity-panel">
          <div className="panel-heading">
            <div>
              <span className="section-eyebrow">{t("WORKSPACE HISTORY")}</span>
              <h2>{t("Recent activity")}</h2>
            </div>
 
            <div className="activity-heading-icon">
              <Activity size={19} />
            </div>
          </div>
 
          <div className="activity-empty">
            <div className="activity-empty-icon">
              <Clock3 size={25} />
            </div>
 
            <h3>{t("No activity yet")}</h3>
 
            <p>{t("Your investigations and reconnaissance history will appear here.")}</p>
 
            <NavLink to="/recon">
              {t("Start your first investigation")}
              <ArrowUpRight size={14} />
            </NavLink>
          </div>
        </div>
      </section>
 
      {/* FOOTER */}
      <footer className="dashboard-footer">
        <div className="dashboard-footer-brand">
          <ShieldCheck size={16} />
          <span>ArdenRecon</span>
        </div>
 
        <span>{t("Security intelligence workspace")}</span>
      </footer>
    </div>
  );
}
 