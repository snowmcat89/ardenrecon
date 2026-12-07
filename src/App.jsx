
import React from "react";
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

import "./App.css";

export default function App() {
  const location = useLocation();

  // Only utility pages should display the sidebar.
  const utilityRoutes = [
    "/dashboard",
    "/cve",
    "/dork",
    "/recon",
    "/surface",
    "/reports",
    "/settings"
  ];

  const showSidebar = utilityRoutes.includes(location.pathname);

  return (
    <>
      <RouteProgress />
      <Header />
      <NotificationPopup />

      <div className={showSidebar ? "workspace-layout" : ""}>

        {showSidebar && <Sidebar />}

        <main className={showSidebar ? "workspace-main" : "public-main"}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />

            <Route path="/about" element={<About />} />

            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/cve" element={<CVE />} />
            <Route path="/dork" element={<Dork />} />
            <Route path="/recon" element={<Recon />} />
            <Route path="/surface" element={<Surface />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />

            <Route path="*" element={<h1>404 - Page Not Found</h1>} />
          </Routes>
        </main>

      </div>
    </>
  );
}
