# ArdenRecon

A unified workspace for security reconnaissance, vulnerability intelligence, and attack surface analysis.

![ArdenRecon Landing Page](./assets/landing.png)

## Overview

ArdenRecon brings everyday security research and reconnaissance workflows into a single browser-based environment. Instead of jumping between separate scripts, spreadsheets, and browser tabs, you can map external assets, look up CVE advisories, build Google Dork queries, and keep track of assessment findings in one place.

## Interface & Core Modules

| Workspace Preview | Module & Purpose |
| :--- | :--- |
| ![Dashboard](./assets/dashboard.png) | **Workspace Dashboard (`/dashboard`)**<br>Tracks registered targets, discovered subdomains, endpoints, and active findings. Includes an asset location map and yearly CVE publication charts. |
| ![CVE Explorer](./assets/cve-explorer.png) | **CVE Intelligence Explorer (`/cve`)**<br>Searchable index of 500+ documented vulnerabilities. Filter records by CVE ID, affected product, year, CVSS score, or severity level (Critical, High, Medium, Low). |
| ![Google Dorks](./assets/google-dorks.png) | **Google Dorks Explorer (`/dork`)**<br>Features 15 categorized query templates (Documents, Public Pages, Web Assets, Reports) alongside an interactive Search Operator Studio for building and testing custom `site:`, filetype, and date-filtered queries. |

### Additional Tools

* **Domain Recon & Attack Surface:** Enumerate subdomains, IP addresses, and public-facing services to see how external infrastructure connects.
* **Reports & Notes:** Document findings during an assessment and keep quick scratchpad notes accessible from the top navigation bar.

## Project Structure & Routes

| Path | View | Description |
| :--- | :--- | :--- |
| `/` | Home | Landing overview and quick-start toolkit modal. |
| `/dashboard` | Dashboard | Main workspace metrics, asset distribution, and recent activity. |
| `/cve` | CVE Intelligence | Vulnerability browser and CVSS severity breakdown. |
| `/dork` | Google Dorks | Query template library and live search operator builder. |
| `/domain-recon` | Domain Recon | Subdomain and host discovery workflows. |
| `/attack-surface` | Attack Surface | External exposure mapping and configuration. |
| `/reports` | Reports | Assessment documentation and export management. |

## Local Setup

1. Clone the repository and enter the project directory:
   ```bash
   git clone https://github.com/your-username/ardenrecon.git
   cd ardenrecon
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the Vite development server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.

> **Note on Screenshots:** Place your cropped UI screenshots inside an `assets/` folder (e.g., `assets/landing.png`, `assets/dashboard.png`, `assets/cve-explorer.png`, `assets/google-dorks.png`) so the image links render properly on GitHub.

## Responsible Use

ArdenRecon is intended for authorized security testing, defensive research, and educational use. Only run reconnaissance or search queries against domains and infrastructure you own or have explicit permission to assess.

## License

MIT
