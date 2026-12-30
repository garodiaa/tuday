import { Link } from "react-router-dom";
import { IoLogoGithub } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { saveLanguage } from "@/lib/language";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

/** Header and footer shared by the public pages. */
export function SiteHeader({ text, otherPath, children }) {
  const { otherLanguage } = text;
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 pt-safe backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-10">
        <Link to={text.homePath} onClick={() => window.scrollTo(0, 0)} className="rounded-md focus-visible:outline-2 focus-visible:outline-ring"><Brand /></Link>
        {children}
        <div className="flex items-center gap-1">
          <Button asChild variant="ghost" className="font-sans">
            <Link to={otherPath} lang={otherLanguage.code} hrefLang={otherLanguage.code} onClick={() => saveLanguage(otherLanguage.code)}>
              {otherLanguage.label}
            </Link>
          </Button>
          <ThemeToggle labels={text.theme} />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ text }) {
  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10">
      <p>{text.footer}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link to={text.privacy.path} className="rounded-sm py-1 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">{text.privacy.link}</Link>
        <p className="flex items-center gap-2">
          {text.developer}
          <a href="https://github.com/garodiaa" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-sm py-1 font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
            <IoLogoGithub aria-hidden="true" className="size-5" />
            @garodiaa
          </a>
        </p>
      </div>
    </footer>
  );
}
