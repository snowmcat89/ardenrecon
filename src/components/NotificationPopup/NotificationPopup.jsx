import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ExternalLink, LayoutDashboard, X } from "lucide-react";

import welcomeBanner from "../../assets/banner-fdd86c790922941859d4483466bb0c01.webp";
import songQr from "../../assets/ardenrecon_song_qr.png";
import smallCat from "../../assets/smallcat.webp";
import "./NotificationPopup.css";
import { useLanguage } from "../../i18n/LanguageContext.jsx";

const DISMISS_KEY = "ardenrecon-welcome-dismissed";
const MUSIC_DISMISS_KEY = "ardenrecon-music-notice-dismissed";

const utilities = [
  "CVE Intelligence — Browse vulnerability records and advisories",
  "Domain Recon and Attack Surface — Review public-facing assets",
  "Google Dorks — Build queries for authorized domains",
  "Reports — Organize assessment findings"
];

export default function NotificationPopup() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [musicNoticeVisible, setMusicNoticeVisible] = useState(
    () => window.sessionStorage.getItem(MUSIC_DISMISS_KEY) !== "true"
  );
  const closingRef = useRef(false);
  const closeTimerRef = useRef(null);

  const handleClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    window.sessionStorage.setItem(DISMISS_KEY, "true");
    closeTimerRef.current = window.setTimeout(() => setVisible(false), 250);
  }, []);

  const handleMusicNoticeClose = () => {
    window.sessionStorage.setItem(MUSIC_DISMISS_KEY, "true");
    setMusicNoticeVisible(false);
  };

  useEffect(() => {
    if (window.sessionStorage.getItem(DISMISS_KEY) === "true") return undefined;

    const timer = window.setTimeout(() => setVisible(true), 3000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimerRef.current), []);

  useEffect(() => {
    if (!visible) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible, handleClose]);

  return (
    <>
      {musicNoticeVisible && (
        <aside className="music-notice" aria-label={t("A little surprise")}>
          <img className="music-notice-cat" src={smallCat} alt="" />
          <button
            type="button"
            className="music-notice-close"
            onClick={handleMusicNoticeClose}
            aria-label={t("Close music notification")}
          >
            <X size={12} />
          </button>

          <div className="music-notice-content">
            <img className="music-notice-qr" src={songQr} alt={t("Scan to listen to the music")} />
            <div className="music-notice-copy">
              <span className="music-notice-eyebrow">{t("A LITTLE SURPRISE")}</span>
              <strong>{t("Take a break.")}</strong>
              <p>{t("Even security researchers deserve a moment to enjoy some music.")}</p>
              <span className="music-notice-link">
                {t("Listen now")} <ExternalLink size={8} aria-hidden="true" />
              </span>
            </div>
          </div>
          <div className="music-notice-footer">
            <strong>ARDENRECON</strong>
            <span aria-hidden="true">·</span>
            <span>{t("Enjoy the music")}</span>
          </div>
        </aside>
      )}

      {visible && (
        <div
          className={`welcome-overlay ${closing ? "closing" : ""}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleClose();
          }}
        >
          <section
            className="welcome-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-title"
          >
            <div className="welcome-visual">
              <img className="welcome-banner" src={welcomeBanner} alt="" />
            </div>

            <div className="welcome-content">
              <button
                type="button"
                className="welcome-close"
                onClick={handleClose}
                aria-label={t("Close welcome dialog")}
                autoFocus
              >
                <X size={18} />
              </button>

              <span className="welcome-eyebrow">{t("WELCOME TO ARDEN RECON")}</span>
              <h1 id="welcome-title">{t("Your security toolkit")}</h1>
              <p className="welcome-intro">
                {t("Explore the utilities available in your workspace:")}
              </p>

              <ul className="welcome-utilities">
                {utilities.map((utility) => (
                  <li key={utility}>
                    <Check size={15} aria-hidden="true" />
                    <span>{t(utility)}</span>
                  </li>
                ))}
              </ul>

              <Link
                className="welcome-dashboard-link"
                to="/dashboard"
                onClick={handleClose}
              >
                <LayoutDashboard size={16} />
                {t("Open dashboard")}
              </Link>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
