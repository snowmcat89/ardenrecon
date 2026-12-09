
import React from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Bug,
  Search,
  Globe,
  Radar,
  FileChartColumn,
  Settings,
  ChevronLeft
} from "lucide-react";

import "./Sidebar.css";
import { useLanguage } from "../../i18n/LanguageContext.jsx";

const mainLinks = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    end: true
  },
  {
    name: "CVE Intelligence",
    path: "/cve",
    icon: Bug
  },
  {
    name: "Google Dorks",
    path: "/dork",
    icon: Search
  },
  {
    name: "Domain Recon",
    path: "/recon",
    icon: Globe
  },
  {
    name: "Attack Surface",
    path: "/surface",
    icon: Radar
  }
];

const managementLinks = [
  {
    name: "Reports",
    path: "/reports",
    icon: FileChartColumn
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings
  }
];

export default function Sidebar({
  collapsed = false,
  setCollapsed = () => {}
}) {
  const { t } = useLanguage();

  return (
    <aside className={`app-sidebar ${collapsed ? "collapsed" : ""}`}>

      <div className="sidebar-navigation">

        <section className="sidebar-section">
          {!collapsed && (
            <span className="sidebar-label">{t("WORKSPACE")}</span>
          )}

          <nav className="sidebar-links">
            {mainLinks.map(({ name, path, icon: Icon, end }) => (
              <NavLink
                to={path}
                key={path}
                end={end}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
                title={collapsed ? t(name) : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                {!collapsed && <span>{t(name)}</span>}
              </NavLink>
            ))}
          </nav>
        </section>

        <div className="sidebar-divider" />

        <section className="sidebar-section">
          {!collapsed && (
            <span className="sidebar-label">{t("MANAGEMENT")}</span>
          )}

          <nav className="sidebar-links">
            {managementLinks.map(({ name, path, icon: Icon }) => (
              <NavLink
                to={path}
                key={path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
                title={collapsed ? t(name) : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                {!collapsed && <span>{t(name)}</span>}
              </NavLink>
            ))}
          </nav>
        </section>

      </div>

      <div className="sidebar-footer">
        <button
          className="sidebar-collapse"
          onClick={() => setCollapsed(!collapsed)}
          title={t(collapsed ? "Expand sidebar" : "Collapse sidebar")}
          type="button"
        >
          <ChevronLeft
            size={18}
            className={collapsed ? "rotate-icon" : ""}
          />
          {!collapsed && <span>{t("Collapse sidebar")}</span>}
        </button>
      </div>

    </aside>
  );
}
