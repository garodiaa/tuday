import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { IoLogoGoogle } from "react-icons/io5";
import { Navigate, useLocation } from "react-router-dom";
import { SiteFooter, SiteHeader } from "./SiteLayout";
import { Button } from "@/components/ui/button";
import { InstallHelp } from "./InstallHelp";
import { InstallButton } from "./InstallButton";
import { InAppBrowserNotice } from "./InAppBrowserNotice";
import { DemoCalendar } from "./DemoCalendar";
import { LandingFaq, LandingMarks, LandingOverview, LandingSteps } from "./LandingContent";
import { isInAppBrowser, isStandalone } from "@/lib/install";
import { content } from "@/lib/landingContent";
import { getSavedLanguage, LanguageContext, languageFromPath } from "@/lib/language";
import { usePageLanguage } from "@/hooks/usePageLanguage";

export function WelcomeScreen(props) {
  const language = languageFromPath(useLocation().pathname);

  usePageLanguage(language, content[language].meta.title);

  // Reopening Tuday (or its icon) starts at "/", so go back to the chosen language.
  if (language === "en" && getSavedLanguage() === "bn") return <Navigate to="/bn" replace />;

  return (
    <LanguageContext.Provider value={language}>
      <Homepage text={content[language]} {...props} />
    </LanguageContext.Provider>
  );
}

function Homepage({ text, onLogin, busy, error }) {
  // Show a sign-in problem next to the button that was used.
  const [usedClosing, setUsedClosing] = useState(false);
  const login = (closing) => {
    setUsedClosing(closing);
    onLogin();
  };
  const message = error && (text.errors[error.code] || error.message);
  const { otherLanguage } = text;

  return (
    <div className="min-h-dvh overflow-x-clip bg-background pb-safe">
      <SiteHeader text={text} otherPath={otherLanguage.path}>
          <nav aria-label={text.nav.label} className="hidden items-center gap-8 font-sans text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">{text.nav.features}</a>
            <a href="#how-it-works" className="hover:text-foreground">{text.nav.how}</a>
            <a href="#faq" className="hover:text-foreground">{text.nav.faq}</a>
          </nav>
      </SiteHeader>

      <main>
        <div className="mx-auto max-w-6xl space-y-24 px-5 pb-24 pt-10 sm:px-10 sm:pt-16 lg:space-y-36 lg:pb-36">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
            <div className="welcome-copy">
              <h1 className="home-title">{text.hero.title}</h1>
              <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">{text.hero.text}</p>
              {isInAppBrowser() && (
                <div className="mt-6">
                  <InAppBrowserNotice>{text.inApp.login}</InAppBrowserNotice>
                </div>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" className="h-12 px-6 font-sans text-base font-semibold" onClick={() => login(false)} disabled={busy}>
                  {busy ? <LoaderCircle className="animate-spin" /> : <IoLogoGoogle />}
                  {busy ? text.hero.busy : text.hero.login}
                </Button>
                <InstallButton size="lg" className="h-12 px-5 font-sans text-base" />
              </div>
              {message && !usedClosing && <LoginError message={message} text={text} />}
              <p className="mt-5 max-w-md text-sm leading-6 text-muted-foreground">{text.hero.note}</p>
            </div>
            <DemoCalendar />
          </div>

          <LandingMarks />
          <LandingOverview />
          <LandingSteps />

          <div className="grid items-start gap-16 lg:grid-cols-[1.4fr_1fr]">
            <LandingFaq />
            <InstallHelp prominent />
          </div>
        </div>

        <section className="bg-primary text-[#202020]">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-16 sm:px-10 md:flex-row md:items-center md:justify-between lg:py-24">
            <div>
              <h2 className="home-title max-w-xl">{text.closing.title}</h2>
              {message && usedClosing && <LoginError message={message} text={text} onOrange />}
            </div>
            <Button size="lg" className="h-12 shrink-0 bg-[#202020] px-6 font-sans text-base font-semibold text-white hover:bg-black" onClick={() => login(true)} disabled={busy}>
              {busy ? <LoaderCircle className="animate-spin" /> : <IoLogoGoogle />}
              {text.closing.action}
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter text={text} />
    </div>
  );
}

function LoginError({ message, text, onOrange = false }) {
  return (
    <div className="mt-4 max-w-md space-y-3">
      <p role="alert" className={onOrange ? "text-base font-medium" : "text-base text-destructive"}>{message}</p>
      {isStandalone() && (
        <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex rounded-md border border-current px-3 py-2 text-sm underline underline-offset-4">{text.hero.openInBrowser}</a>
      )}
    </div>
  );
}
