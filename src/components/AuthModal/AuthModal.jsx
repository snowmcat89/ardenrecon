
import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  X,
  Eye,
  EyeOff,
  ShieldCheck,
  LockKeyhole,
  Smile
} from "lucide-react";

import "./AuthModal.css";
import cato from "../../../public/cato.png";
import cato2 from "../../../public/cato2.svg";

import { registerUser, loginUser } from "../../utils/auth.js";
import { useLanguage } from "../../i18n/LanguageContext.jsx";

export default function AuthModal({
  isOpen,
  mode,
  onClose,
  onAuthenticated
}) {
  const { t } = useLanguage();
  const [currentMode, setCurrentMode] = useState(mode || "login");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  useEffect(() => {
    setCurrentMode(mode || "login");
    setMessage("");
  }, [mode, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const isRegister = currentMode === "register";

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setMessage("");
  };

  const switchMode = (nextMode) => {
    setCurrentMode(nextMode);
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (isRegister && form.password !== form.confirmPassword) {
      setMessage(t("Passwords do not match."));
      return;
    }

    setLoading(true);

    try {
      let session;

      if (isRegister) {
        session = await registerUser({
          name: form.name,
          email: form.email,
          password: form.password,
          remember: true
        });
      } else {
        session = await loginUser({
          email: form.email,
          password: form.password,
          remember
        });
      }

      onAuthenticated?.(session);
      onClose();
    } catch (error) {
      setMessage(
        t(error.message || "Something went wrong. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-overlay"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      {loading ? (
        <div className="auth-loading-window">
          <div className="auth-spinner"></div>
        </div>
      ) : (
        <div className="auth-window">

          {/* LEFT PANEL */}
          <section
            className={`auth-qr-panel ${
              isRegister ? "register-panel" : ""
            }`}
          >
            {isRegister ? (
              <>
                <div className="register-info">
                  <div className="register-logo">
                    <img src={cato2} alt="ArdenRecon" />
                    <span>ID</span>
                  </div>

                  <div className="register-features">
                    <div className="register-feature">
                      <LockKeyhole size={29} />
                      <p>
                        {t("Secure access to your intelligence workspace")}
                      </p>
                    </div>

                    <div className="register-feature">
                      <ShieldCheck size={29} />
                      <p>
                        {t("Your data and investigations stay protected")}
                      </p>
                    </div>

                    <div className="register-feature">
                      <Smile size={29} />
                      <p>
                        {t("Get started quickly with a simple registration")}
                      </p>
                    </div>
                  </div>
                </div>

                <a href="#about" className="register-learn-more">
                  {t("Learn more about ArdenRecon")}
                </a>
              </>
            ) : (
              <>
                <div className="auth-qr-content">
                  <div className="auth-qr-code">
                    <QRCodeSVG
                      value="https://ardenrecon.example/quick-login"
                      size={132}
                      level="H"
                      includeMargin={false}
                    />
                  </div>

                  <h2>{t("Quick access with QR code")}</h2>

                  <p>
                    {t("Scan this code with your device to access your ArdenRecon account.")}
                  </p>

                  <span className="auth-qr-note">
                    {t("QR authentication will be enabled soon.")}
                  </span>
                </div>

                <div className="auth-security-icon">
                  <ShieldCheck size={23} />
                </div>
              </>
            )}
          </section>

          {/* RIGHT PANEL */}
          <section className="auth-form-panel">
            <button
              className="auth-close"
              onClick={onClose}
              aria-label={t("Close authentication")}
              type="button"
            >
              <X size={19} />
            </button>

            <div className="auth-form-content">
              <div className="auth-logo">
                <img src={cato} alt="ArdenRecon" />
                <span>ArdenRecon</span>
              </div>

              <h1>
                {isRegister
                  ? t("Create your «ArdenRecon» account")
                  : t("Sign in to «ArdenRecon»")}
              </h1>

              <form onSubmit={handleSubmit}>
                {isRegister && (
                  <input
                    type="text"
                    name="name"
                    placeholder={t("Full name")}
                    value={form.name}
                    onChange={updateField}
                    autoComplete="name"
                    required
                  />
                )}

                <input
                  type="email"
                  name="email"
                  placeholder={t("Email address")}
                  value={form.email}
                  onChange={updateField}
                  autoComplete="email"
                  required
                />

                <div className="auth-password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder={t("Password")}
                    value={form.password}
                    onChange={updateField}
                    autoComplete={
                      isRegister ? "new-password" : "current-password"
                    }
                    required
                    minLength={8}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={t("Toggle password visibility")}
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>

                {isRegister && (
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder={t("Confirm password")}
                    value={form.confirmPassword}
                    onChange={updateField}
                    autoComplete="new-password"
                    required
                    minLength={8}
                  />
                )}

                {!isRegister && (
                  <label className="auth-remember">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(event) =>
                        setRemember(event.target.checked)
                      }
                    />
                    <span>{t("Remember me")}</span>
                  </label>
                )}

                {message && (
                  <p className="auth-message" role="alert">
                    {message}
                  </p>
                )}

                <button className="auth-submit" type="submit">
                  {isRegister ? t("Create account") : t("Sign in")}
                </button>
              </form>

              <div className="auth-divider">
                <span></span>
                <p>
                  {isRegister
                    ? t("Already have an account?")
                    : t("New to ArdenRecon?")}
                </p>
                <span></span>
              </div>

              <button
                className="auth-switch"
                type="button"
                onClick={() =>
                  switchMode(isRegister ? "login" : "register")
                }
              >
                {isRegister ? t("Sign in") : t("Create an account")}
              </button>

              {!isRegister && (
                <button
                  className="auth-forgot"
                  type="button"
                  onClick={() =>
                    setMessage(
                      t("Password recovery will be available soon.")
                    )
                  }
                >
                  {t("Forgot password?")}
                </button>
              )}

              <p className="auth-terms">
                {t("By continuing, you agree to the ArdenRecon Terms of Service and Privacy Policy.")}
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
