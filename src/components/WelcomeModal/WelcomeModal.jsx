
import React from "react";
import "./WelcomeModal.css";

export default function WelcomeModal({ onClose }) {
  return (
    <div className="welcome-overlay">
      <div
        className="welcome-window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
      >
        <button
          className="welcome-close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <div className="welcome-heading">
          <span className="welcome-brand">@ ArdenRecon</span>

          <h2 id="welcome-title">
            Welcome to your workspace
          </h2>

          <p>
            Everything you need to explore, investigate,
            and analyze your digital footprint in one place.
          </p>
        </div>

        <div className="welcome-divider" />

        <div className="welcome-footer">
          <span>Ready to get started?</span>

          <button
            className="welcome-primary"
            onClick={onClose}
          >
            Get started <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
