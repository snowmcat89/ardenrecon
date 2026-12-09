import { Monitor, Moon, ShieldCheck, Sun, UserRound } from "lucide-react";
import "./Settings.css";
import { useLanguage } from "../../../i18n/LanguageContext.jsx";

const themeChoices = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor }
];

export default function Settings({ currentUser, theme, onThemeChange }) {
  const { t } = useLanguage();

  return (
    <div className="settings-page">
      <header className="settings-heading">
        <span>{t("ACCOUNT")}</span>
        <h1>{t("Settings")}</h1>
        <p>{t("Manage your profile and appearance preferences.")}</p>
      </header>

      <div className="settings-sections">
        <section className="settings-card" id="personal-data">
          <div className="settings-card-heading">
            <UserRound size={18} />
            <div>
              <h2>{t("Personal data")}</h2>
              <p>{t("Your account information")}</p>
            </div>
          </div>

          <dl className="settings-profile-data">
            <div>
              <dt>{t("Name")}</dt>
              <dd>{currentUser?.name || t("Not provided")}</dd>
            </div>
            <div>
              <dt>{t("Email address")}</dt>
              <dd>{currentUser?.email || t("Not provided")}</dd>
            </div>
          </dl>
        </section>

        <section className="settings-card" id="security">
          <div className="settings-card-heading">
            <ShieldCheck size={18} />
            <div>
              <h2>{t("Password and security")}</h2>
              <p>{t("Account access and security")}</p>
            </div>
          </div>
          <p className="settings-security-note">
            {t("Password changes and additional security controls are not available in this version of ArdenRecon.")}
          </p>
        </section>

        <section className="settings-card" id="appearance">
          <div className="settings-card-heading">
            <Monitor size={18} />
            <div>
              <h2>{t("Appearance")}</h2>
              <p>{t("Choose how ArdenRecon looks on this device.")}</p>
            </div>
          </div>

          <div className="settings-theme-options" role="radiogroup" aria-label={t("Theme")}>
            {themeChoices.map(({ value, label, icon: Icon }) => (
              <label
                className={`settings-theme-option ${theme === value ? "selected" : ""}`}
                key={value}
              >
                <input
                  type="radio"
                  name="settings-theme"
                  value={value}
                  checked={theme === value}
                  onChange={() => onThemeChange?.(value)}
                />
                <Icon size={17} />
                <span>{t(label)}</span>
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
