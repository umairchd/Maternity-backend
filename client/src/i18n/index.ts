import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";

export const SUPPORTED_LANGS = ["en"] as const;
export type Lang = (typeof SUPPORTED_LANGS)[number];

const RTL_LANGS = new Set<string>(["ar", "he", "fa", "ur"]);

export function applyDocumentLang(lng: string) {
  const root = document.documentElement;
  root.setAttribute("lang", lng);
  root.setAttribute("dir", RTL_LANGS.has(lng) ? "rtl" : "ltr");
}

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: "en",
  fallbackLng: "en",
  supportedLngs: SUPPORTED_LANGS,
  interpolation: { escapeValue: false },
  returnObjects: false,
});

if (typeof window !== "undefined") {
  applyDocumentLang(i18n.language);
  i18n.on("languageChanged", applyDocumentLang);
}

export default i18n;
