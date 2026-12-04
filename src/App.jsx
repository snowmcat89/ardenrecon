import { Routes, Route } from "react-router-dom";
import Header from "./Components/Header/Header";

import Home from "./pages/home/Home";
import About from "./pages/about/About";
import { Dashboard, CVE, Dork, Recon, Surface, Reports, Settings } from "./pages/utilities";

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/cve" element={<CVE />} />
          <Route path="/dork" element={<Dork />} />
          <Route path="/recon" element={<Recon />} />
          <Route path="/surface" element={<Surface />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<h1>404</h1>} />
        </Routes>
      </main>
    </>
  );
}