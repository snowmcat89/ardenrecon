import "@fontsource-variable/inter";
// src/Components/LocationNotice.jsx
import { useState, useEffect, useLayoutEffect } from 'react';
import './LocationNotice.css';

function LocationNotice({
  getAnchor,
  title,
  text,
  storageKey,
  delay = 3000,
}) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState(null);

  // show after delay, unless dismissed before
  useEffect(() => {
    let dismissed = false;
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [storageKey, delay]);

  // measure the anchor relative to the header
  useLayoutEffect(() => {
    if (!visible) return;
    const place = () => {
      const a = getAnchor();
      const hdr = a?.closest('.hdr');
      if (!a || !hdr) return;
      const r = a.getBoundingClientRect();
      const h = hdr.getBoundingClientRect();
      setPos({
        left: r.left - h.left + r.width / 2 - 35, // 35 = arrow offset (28 + 7)
        top: r.bottom - h.top + 12,
      });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [visible, getAnchor]);

  const handleClose = () => {
    setVisible(false);
    try { localStorage.setItem(storageKey, 'true'); } catch {}
  };

  if (!visible || !pos) return null;

  return (
    <div className="notice-card" style={{ left: pos.left, top: pos.top }} role="region" aria-label="Notification">
      <button className="notice-close" onClick={handleClose} aria-label="Close notification">✕</button>
      <h3 className="notice-title">{title}</h3>
      <p className="notice-text">{text}</p>
      <div className="notice-actions">
        <button className="btn-primary" onClick={handleClose}>Got it</button>
        <button className="btn-secondary">Settings</button>
      </div>
    </div>
  );
}

export default LocationNotice;