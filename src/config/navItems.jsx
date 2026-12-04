import { LayoutDashboard, ShieldAlert, Search, Globe, Radar, FileText, Settings } from "lucide-react";

export const toolItems = [
  { path: "/dashboard", label: "Dashboard",        icon: LayoutDashboard },
  { path: "/cve",       label: "CVE Intelligence", icon: ShieldAlert },
  { path: "/dork",      label: "Google Dork",      icon: Search },
  { path: "/recon",     label: "Domain Recon",     icon: Globe },
  { path: "/surface",   label: "Attack Surface",   icon: Radar },
  { path: "/reports",   label: "Reports",          icon: FileText },
  { path: "/settings",  label: "Settings",         icon: Settings },
];