import { ArrowUpRight, LogOut, ShieldCheck, Users, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "./Workspace";
import { ThemeToggle } from "./ThemeToggle";
import { appVersion } from "../../package.json";
import { InstallHelp } from "./InstallHelp";
import { SyncStatus } from "./SyncStatus";

const feedbackUrl = import.meta.env.VITE_FEEDBACK_URL?.trim();

export function ProfilePanel({ user, onLogout, busy, online, syncBusy, dirty, saveError, saved, studentCount = 0 }) {
  return (
    <div className="max-w-2xl space-y-5">
      <div className="mb-6">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Your personal space
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Profile & preferences
        </h1>
      </div>

      <Card className="overflow-hidden py-0 shadow-none">
        <CardContent className="p-5">
          <div className="flex items-center gap-3">
            <UserAvatar user={user} className="size-14 ring-4 ring-primary/10" />
            <div className="min-w-0">
              <h2 className="truncate font-sans text-lg font-semibold">
                {user.displayName || "Tuday user"}
              </h2>
              <p className="break-all text-sm text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              Google account
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="font-sans"
              onClick={onLogout}
              disabled={busy}
            >
              <LogOut />
              Sign out
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="gap-0 py-0 shadow-none">
        <CardContent className="space-y-4 p-5">
          <h2 className="font-sans text-sm font-semibold">Your workspace</h2>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs text-muted-foreground"><Users className="size-4" />{studentCount} active {studentCount === 1 ? "student" : "students"}</span>
            <SyncStatus online={online} busy={syncBusy} dirty={dirty} error={saveError} saved={saved} />
          </div>
        </CardContent>
      </Card>

      <Card className="py-0 shadow-none">
        <CardContent className="flex items-center justify-between p-5">
          <h2 className="flex items-center gap-2 font-sans text-sm font-medium"><Palette className="size-4 text-muted-foreground" />Light & dark mode</h2>
          <ThemeToggle />
        </CardContent>
      </Card>

      <InstallHelp />

      <section
        aria-labelledby="profile-privacy"
        className="rounded-xl border border-border/60 p-5"
      >
        <h2
          id="profile-privacy"
          className="mb-2 flex items-center gap-2 font-sans text-sm font-medium"
        >
          <ShieldCheck className="size-4 text-muted-foreground" />
          Privacy
        </h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Google handles secure sign-in, and your records are saved under your
          account in Google’s Firebase database. This device remembers your
          sign-in and theme, and keeps a copy of your records for viewing
          offline until you sign out.
        </p>
        {/* A new tab, so unsaved drafts here aren't lost. */}
        <a href="/privacy" target="_blank" rel="noopener" className="mt-3 inline-block rounded-sm text-xs font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">
          Read the full privacy page
        </a>
      </section>

      <section aria-labelledby="profile-about" className="rounded-xl border border-border/60 bg-card p-5">
        <h2 id="profile-about" className="mb-3 font-sans text-sm font-medium">
          About Tuday
        </h2>
        <dl className="space-y-3 text-xs">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Version</dt>
            <dd className="font-sans tabular-nums">{appVersion}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Developed by</dt>
            <dd>
              <a
                href="https://github.com/garodiaa"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                @garodiaa
              </a>
            </dd>
          </div>
        </dl>
        {feedbackUrl ? (
          <a
          href={feedbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-1 rounded-sm text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          Feedback
          <ArrowUpRight className="size-3" />
          </a>
        ) : (
          <div className="mt-5">
            <button
              type="button"
              disabled
              className="font-sans text-xs text-muted-foreground disabled:cursor-not-allowed"
            >
              Feedback
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
