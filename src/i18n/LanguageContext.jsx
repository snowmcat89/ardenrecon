import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { russianTranslations } from "./translations.js";

const LANGUAGE_STORAGE_KEY = "ardenrecon-language";
const LanguageContext = createContext({
  language: "en",
  setLanguage: () => {},
  t: (text) => text
});

function getSavedLanguage() {
  return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) === "ru" ? "ru" : "en";
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getSavedLanguage);

  const setLanguage = useCallback((nextLanguage) => {
    if (nextLanguage !== "en" && nextLanguage !== "ru") return;
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    setLanguageState(nextLanguage);
  }, []);

  const t = useCallback((text) => {
    if (language === "en" || typeof text !== "string") return text;
    return russianTranslations[text] || text;
  }, [language]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
