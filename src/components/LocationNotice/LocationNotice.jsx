import "@fontsource-variable/inter";
import { useState, useEffect, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LocationNotice.css';
import { useLanguage } from "../../i18n/LanguageContext.jsx";

function LocationNotice({
  getAnchor,
  title,
  text,
  storageKey,
  delay = 3000,
}) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState(null);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    if (window.localStorage.getItem(storageKey) === 'true') return undefined;
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [storageKey, delay]);

  useLayoutEffect(() => {
    if (!visible) return;
    const place = () => {
      const anchor = getAnchor();
      const header = anchor?.closest('.site-header');
      if (!anchor || !header) return;
      const anchorRect = anchor.getBoundingClientRect();
      const headerRect = header.getBoundingClientRect();
      setPos({
        left: anchorRect.left - headerRect.left + anchorRect.width / 2 - 35,
        top: anchorRect.bottom - headerRect.top + 12,
      });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [visible, getAnchor]);

  const handleClose = () => {
    setVisible(false);
    window.localStorage.setItem(storageKey, 'true');
  };

  if (!visible || !pos) return null;

  return (
    <div className="notice-card" style={{ left: pos.left, top: pos.top }} role="region" aria-label={t("Notification")}>
      <button className="notice-close" onClick={handleClose} aria-label={t("Close notification")}>✕</button>
      <h3 className="notice-title">{title}</h3>
      <p className="notice-text">{text}</p>
      <div className="notice-actions">
        <button type="button" className="btn-primary" onClick={handleClose}>{t("Got it")}</button>
        <button type="button" className="btn-secondary" onClick={() => { handleClose(); navigate('/settings'); }}>{t("Settings")}</button>
      </div>
    </div>
  );
}

export default LocationNotice;