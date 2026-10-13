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

export function WelcomeScreen({ onLogin, busy, error }) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="welcome-header mx-auto flex max-w-6xl items-center justify-between px-6 py-7 sm:px-10">
        <Brand />
        <ThemeToggle />
      </header>
      <main className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-12 sm:px-10 lg:min-h-[75vh] lg:grid-cols-2 lg:gap-20 lg:py-20">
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
            Your students, classes, payments, and notes.
            <br className="hidden sm:block" /> One calm place to keep it all
            together.
          </p>
          <Button
            size="lg"
            className="group mt-8 h-12 px-6"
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
          {error && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Your personal workspace, wherever you teach.
          </p>
        </div>
        <div className="welcome-preview relative">
          <div className="absolute -right-3 -top-3 h-28 w-28 rounded-3xl bg-primary/10" />
          <Card className="relative gap-0 overflow-hidden py-0 shadow-lg shadow-black/5">
            <div className="flex items-center justify-between border-b px-6 py-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CalendarDays className="size-4 text-primary" />A teaching day,
                at a glance
              </div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Preview
              </span>
            </div>
            <CardContent className="p-6 sm:p-8">
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Small steps. Steady progress.
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                    Room for every day.
                  </h2>
                </div>
                <span className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Check className="size-5" />
                </span>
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
                    className={`flex aspect-square items-center justify-center rounded-lg text-xs font-medium ${[2, 5, 9, 12, 16, 19].includes(i) ? "bg-primary text-white" : "bg-muted/70 text-muted-foreground"}`}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
              <div className="mt-6 space-y-3 border-t pt-5">
                {[
                  [Check, "Classes recorded", "Keep the progress"],
                  [Wallet, "Payments noted", "Remember the details"],
                  [
                    NotebookPen,
                    "Next class planned",
                    "Pick up where you left off",
                  ],
                ].map(([Icon, title, subtitle]) => (
                  <div key={title} className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-muted">
                      <Icon className="size-4 text-primary" />
                    </div>
                    <span className="text-xs font-medium">{title}</span>
                    <span className="ml-auto hidden text-xs text-muted-foreground sm:block">
                      {subtitle}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <footer className="mx-auto max-w-6xl px-6 py-8 text-xs text-muted-foreground sm:px-10">
        Built around the everyday life of a tutor.
      </footer>
    </div>
  );
}
