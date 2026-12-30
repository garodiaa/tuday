import { createContext, useContext } from "react";
import { content } from "./landingContent";

const KEY = "tuday-language";

/** English unless a homepage provides another language; the workspace is English. */
export const LanguageContext = createContext("en");
export const useText = () => content[useContext(LanguageContext)];

export const languageFromPath = (pathname) => (/^\/bn(\/|$)/.test(pathname) ? "bn" : "en");

export function getSavedLanguage() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
export function saveLanguage(language) {
  try { localStorage.setItem(KEY, language); } catch { /* Storage may be disabled. */ }
}
