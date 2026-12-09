
import React from "react";
import "./Home.css";

import firewallImage from "../../../assets/firewall.webp";
import Bugi from "../../../assets/bug.webp";
import lockerImage from "../../../assets/locker.png";
import { useLanguage } from "../../../i18n/LanguageContext.jsx";

const features = [
  {
    id: "dashboard",
    number: "01",
    eyebrow: "SECURITY OVERVIEW",
    title: "Your entire security landscape. One clear overview.",
    description:
      "Get a centralized view of your security reconnaissance activities through an organized dashboard. Keep track of your investigations, review important discoveries, monitor vulnerability research and get a clearer understanding of your current security landscape. Instead of navigating between different tools and scattered information, bring your security activities together in one place. The dashboard gives you a starting point for understanding your work, following your progress and deciding what deserves your attention next.",
    highlight:
      "One workspace. A clearer picture of everything you're investigating.",
    image: "/images/analyse.png",
    imageAlt: "Cybersecurity dashboard illustration",
    background: "white",
    imageSide: "left",
  },
  {
    id: "attack-surface",
    number: "02",
    eyebrow: "ATTACK SURFACE RECONNAISSANCE",
    title: "Discover what's exposed. Understand what needs protection.",
    description:
      "Every organization has a digital footprint that extends beyond its main website. Domains, subdomains, IP addresses, hosts and publicly accessible services can reveal important information about its external infrastructure. ArdenRecon's Attack Surface module helps you explore these assets and understand how they relate to one another. Configure your reconnaissance settings, investigate discovered infrastructure and identify publicly exposed assets that may require further attention. Build a better picture of your external environment instead of looking at individual assets in isolation.",
    highlight:
      "You cannot protect what you don't know exists.",
    image: "/images/welcome_npc.png",
    imageAlt: "Attack surface reconnaissance illustration",
    background: "black",
    imageSide: "right",
  },
  {
    id: "cve-intelligence",
    number: "03",
    eyebrow: "VULNERABILITY INTELLIGENCE",
    title: "Know the vulnerabilities behind the technology.",
    description:
      "Software vulnerabilities are an important part of understanding an organization's security posture. With CVE Search, explore the Common Vulnerabilities and Exposures database and investigate publicly documented security weaknesses. Search for specific CVE identifiers, examine vulnerability descriptions, review severity scores and understand the technologies affected. Whether you're researching a particular vulnerability or exploring security issues associated with a software product, access the information you need to make better-informed security decisions. Move beyond vulnerability names and understand the risks behind them.",
    highlight:
      "Find the vulnerability. Understand its impact. Know what to investigate.",
    image: "/images/datacenter.png",
    imageAlt: "Vulnerability intelligence illustration",
    background: "blue",
    imageSide: "left",
  },
  {
    id: "google-dorking",
    number: "04",
    eyebrow: "ADVANCED SEARCH TECHNIQUES",
    title: "Look deeper into what's publicly accessible.",
    description:
      "Search engines index an enormous amount of publicly available information, but ordinary searches don't always reveal everything worth investigating. Google Dorking uses advanced search operators to make those searches more precise and targeted. Explore techniques for identifying indexed files, discovering publicly accessible directories, locating exposed documents and investigating information associated with specific domains. Combine search operators to narrow your results and make public-information reconnaissance more efficient. Use these techniques responsibly and only within authorized security assessments.",
    highlight:
      "Search smarter. Discover more. Investigate with precision.",
    image: "/images/finding.png",
    imageAlt: "Researcher investigating publicly indexed information",
    background: "white",
    imageSide: "right",
  },
  {
    id: "security-workspace",
    number: "05",
    eyebrow: "UNIFIED SECURITY WORKSPACE",
    title: "From scattered information to organized intelligence.",
    description:
      "Security investigations can quickly involve multiple tools, technical details and different sources of information. ArdenRecon brings your reconnaissance and vulnerability research activities into one organized environment. Move between your dashboard, attack surface investigations, CVE research and advanced search capabilities without losing sight of the bigger picture. Keep your work structured, review the information you've gathered and build a more understandable view of the security landscape you're assessing.",
    highlight:
      "Everything connected. Every investigation easier to follow.",
    image: "/images/guysecure.png",
    imageAlt: "Security researcher protecting a digital workspace",
    background: "white",
    imageSide: "left",
  },
];
function FeatureSection({ feature }) {
  const { t } = useLanguage();

  return (
    <section
      id={feature.id}
      className={`feature-section feature-${feature.background}`}
    >
      <div
        className={`feature-inner image-${feature.imageSide}`}
      >
        <div className="feature-image-side">
          <img
            src={feature.image}
            alt={feature.imageAlt}
            className="feature-image"
          />
        </div>

        <div className="feature-text-side">
          <div className="feature-copy">
            <span className="feature-number">
              {feature.number} / ARDENRECON
            </span>

            <span className="feature-eyebrow">
              {t(feature.eyebrow)}
            </span>

            <h2>
              {t(feature.title)}
            </h2>

            <p>
              {t(feature.description)}
            </p>

            <div className="feature-highlight">
              {t(feature.highlight)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useLanguage();

  return (
    <main className="home-page">

      {/* ORIGINAL HERO - PRESERVED */}

      <section className="hero-section">

        <img
          src={firewallImage}
          alt={t("Firewall protection")}
          className="hero-controller"
        />

        <div className="hero-content">
          <h1>{t("Your security. Your visibility.")}</h1>

          <p>
            {t("Discover your digital attack surface,")}
            <br className="desktop-break" />
            {t("investigate vulnerabilities and explore")}
            <br className="desktop-break" />
            {t("your security landscape with ArdenRecon.")}
          </p>

          <button className="join-button">
            {t("Explore ArdenRecon")}
          </button>

          <span className="agreement-text">
            {t("A unified workspace for security reconnaissance.")}
          </span>

          <span className="recommendation-text">
            {t("Discover. Investigate. Understand.")}
          </span>
        </div>

        <img
          src={Bugi}
          alt="ArdenRecon decorative illustration"
          className="hero-mascot"
        />

      </section>
<section className="home-intro">
  <div className="intro-content">
    <span className="intro-label">
    {t("INTRODUCING ARDENRECON")}
    </span>

    <h2>
      {t("Visibility is the beginning")}
      <br />
      <span>{t("of better security.")}</span>
    </h2>

    <p>
      {t("Understanding your security environment requires more than looking at individual vulnerabilities or checking a single domain. It means understanding your exposed infrastructure, investigating potential weaknesses and connecting information from different sources.")}

      <br /><br />

      {t("ArdenRecon brings these essential reconnaissance capabilities together in one environment, giving you practical tools to explore digital assets, research vulnerabilities and better understand your external attack surface.")}
    </p>
  </div>
</section>
      {/* MAIN FEATURES */}

      {features.map((feature) => (
        <FeatureSection
          key={feature.id}
          feature={feature}
        />
      ))}

  <section className="home-final">
  <img
    src={lockerImage}
    alt="Interlocking links representing connected security tools"
    className="final-image"
  />

  <div className="final-content">
    <h2>{t("Discover. Understand. Investigate.")}</h2>

    <p>
      {t("Effective security reconnaissance starts with the right questions. What is publicly exposed, which technologies are in use, and which vulnerabilities are worth investigating? ArdenRecon brings your tools and findings together in one place.")}
    </p>
  </div>

  <button className="join-button">{t("Start exploring")}</button>

  <span className="agreement-text">
    {t("A unified workspace for security reconnaissance.")}
  </span>

  <span className="recommendation-text">
    {t("Discover what's there. Understand what matters.")}
  </span>
</section>

    </main>
  );
}
