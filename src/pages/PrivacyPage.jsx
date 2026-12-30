import { useLayoutEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { usePageLanguage } from "@/hooks/usePageLanguage";
import { content } from "@/lib/landingContent";
import { languageFromPath } from "@/lib/language";

export default function PrivacyPage() {
  const language = languageFromPath(useLocation().pathname);
  const text = content[language];
  const { privacy } = text;
  usePageLanguage(language, privacy.meta.title);
  // Opened from the footer, so the page would otherwise start scrolled down.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-background pb-safe">
      <SiteHeader text={text} otherPath={content[text.otherLanguage.code].privacy.path} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-10 sm:px-10 sm:pt-16">
        <h1 className="home-title max-w-3xl">{privacy.title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">{privacy.intro}</p>
        <div className="mt-14 divide-y border-y">
          {privacy.sections.map(({ title, items, contact }) => (
            <section key={title} className="grid gap-x-12 gap-y-3 py-8 md:grid-cols-[16rem_1fr]">
              <h2 className="font-sans text-xl font-semibold">{title}</h2>
              <div className="max-w-2xl space-y-3 text-base leading-7">
                {items.map((item) => <p key={item}>{item}</p>)}
                {contact && (
                  <a href="https://github.com/garodiaa" target="_blank" rel="noopener noreferrer" className="inline-block rounded-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">{contact}</a>
                )}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
          <p className="text-muted-foreground">{privacy.updated}</p>
          <Link to={text.homePath} className="rounded-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">{privacy.home}</Link>
        </div>
      </main>
      <SiteFooter text={text} />
    </div>
  );
}
