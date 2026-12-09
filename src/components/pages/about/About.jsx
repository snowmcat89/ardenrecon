
import React from "react";
import {
  Monitor,
  Send,
  Mail,
  Code2,
  BookOpen,
  ShieldCheck,
  GitBranch,
} from "lucide-react";

import "./About.css";
import { useLanguage } from "../../../i18n/LanguageContext.jsx";

const sections = [
  {
    icon: Monitor,
    title: "Desktop Application",
    description:
      "Discover the ArdenRecon desktop experience and explore its capabilities.",
    href: "#desktop",
  },
  {
    icon: Send,
    title: "Telegram Community",
    description:
      "Join our community, receive updates and stay connected.",
    href: "#telegram",
  },
  {
    icon: Mail,
    title: "Contact Us",
    description:
      "Have questions, suggestions or feedback? Get in touch with us.",
    href: "mailto:contact@ardenrecon.com",
  },
  {
    icon: Code2,
    title: "API & Integration",
    description:
      "Explore developer resources and potential integration possibilities.",
    href: "#api",
  },
  {
    icon: BookOpen,
    title: "Documentation",
    description:
      "Learn about ArdenRecon and discover how its tools work.",
    href: "#documentation",
  },
];

function AboutCard({ icon: Icon, title, description, href }) {
  const { t } = useLanguage();

  return (
    <a className="about-card" href={href}>
      <div className="about-card-icon-wrapper">
        <Icon className="about-card-icon" size={25} strokeWidth={1.8} />
      </div>

      <h3>{t(title)}</h3>
      <p>{t(description)}</p>
    </a>
  );
}

export default function About() {
  const { t } = useLanguage();

  return (
    <main className="about-page">

      {/* Hero section */}
      <section className="about-hero">
        <div className="about-hero-inner">

          {/* Illustration placeholder - CSS and Lucide only */}
          <div className="about-hero-art">
            <div className="about-art-glow" />

            <div className="about-art-window">
              <div className="about-art-top">
                <span />
                <span />
                <span />
              </div>

              <div className="about-art-content">
                <ShieldCheck size={90} strokeWidth={1.2} />

                <div className="about-art-lines">
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              <div className="about-art-bottom">
                <Code2 size={25} />
                <span>ARDENRECON</span>
              </div>
            </div>

            <div className="about-art-floating shield">
              <ShieldCheck size={37} />
            </div>

            <div className="about-art-floating code">
              <Code2 size={32} />
            </div>
          </div>

          {/* Hero text */}
          <div className="about-hero-text">
            <span className="about-eyebrow">
              <ShieldCheck size={15} />
              {t("ABOUT OUR PLATFORM")}
            </span>

            <h1>
              {t("Discover ")}<span>ArdenRecon</span>
            </h1>

            <p>
              {t("Explore our platform, connect with our team and discover the tools designed to help you understand, investigate and protect your digital attack surface.")}
            </p>
          </div>

        </div>
      </section>

      {/* Information cards */}
      <section className="about-sections">

        <div className="about-section-heading">
          <span>{t("EXPLORE ARDENRECON")}</span>
          <h2>{t("Everything you need to know")}</h2>
          <p>
            {t("Find resources, connect with us and discover more about the ArdenRecon ecosystem.")}
          </p>
        </div>

        <div className="about-cards">
          {sections.map((section) => (
            <AboutCard
              key={section.title}
              {...section}
            />
          ))}
        </div>

      </section>

      {/* Footer */}
      <footer className="about-footer">

        <div className="about-footer-inner">

          <div className="about-footer-brand">
            <div className="about-footer-logo">
              <ShieldCheck size={23} />
              <span>ArdenRecon</span>
            </div>

            <p>
              {t("Understanding the digital attack surface, one discovery at a time.")}
            </p>
          </div>

          <div className="about-footer-column">
            <h4>{t("Platform")}</h4>
            <a href="#desktop">{t("Desktop Application")}</a>
            <a href="#api">{t("API & Integration")}</a>
            <a href="#documentation">{t("Documentation")}</a>
          </div>

          <div className="about-footer-column">
            <h4>{t("Community")}</h4>
            <a href="#telegram">{t("Telegram Community")}</a>
            <a href="#GitBranch">GitBranch</a>
            <a href="#updates">{t("Announcements")}</a>
          </div>

          <div className="about-footer-column">
            <h4>{t("Contact")}</h4>
            <a href="mailto:contact@ardenrecon.com">{t("Email Us")}</a>
            <a href="#support">{t("Support")}</a>
            <a href="#privacy">{t("Privacy Policy")}</a>
          </div>

        </div>

        <div className="about-footer-bottom">
          <span>{t("© 2026 ArdenRecon. All rights reserved.")}</span>

          <div className="about-footer-socials">
            <a href="#GitBranch" aria-label="GitBranch">
              <GitBranch size={18} />
            </a>

            <a href="mailto:contact@ardenrecon.com" aria-label="Email">
              <Mail size={18} />
            </a>

            <a href="#telegram" aria-label="Telegram">
              <Send size={18} />
            </a>
          </div>
        </div>

      </footer>

    </main>
  );
}
