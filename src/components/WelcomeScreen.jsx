import {
  ArrowRight,
  CalendarDays,
  Check,
  NotebookPen,
  Wallet,
  LoaderCircle,
} from "lucide-react";
import { IoLogoGoogle } from "react-icons/io5";
import { Brand } from "./Brand";
import { AnimatedLogo } from "./AnimatedLogo";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InstallHelp } from "./InstallHelp";
import { InstallButton } from "./InstallButton";
import { InAppBrowserNotice } from "./InAppBrowserNotice";
import { isInAppBrowser, isStandalone } from "@/lib/install";
import { LandingContent, LandingFaq } from "./LandingContent";

export function WelcomeScreen({ onLogin, busy, error }) {
  return (
    <div className="min-h-dvh bg-background pt-safe pb-safe">
      <header className="welcome-header mx-auto flex max-w-6xl items-center justify-between px-6 py-7 sm:px-10">
        <Brand />
        <nav aria-label="Homepage navigation" className="hidden items-center gap-6 font-sans text-sm text-muted-foreground sm:flex">
          <a href="#features" className="hover:text-primary">Features</a>
          <a href="#how-it-works" className="hover:text-primary">How it works</a>
          <a href="#faq" className="hover:text-primary">FAQ</a>
        </nav>
        <ThemeToggle />
      </header>
      <main className="mx-auto grid max-w-6xl items-center gap-x-12 gap-y-8 px-6 py-12 sm:px-10 lg:min-h-[75vh] lg:grid-cols-2 lg:gap-x-20 lg:py-20">
        <div className="welcome-copy">
          <AnimatedLogo className="mb-8 size-20" loading={busy} />
          <h1 className="max-w-lg text-5xl font-semibold leading-[1.08] tracking-[-0.055em] sm:text-6xl">
            Make every
            <br />
            teaching day
            <br />
            <span className="text-primary">count.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">
            A teaching calendar for private tutors. Track your students, classes, tuition payments, and notes.
            <br className="hidden sm:block" /> One calm place to keep it all
            together.
          </p>
          <div className="mt-5 max-w-md space-y-2 text-sm leading-6 text-muted-foreground">
            <p>See every student’s teaching days in a simple monthly calendar.</p>
            <p>Mark classes taught, record payments received, and keep lesson notes.</p>
            <p>Spend less time keeping records and more time helping students learn.</p>
          </div>
          {isInAppBrowser() && (
            <div className="mt-6">
              <InAppBrowserNotice>Google doesn’t allow sign-in from the browser inside this app.</InAppBrowserNotice>
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            className="group h-12 px-6"
            onClick={onLogin}
            disabled={busy}
          >
            {busy ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <IoLogoGoogle />
            )}
            {busy ? "Connecting…" : "Continue with Google"}
            {!busy && (
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            )}
          </Button>
          <InstallButton size="lg" className="h-12 px-6" />
          </div>
          {error && (
            <div className="mt-3 max-w-md space-y-2">
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
            {isStandalone() && (
              <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex rounded-md border px-3 py-2 text-sm underline underline-offset-4">Open Tuday in browser</a>
            )}
            </div>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Your personal workspace, wherever you teach.
          </p>
        </div>
        <div className="welcome-preview relative">
          <div className="absolute -right-3 -top-3 h-28 w-28 rounded-3xl bg-primary/10" />
          <Card className="relative gap-0 overflow-hidden border-primary/15 py-0 shadow-xl shadow-black/5">
            <div className="flex items-center justify-between gap-3 border-b bg-primary/5 px-6 py-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CalendarDays className="size-4 shrink-0 text-primary" />Your month at a glance
              </div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Example
              </span>
            </div>
            <CardContent className="p-6 sm:p-8">
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Jojo’s teaching calendar
                  </p>
                  <h2 className="mt-1 font-sans text-2xl font-semibold tracking-tight">
                    February <span className="text-base font-normal text-muted-foreground">2026</span>
                  </h2>
                </div>
                <div className="shrink-0 border-l pl-4 text-right">
                  <p className="font-sans text-3xl font-bold leading-none text-primary">6</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">Classes taught</p>
                </div>
              </div>
              <div aria-hidden="true" className="grid grid-cols-7 gap-2">
                {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
                  <span
                    key={i}
                    className="py-2 text-center text-[10px] text-muted-foreground"
                  >
                    {day}
                  </span>
                ))}
                {Array.from({ length: 28 }, (_, i) => (
                  <div
                    key={i}
                    className={`relative flex aspect-square items-center justify-center rounded-xl font-sans text-xs font-medium ${[2, 5, 9, 12, 16, 19].includes(i) ? "bg-primary text-white shadow-sm shadow-primary/20" : "bg-muted/70 text-muted-foreground"}`}
                  >
                    {i + 1}
                    {[9, 19].includes(i) && <span className="absolute bottom-1 size-1 rounded-full bg-white" />}
                  </div>
                ))}
              </div>
              <div className="mt-6 space-y-3 border-t pt-5">
                {[
                  [Check, "Classes recorded", "See which days you taught."],
                  [Wallet, "Payments noted", "Remember when tuition was paid."],
                  [
                    NotebookPen,
                    "Lesson notes saved",
                    "Pick up where you left off.",
                  ],
                ].map(([Icon, title, subtitle]) => (
                  <div key={title} className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Icon className="size-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium">{title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <LandingContent />
        </div>
        <div className="self-start">
          <LandingFaq />
        </div>
        <div className="self-start lg:col-start-2">
          <InstallHelp prominent />
        </div>
      </main>
      <footer className="mx-auto max-w-6xl px-6 py-8 text-xs text-muted-foreground sm:px-10">
        Built around the everyday life of a tutor.
      </footer>
    </div>
  );
}
