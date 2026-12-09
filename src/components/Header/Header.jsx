
import React, { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  SlidersHorizontal,
  ChevronDown,
  ArrowRight,
  Languages,
  Shield,
  Bug,
  Radar,
  Globe,
  Search,
  LockKeyhole,
  Network,
  Server,
  Code,
  Database,
  Cloud,
  FileSearch,
  ShieldCheck,
  Terminal,
  BookOpen,
  GraduationCap,
  Briefcase,
  Newspaper,
  Monitor,
  LogOut,
  Moon,
  Sparkles,
  Sun
} from "lucide-react";

import AuthModal from "../AuthModal/AuthModal.jsx";
import LocationNotice from "../LocationNotice/LocationNotice.jsx";
import { logoutUser } from "../../utils/auth.js";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import "./Header.css";
import profile from "../../../public/images/dah.jpg";
import widget_mascot_icon from "../../assets/widget_mascot_icon.png";

const applications = [
  { name: "Notes", symbol: "e", color: "#1685E9" },
  { name: "VK Mail", symbol: "✉", color: "#1685E9" },
  { name: "Answers", symbol: "?", color: "#3987D8" },
  { name: "Weather", symbol: "☂", color: "#1685E9" },
  { name: "People", symbol: "✦", color: "#A77BEA" },
  { name: "TV Channels", symbol: "TV", color: "#1685E9" },
  { name: "Horoscopes", symbol: "✧", color: "#22252A" }
];

const services = [
  [
    { name: "Red Teaming", icon: Shield, path: "/dashboard" },
    { name: "Attack Surface", icon: Radar, path: "/surface" },
    { name: "Vulnerability Research", icon: Bug, path: "/cve" },
    { name: "Domain Intelligence", icon: Globe, path: "/recon" },
    { name: "Google Dorking", icon: Search, path: "/dork" },
    { name: "Penetration Testing", icon: LockKeyhole, path: "/recon" }
  ],
  [
    { name: "Network Analysis", icon: Network, path: "/recon" },
    { name: "Infrastructure", icon: Server, path: "/surface" },
    { name: "Code Analysis", icon: Code, path: "/cve" },
    { name: "Threat Intelligence", icon: Database, path: "/cve" },
    { name: "Cloud Security", icon: Cloud, path: "/surface" },
    { name: "Digital Footprint", icon: FileSearch, path: "/recon" }
  ],
  [
    { name: "Security Audits", icon: ShieldCheck, path: "/reports" },
    { name: "Linux Security", icon: Terminal, path: "/dashboard" },
    { name: "Learning Center", icon: BookOpen, path: "/dashboard" },
    { name: "Certifications", icon: GraduationCap, path: "/dashboard" },
    { name: "Security Careers", icon: Briefcase, path: "/dashboard" },
    { name: "Research Updates", icon: Newspaper, path: "/reports" }
  ],

];

const themeChoices = [
  { value: "light", label: "Bright theme", icon: Sun },
  { value: "dark", label: "Dark theme", icon: Moon },
  { value: "system", label: "Use system setting", icon: Monitor }
];

function ApplicationsMenu({ onNavigate, t }) {
  return (
    <div className="applications-menu">
      <div className="app-shortcuts">
        {applications.map((app) => (
          <button className="app-shortcut" key={app.name} type="button">
            <span
              className="app-shortcut-icon"
              style={{ backgroundColor: app.color }}
            >
              {app.symbol}
            </span>
            <span>{t(app.name)}</span>
          </button>
        ))}
      </div>

      <div className="services-grid">
        {services.map((column, index) => (
          <div className="service-column" key={index}>
            {column.map(({ name, icon: Icon, path }) => (
              <Link
                to={path}
                className="service-item"
                key={name}
                onClick={onNavigate}
              >
                <Icon size={15} strokeWidth={1.8} />
                <span>{t(name)}</span>
              </Link>
            ))}
          </div>
        ))}
      </div>

      <button className="all-services" type="button">
        {t("See all services")} <span>→</span>
      </button>
    </div>
  );
}

export default function Header({
  currentUser,
  theme = "light",
  onThemeChange,
  onAuthenticated,
  onLogout,
  authRequest,
  onAuthRequestHandled
}) {
  const { language, setLanguage, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const projectsTriggerRef = useRef(null);
  const profileMenuRef = useRef(null);
  const getProjectsAnchor = useCallback(() => projectsTriggerRef.current, []);
  const openAuth = useCallback((mode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  }, []);

  React.useEffect(() => {
    if (!profileMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  const isLoggedIn = Boolean(currentUser);

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logoutUser();
    onLogout?.();
  };

  const languageLabel = language === "ru" ? "Русский" : "English";

  return (
    <>
      <header className="site-header">
        <div className="header-main">
          <a href="/" className="brand">
            <span className="logo-mark" aria-hidden="true"></span>
            <span className="brand-name">Arden</span>
          </a>

          <nav className="main-navigation">
            <a href="/">{t("Home")}</a>
            <a href="/dashboard">{t("Services")}</a>

            <div
              className="projects-wrapper"
              onMouseEnter={() => setMenuOpen(true)}
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button
                ref={projectsTriggerRef}
                className={`projects-trigger ${
                  menuOpen ? "active" : ""
                }`}
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
                aria-haspopup="true"
                type="button"
              >
                {t("All Projects")}
                <ChevronDown
                  size={14}
                  className={menuOpen ? "chevron-open" : ""}
                />
              </button>

              {menuOpen && <ApplicationsMenu onNavigate={() => setMenuOpen(false)} t={t} />}
            </div>

            <a href="#api">{t("API")}</a>
            <a href="/about">{t("About")}</a>
          </nav>

          <div className="header-actions">
            {!isLoggedIn ? (
              <>
                <button
                  className="auth-button login-button"
                  onClick={() => openAuth("login")}
                  type="button"
                >
                  {t("Login")}
                </button>

                <button
                  className="auth-button register-button"
                  onClick={() => openAuth("register")}
                  type="button"
                >
                  {t("Register")}
                </button>

                <a
                  href="/settings"
                  className="settings-button"
                  title={t("Settings")}
                >
                  <SlidersHorizontal size={19} />
                </a>
              </>
            ) : (
              <>
                <a href="/notes" className="notes-button">
                  <span className="notes-image-placeholder">
                    <img src={widget_mascot_icon} alt="prf" />
                  </span>
                  {t("Your notes")}
                </a>

                <div className="profile-menu-wrapper" ref={profileMenuRef}>
                  <button
                    type="button"
                    className="profile-button"
                    onClick={() => setProfileMenuOpen((open) => !open)}
                    title="Account menu"
                    aria-label={`${t("Account management")}: ${currentUser.name}`}
                    aria-expanded={profileMenuOpen}
                    aria-haspopup="dialog"
                  >
                    <img src={profile} alt="" />
                  </button>

                  {profileMenuOpen && (
                    <div className="profile-menu" role="dialog" aria-label="Account menu">
                      <Link
                        className="profile-menu-user"
                        to="/settings#personal-data"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <img src={profile} alt="" />
                        <span className="profile-menu-identity">
                          <strong className="profile-menu-name">
                            {currentUser.name}
                            <Sparkles size={13} aria-hidden="true" />
                          </strong>
                          <span className="profile-menu-email">{currentUser.email}</span>
                        </span>
                        <ArrowRight className="profile-menu-arrow" size={15} aria-hidden="true" />
                      </Link>

                      <div className="profile-menu-links">
                        <Link to="/settings#personal-data" onClick={() => setProfileMenuOpen(false)}>
                          <UserRound size={16} />
                          {t("Personal data")}
                        </Link>
                        <Link to="/settings#security" onClick={() => setProfileMenuOpen(false)}>
                          <ShieldCheck size={16} />
                          {t("Password and security")}
                        </Link>
                        <button type="button" onClick={handleLogout}>
                          <LogOut size={16} />
                          {t("Log out")}
                        </button>
                      </div>

                      <div className="profile-language">
                        <div className="profile-language-label">
                          <Languages size={15} />
                          <span>{t("Language")}</span>
                        </div>
                        <div className="profile-language-options" role="group" aria-label={t("Language")}>
                          <button
                            type="button"
                            className={language === "en" ? "active" : ""}
                            aria-pressed={language === "en"}
                            aria-label="English"
                            onClick={() => setLanguage("en")}
                          >
                            EN
                          </button>
                          <button
                            type="button"
                            className={language === "ru" ? "active" : ""}
                            aria-pressed={language === "ru"}
                            aria-label="Русский"
                            onClick={() => setLanguage("ru")}
                          >
                            RU
                          </button>
                        </div>
                      </div>

                      <div className="profile-theme">
                        <span className="profile-theme-title">{t("Appearance")}</span>
                        {themeChoices.map(({ value, label, icon: Icon }) => (
                          <label className="profile-theme-choice" key={value}>
                            <input
                              type="radio"
                              name="site-theme"
                              value={value}
                              checked={theme === value}
                              onChange={() => onThemeChange?.(value)}
                            />
                            <Icon size={15} />
                            <span>{t(label)}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        <LocationNotice
          getAnchor={getProjectsAnchor}
          title={t("Location settings")}
          text={t("Location settings can help personalize your workspace. You can review or change them in Settings.")}
          storageKey="ardenrecon-location-notice-dismissed"
          delay={3000}
        />
      </header>

      <AuthModal
        isOpen={authOpen || Boolean(authRequest)}
        mode={authRequest || authMode}
        onClose={() => {
          setAuthOpen(false);
          onAuthRequestHandled?.();
        }}
        onAuthenticated={onAuthenticated}
      />
    </>
  );
}
