INFO

2. Everything We Are Building (Your Complete Blueprint)

Here is the exact checklist of features and pages for RECONX, combining your OSINT tools with the Mail.ru / Astra aesthetic:

Core OSINT Intelligence Tools (Interactive Frontend Logic)

1. CVE Intelligence (/cve):
	• Inputs: Search by CVE ID (CVE-2024-3094), Product/Vendor, Severity pills (Critical, High, Medium, Low), and CVSS score slider.
	• Output: Clean table/cards showing CVE ID, severity badge, CVSS score, description, and affected software (filtered live from src/data/cves.json).
2. Google Dork Generator (/dorks):
	• Inputs: Target domain (example.com), File extension dropdown (pdf, env, sql, log), Keywords, and Search operators (inurl:, intitle:, ext:).
	• Output: Real-time generated dork string (e.g., site:example.com filetype:env "DB_PASSWORD"), a Copy button, and an Open in Google button (https://google.com...) that actually executes the real search in a new tab.
3. Domain Reconnaissance (/recon):
	• Inputs: Target domain input + category toggles (DNS Records, WHOIS, Subdomains, SSL & Tech Stack).
	• Output: Organized cards showing A/MX/TXT records, discovered subdomains, SSL issuer/expiry, and detected technologies (using rich mock JSON + optional real public DNS lookup via Google/Cloudflare DNS-over-HTTPS API if you want live results).


── pages/                  full screens
    │   ├── Dashboard.jsx
    │   ├── CveIntel.jsx
    │   ├── DorkGen.jsx
    │   ├── DomainRecon.jsx
    │   ├── AttackSurface.jsx
    │   ├── Reports.jsx
    │   └── Settings.jsx