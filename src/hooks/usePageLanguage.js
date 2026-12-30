import { useLayoutEffect } from "react";
import { content } from "@/lib/landingContent";

/** Sets the page's language and title. On <html>, so dialogs are covered too. */
export function usePageLanguage(language, title) {
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = title;
    return () => {
      document.documentElement.lang = "en";
      document.title = content.en.meta.title;
    };
  }, [language, title]);
}
