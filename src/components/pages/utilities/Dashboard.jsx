
import React from "react";
import { NavLink } from "react-router-dom";
import bear from "../../../assets/bear.webp";

import {
  Bell,
  ArrowUpRight,
  ShieldCheck,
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
  Server,
  AlertTriangle,
  Database,
  ExternalLink,
  ScanSearch,
  BugPlay,
  ScanEye,
  ShieldExclamationPoint,
  EyeDashedIcon,
  EyeOff
} from "lucide-react";

import "./Dashboard.css";

// Dashboard statistics
// Replace these placeholders with API data later.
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
    value: "0",
    description: "Detected findings",
    icon: BugPlay,
    color: "red",
    path: "/cve"
  }
];

const severityData = [
  { name: "Critical", value: 0, color: "#dc3545" },
  { name: "High", value: 0, color: "#ef873e" },
  { name: "Medium", value: 0, color: "#e6c84c" },
  { name: "Low", value: 0, color: "#8bbd68" },
  { name: "Info", value: 0, color: "#4169e1" },
  { name: "Unknown", value: 0, color: "#68a9d9" }
];

const vulnerableTargets = [];

const commonVulnerabilities = [];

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

export default function Dashboard() {
  const totalVulnerabilities = severityData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const severityGradient = (() => {
    if (totalVulnerabilities === 0) {
      return "conic-gradient(#e9edf3 0deg 360deg)";
    }

    let currentAngle = 0;

    const segments = severityData.map((item) => {
      const nextAngle =
        currentAngle +
        (item.value / totalVulnerabilities) * 360;

      const segment = `${item.color} ${currentAngle}deg ${nextAngle}deg`;

      currentAngle = nextAngle;
      return segment;
    });

    return `conic-gradient(${segments.join(", ")})`;
  })();

  return (
    <div className="dashboard-page">

      {/* TOP BAR */}

      <div className="dashboard-topbar">

        <div>
          <span className="dashboard-breadcrumb">
            WORKSPACE <span>/</span> OVERVIEW
          </span>
        </div>

        <div className="dashboard-top-actions">

          <button className="dashboard-notify">
            <Bell size={16} />
            <span>Notifications</span>
          </button>

          <div className="dashboard-status">
            <span className="status-dot"></span>
            Workspace
          </div>

        </div>
      </div>


      {/* BLACK HERO - KEEPING YOUR ORIGINAL DESIGN */}

      <section className="dashboard-hero">

        <div className="hero-decoration hero-decoration-one"></div>
        <div className="hero-decoration hero-decoration-two"></div>

        <div className="hero-content">

          <div className="hero-label">
            <ShieldCheck size={15} />
            SECURITY INTELLIGENCE PLATFORM
          </div>

          <h1>
            Welcome to <span>ArdenRecon.</span>
          </h1>

          <p>
            Your intelligence workspace for vulnerability research,
            reconnaissance, and attack surface analysis.
          </p>

          <div className="hero-buttons">

            <NavLink to="/recon" className="hero-primary-button">
              <Plus size={17} />
              New investigation
            </NavLink>

            <NavLink to="/reports" className="hero-secondary-button">
              View reports
              <ArrowUpRight size={16} />
            </NavLink>

          </div>
        </div>

        <div className="hero-security-mark">
          <img
            src={bear}
            alt="ArdenRecon"
            className="hero-security-image"
          />
        </div>

        <div className="hero-bottom-line">
          <span></span>
          <span></span>
          <span></span>
        </div>

      </section>


      {/* STATISTICS */}

      <section className="dashboard-section">

        <div className="dashboard-section-heading">

          <div>
            <span className="section-eyebrow">
              RECONNAISSANCE OVERVIEW
            </span>

            <h2>Workspace statistics</h2>

            <p>
              An overview of your discovered assets and security findings.
            </p>
          </div>

        </div>

        <div className="stats-grid">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.path}
                className="stat-card"
                key={item.title}
              >

                <div className="stat-card-header">

                  <span>{item.title}</span>

                  <Icon size={17} />

                </div>

                <h3 className={item.color}>
                  {item.value}
                </h3>

                <p>{item.description}</p>

                <div className="stat-card-chart">
                  <span></span>
                </div>

              </NavLink>
            );
          })}

        </div>

      </section>


      {/* ANALYTICS */}

      <section className="analytics-grid">


        {/* VULNERABILITY SEVERITY */}

        <div className="dashboard-panel severity-panel">

          <div className="panel-heading">

            <div className="panel-title">

              <ShieldExclamationPoint size={17} />

              <h2>Vulnerability breakdown</h2>

            </div>

          </div>

          <div className="severity-content">

            <div className="severity-legend">

              {severityData.map((item) => (
                <div
                  className="severity-item"
                  key={item.name}
                >

                  <span
                    className="severity-dot"
                    style={{ background: item.color }}
                  />

                  <span>{item.name}</span>

                  <strong>{item.value}</strong>

                </div>
              ))}

            </div>

            <div className="severity-chart-area">

              <div
                className="severity-donut"
                style={{ background: severityGradient }}
              >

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

              <h2>Most vulnerable targets</h2>

            </div>

            <NavLink to="/recon" className="panel-link">
              View all
              <ArrowUpRight size={14} />
            </NavLink>

          </div>

          <div className="data-table">

            <div className="data-table-header">

              <span>Target</span>
              <span>Findings</span>

            </div>

            {vulnerableTargets.length > 0 ? (
              vulnerableTargets.map((target) => (
                <div className="data-table-row" key={target.name}>

                  <span className="target-name">
                    <Globe size={14} />
                    {target.name}
                  </span>

                  <span className="finding-count">
                    {target.count}
                  </span>

                </div>
              ))
            ) : (

              <div className="table-empty">

                <Target size={25} />

                <span>No targets investigated yet</span>

                <p>
                  Your most vulnerable targets will appear here.
                </p>

                <NavLink to="/recon">
                  Start reconnaissance
                  <ArrowUpRight size={14} />
                </NavLink>

              </div>

            )}

          </div>

        </div>


        {/* COMMON VULNERABILITIES */}

        <div className="dashboard-panel common-panel">

          <div className="panel-heading">

            <div className="panel-title">

              <Bug size={17} />

              <h2>Most common vulnerabilities</h2>

            </div>

            <NavLink to="/cve" className="panel-link">
              Explore
              <ArrowUpRight size={14} />
            </NavLink>

          </div>

          <div className="data-table">

            <div className="data-table-header">

              <span>Finding name</span>
              <span>Count</span>

            </div>

            {commonVulnerabilities.length > 0 ? (
              commonVulnerabilities.map((item) => (
                <div className="data-table-row" key={item.name}>

                  <span className="finding-name">
                    {item.name}
                  </span>

                  <span className="finding-count">
                    {item.count}
                  </span>

                </div>
              ))
            ) : (

              <div className="table-empty">

                <ShieldCheck size={25} />

                <span>No findings available</span>

                <p>
                  Detected vulnerabilities will be listed here.
                </p>

              </div>

            )}

          </div>

        </div>

      </section>


      {/* QUICK ACCESS + RECENT ACTIVITY */}

      <section className="dashboard-lower-grid">


        {/* QUICK ACCESS */}

        <div className="dashboard-panel quick-access-panel">

          <div className="panel-heading">

            <div>
              <span className="section-eyebrow">
                GET STARTED
              </span>

              <h2>Quick access</h2>
            </div>

            <div className="panel-heading-icon">
              <Plus size={18} />
            </div>

          </div>

          <div className="quick-access-list">

            {quickActions.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  to={item.path}
                  className="quick-access-item"
                  key={item.title}
                >

                  <div className="quick-access-icon">
                    <Icon size={19} />
                  </div>

                  <div className="quick-access-text">

                    <h3>{item.title}</h3>

                    <p>{item.description}</p>

                  </div>

                  <ChevronRight
                    size={17}
                    className="quick-access-arrow"
                  />

                </NavLink>
              );
            })}

          </div>

        </div>


        {/* RECENT ACTIVITY */}

        <div className="dashboard-panel activity-panel">

          <div className="panel-heading">

            <div>
              <span className="section-eyebrow">
                WORKSPACE HISTORY
              </span>

              <h2>Recent activity</h2>
            </div>

            <div className="activity-heading-icon">
              <Activity size={19} />
            </div>

          </div>

          <div className="activity-empty">

            <div className="activity-empty-icon">
              <Clock3 size={25} />
            </div>

            <h3>No activity yet</h3>

            <p>
              Your investigations and reconnaissance history
              will appear here.
            </p>

            <NavLink to="/recon">
              Start your first investigation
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

        <span>Security intelligence workspace</span>

      </footer>

    </div>
  );
}
