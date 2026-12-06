import React, { useState, useRef, useCallback } from "react";
import LocationNotice from "../LocationNotice/LocationNotice.jsx";
import AuthModal from "../AuthModal/AuthModal.jsx";
import {
  Settings,
  SlidersHorizontal,
  UserRound,
  ChevronDown,
  Car,
  Trophy,
  Clapperboard,
  Heart,
  Baby,
  House,
  PawPrint,
  Cloud,
  Music,
  Video,
  Gamepad2,
  ShoppingBag,
  CalendarDays,
  BookOpen,
  CloudSun,
  Phone,
  GraduationCap,
  Briefcase,
  Monitor,
  Sparkles,
  Tv,
  Newspaper,
  Search,
  Camera,
  Mail,
  FileText,
  Menu
} from "lucide-react";


import "./Header.css";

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
    { name: "Auto", icon: Car },
    { name: "Sport", icon: Trophy },
    { name: "Cinema", icon: Clapperboard },
    { name: "Hi-Tech", icon: Monitor },
    { name: "Health", icon: Heart },
    { name: "Children", icon: Baby },
    { name: "Education", icon: BookOpen },
    { name: "Home", icon: House },
    { name: "Pets", icon: PawPrint }
  ],
  [
    { name: "Skillbox", icon: GraduationCap },
    { name: "GeekBrains", icon: GraduationCap },
    { name: "VK Kancyna", icon: ShoppingBag },
    { name: "VK Dobro", icon: Heart },
    { name: "RuStore", icon: ShoppingBag },
    { name: "VK Play", icon: Gamepad2 },
    { name: "VK Clips", icon: Video },
    { name: "VK Video", icon: Monitor },
    { name: "VK Music", icon: Music }
  ],
  [
    { name: "VK Calls", icon: Phone },
    { name: "VK Dating", icon: Heart },
    { name: "VK Messenger", icon: Mail },
    { name: "VK Education", icon: GraduationCap },
    { name: "VK Tutorials", icon: BookOpen },
    { name: "Tickets", icon: CalendarDays },
    { name: "Promotions", icon: Sparkles }
  ],
  [
    { name: "VK Tech", icon: Monitor },
    { name: "VK Cloud", icon: Cloud },
    { name: "VK WorkSpace", icon: Briefcase },
    { name: "VK Advertising", icon: Newspaper },
    { name: "MyTracker", icon: Search }
  ]
];

function ApplicationsMenu() {
  return (
    <div className="applications-menu">
      <div className="app-shortcuts">
        {applications.map((app) => (
          <button className="app-shortcut" key={app.name}>
            <span
              className="app-shortcut-icon"
              style={{ backgroundColor: app.color }}
            >
              {app.symbol}
            </span>
            <span>{app.name}</span>
          </button>
        ))}
      </div>

      <div className="services-grid">
        {services.map((column, index) => (
          <div className="service-column" key={index}>
            {column.map(({ name, icon: Icon }) => (
              <button className="service-item" key={name}>
                <Icon size={15} strokeWidth={1.8} />
                <span>{name}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      <button className="all-services">
        See all services <span>→</span>
      </button>
    </div>
  );
}



export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  // Temporary until real authentication is connected.
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return (
    <>
      <header className="site-header">
        <div className="header-main">

          <a href="/" className="brand">
            <span className="logo-mark" aria-hidden="true"></span>
            <span className="brand-name">Arden</span>
          </a>

          <nav className="main-navigation">
            <a href="#">Mail <span className="mail-count">8</span></a>
            <a href="#">Cloud</a>
            <a href="#">Social</a>

            <div
              className="projects-wrapper"
              onMouseEnter={() => setMenuOpen(true)}
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button
                className={`projects-trigger ${menuOpen ? "active" : ""}`}
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
                aria-haspopup="true"
              >
                All Projects
                <ChevronDown
                  size={14}
                  className={menuOpen ? "chevron-open" : ""}
                />
              </button>

              {menuOpen && <ApplicationsMenu />}
            </div>

            <a href="#">VK</a>
            <a href="#">News</a>
            <a href="#">Discover</a>
            <a href="#">My World</a>
            <a href="#">Games</a>
            <a href="#">Calendar</a>
          </nav>

          <div className="header-actions">

            {!isLoggedIn ? (
              <>
                <button
                  className="auth-button login-button"
                  onClick={() => openAuth("login")}
                >
                  Login
                </button>

                <button
                  className="auth-button register-button"
                  onClick={() => openAuth("register")}
                >
                  Register
                </button>

                <a
                  href="/settings"
                  className="settings-button"
                  title="Settings"
                >
                  <SlidersHorizontal size={19} />
                </a>
              </>
            ) : (
              <>
                <a href="/notes" className="notes-button">
                  <FileText size={15} />
                  Your notes
                </a>

                <a href="/settings" className="profile-button">
                  <UserRound size={19} />
                </a>
              </>
            )}

          </div>
        </div>
      </header>

      <AuthModal
        isOpen={authOpen}
        mode={authMode}
        onClose={() => setAuthOpen(false)}
      />
    </>
  );
}
