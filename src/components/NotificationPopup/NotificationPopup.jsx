
import React, { useEffect, useState } from "react";
import { X, ExternalLink } from "lucide-react";

import smallcat from "../../assets/smallcat.webp";
import songQR from "../../assets/ardenrecon_song_qr.png";

import "./NotificationPopup.css";

export default function NotificationPopup() {
  const [visible, setVisible] = useState(() => {
    return !sessionStorage.getItem("ardenrecon-popup-dismissed") !== "true";
  });

  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!closing) return;

    const timer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("ardenrecon-popup-dismissed", "true");
    }, 300);

    return () => clearTimeout(timer);
  }, [closing]);

  const handleClose = () => {
    setClosing(true);
  };

  if (!visible) return null;

  return (
    <div className={`notification-popup ${closing ? "closing" : ""}`}>

      {/* smallcat mascot */}
      <img
        src={smallcat}
        alt="ArdenRecon mascot"
        className="notification-smallcat"
      />

      {/* Notification card */}
      <div className="notification-card">

        <button
          className="notification-close"
          onClick={handleClose}
          aria-label="Close notification"
        >
          <X size={17} />
        </button>

        <div className="notification-content">

          {/* QR code */}
          <a
            href="https://youtu.be/u02tycroA30?si=U392nqzyIWNtfc7O"
            target="_blank"
            rel="noopener noreferrer"
            className="notification-qr-link"
          >
            <img
              src={songQR}
              alt="Scan to open YouTube song"
              className="notification-qr"
            />
          </a>

          {/* Text */}
          <div className="notification-text">

            <span className="notification-eyebrow">
              A LITTLE SURPRISE
            </span>

            <h3>Take a break.</h3>

            <p>
              Even security researchers deserve
              a moment to enjoy some music.
            </p>

            <a
              href="https://youtu.be/u02tycroA30?si=U392nqzyIWNtfc7O"
              target="_blank"
              rel="noopener noreferrer"
              className="notification-action"
            >
              Listen now
              <ExternalLink size={13} />
            </a>

          </div>

        </div>

        <div className="notification-footer">
          <span>ARDENRECON</span>
          <span>•</span>
          <span>Enjoy the music</span>
        </div>

      </div>
    </div>
  );
}
