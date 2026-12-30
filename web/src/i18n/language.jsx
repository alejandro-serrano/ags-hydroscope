import { createContext, useContext } from "react";
import es from "./es.json";
import en from "./en.json";

const DICTIONARIES = { es, en };
const LOCALES = { es: "es-MX", en: "en-US" };

export const LANGUAGES = Object.keys(DICTIONARIES);
export const DEFAULT_LANGUAGE = "es";

const LanguageContext = createContext(DEFAULT_LANGUAGE);

/** Makes the active language available to every component inside it. */
export function LanguageProvider({ lang, children }) {
  return <LanguageContext value={lang}>{children}</LanguageContext>;
}

/**
 * Returns t(key, values): the text of the active language, with {placeholders} filled in.
 * Example: t("map.pending", { year: 2024 }). A key that does not exist is shown as it is.
 */
export function useT() {
  const dictionary = DICTIONARIES[useLanguage()];
  return (key, values = {}) => {
    let text = dictionary[key] ?? key;
    for (const [name, value] of Object.entries(values)) {
      text = text.replace(`{${name}}`, value);
    }
    return text;
  };
}

/** Returns the active language: "es" or "en". */
export function useLanguage() {
  return useContext(LanguageContext);
}

/** Returns a function that writes hectares in the active language: "1,266.31 ha". */
export function useHectares() {
  const t = useT();
  const format = new Intl.NumberFormat(LOCALES[useLanguage()], { maximumFractionDigits: 2 });
  return (value) => (value === null ? t("value.missing") : `${format.format(value)} ha`);
}

/** Returns a function that writes an ISO date (2026-12-24) in the active language. */
export function useDateFormat() {
  const format = new Intl.DateTimeFormat(LOCALES[useLanguage()], { dateStyle: "long", timeZone: "UTC" });
  return (isoDate) => format.format(new Date(isoDate));
}
