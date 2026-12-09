
import { useState, useCallback, useEffect, useLayoutEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Header from "./components/Header/Header.jsx";
import Sidebar from "./components/Sidebar/Sidebar.jsx";
import RouteProgress from "./components/RouteProgress/RouteProgress.jsx";
import NotificationPopup from "./components/NotificationPopup/NotificationPopup.jsx";

import Home from "./components/pages/home/Home.jsx";
import About from "./components/pages/about/About.jsx";

import Dashboard from "./components/pages/utilities/Dashboard.jsx";
import CVE from "./components/pages/utilities/CVE";
import Dork from "./components/pages/utilities/Dork";
import Recon from "./components/pages/utilities/Recon";
import Surface from "./components/pages/utilities/Surface";
import Reports from "./components/pages/utilities/Reports";
import Settings from "./components/pages/utilities/Settings";

import { getCurrentUser } from "./utils/auth.js";
import { useLanguage } from "./i18n/LanguageContext.jsx";

import "./App.css";
import "./theme.css";

const utilityRoutes = [
  "/dashboard",
  "/cve",
  "/dork",
  "/recon",
  "/surface",
  "/reports",
  "/settings"
];

const THEME_STORAGE_KEY = "ardenrecon-theme";

function getSavedTheme() {
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  return ["light", "dark", "system"].includes(savedTheme) ? savedTheme : "light";
}

function ProtectedRoute({
  currentUser,
  onRequireAuth,
  children
}) {
  useEffect(() => {
    if (!currentUser) {
      onRequireAuth();
    }
  }, [currentUser, onRequireAuth]);

  if (!currentUser) {
    return null;
  }

  return children;
}

export default function App() {
  const location = useLocation();
  const { t } = useLanguage();
  const [theme, setTheme] = useState(getSavedTheme);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const systemPreference = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      root.dataset.theme = theme === "system"
        ? (systemPreference.matches ? "dark" : "light")
        : theme;
    };

    applyTheme();
    if (theme !== "system") return undefined;

    systemPreference.addEventListener("change", applyTheme);
    return () => systemPreference.removeEventListener("change", applyTheme);
  }, [theme]);

  const [currentUser, setCurrentUser] = useState(() =>
    getCurrentUser()
  );

  const [authRequest, setAuthRequest] = useState(null);

  const hiddenHeaderPages = [];

  const showHeader = !hiddenHeaderPages.includes(
    location.pathname
  );

  const showSidebar = utilityRoutes.includes(
    location.pathname
  );

  const requireAuth = useCallback(() => {
    setAuthRequest((previous) => previous || "register");
  }, []);

  const handleAuthenticated = useCallback((session) => {
    setCurrentUser(session);
    setAuthRequest(null);
  }, []);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const handleThemeChange = useCallback((nextTheme) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    setTheme(nextTheme);
  }, []);

  return (
    <>
      <RouteProgress />

      {showHeader && (
        <Header
          currentUser={currentUser}
          theme={theme}
          onThemeChange={handleThemeChange}
          onAuthenticated={handleAuthenticated}
          onLogout={handleLogout}
          authRequest={authRequest}
          onAuthRequestHandled={() => setAuthRequest(null)}
        />
      )}

      <NotificationPopup />

      <div className={showSidebar ? "workspace-layout" : ""}>
        {showSidebar && <Sidebar />}

        <main
          className={
            showSidebar ? "workspace-main" : "public-main"
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />

            <Route path="/about" element={<About />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute
                  currentUser={currentUser}
                  onRequireAuth={requireAuth}
                >
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/cve"
              element={
                <ProtectedRoute
                  currentUser={currentUser}
                  onRequireAuth={requireAuth}
                >
                  <CVE />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dork"
              element={
                <ProtectedRoute
                  currentUser={currentUser}
                  onRequireAuth={requireAuth}
                >
                  <Dork />
                </ProtectedRoute>
              }
            />

            <Route
              path="/recon"
              element={
                <ProtectedRoute
                  currentUser={currentUser}
                  onRequireAuth={requireAuth}
                >
                  <Recon />
                </ProtectedRoute>
              }
            />

            <Route
              path="/surface"
              element={
                <ProtectedRoute
                  currentUser={currentUser}
                  onRequireAuth={requireAuth}
                >
                  <Surface />
                </ProtectedRoute>
              }
            />

            <Route
              path="/reports"
              element={
                <ProtectedRoute
                  currentUser={currentUser}
                  onRequireAuth={requireAuth}
                >
                  <Reports />
                </ProtectedRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <ProtectedRoute
                  currentUser={currentUser}
                  onRequireAuth={requireAuth}
                >
                  <Settings
                    currentUser={currentUser}
                    theme={theme}
                    onThemeChange={handleThemeChange}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="*"
              element={<h1>{t("404 - Page Not Found")}</h1>}
            />
          </Routes>
        </main>
      </div>
    </>
  );
}
