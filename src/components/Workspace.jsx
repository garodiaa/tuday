import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Plus,
  Users,
  UserRound,
} from "lucide-react";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";
import { InstallButton } from "./InstallButton";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navigation = [
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "students", label: "Students", icon: Users },
  { id: "profile", label: "Profile", icon: UserRound },
];

export function UserAvatar({ user, className }) {
  const [failedPhotos, setFailedPhotos] = useState([]);
  const photos = [user.photoURL, ...(user.providerData || []).map((provider) => provider.photoURL)];
  const photo = photos.find((url) => url && !failedPhotos.includes(url));
  return (
    <Avatar className={cn("size-9", className)}>
      <AvatarImage
        src={photo}
        referrerPolicy="no-referrer"
        className="object-cover"
        onLoadingStatusChange={(status) => {
          if (status === "error" && photo) {
            setFailedPhotos((previous) => previous.includes(photo) ? previous : [...previous, photo]);
          }
        }}
        alt={user.displayName || "Your profile"}
      />
      <AvatarFallback className="bg-muted font-semibold uppercase">
        {(user.displayName || user.email || "T").slice(0, 1)}
      </AvatarFallback>
    </Avatar>
  );
}

export function MonthNavigation({ label, onChange, className }) {
  return (
    <div
      className={cn(
        "flex items-center rounded-lg border bg-card p-1 shadow-xs",
        className,
      )}
    >
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Previous month"
        onClick={() => onChange(-1)}
      >
        <ChevronLeft />
      </Button>
      <span className="min-w-32 px-2 text-center font-sans text-sm font-medium tabular-nums">
        {label}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Next month"
        onClick={() => onChange(1)}
      >
        <ChevronRight />
      </Button>
    </div>
  );
}

export function Workspace({
  user,
  activeTab,
  onChangeTab,
  studentCount,
  syncStatus,
  children,
}) {
  const active = navigation.find((item) => item.id === activeTab);
  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3"
      >
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r bg-card lg:flex">
        <div className="px-7 py-8">
          <Brand />
        </div>
        <div className="px-7 pb-3 pt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Your workspace
        </div>
        <nav aria-label="Main navigation" className="space-y-1 px-4">
          {navigation.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant="ghost"
              onClick={() => onChangeTab(id)}
              aria-current={activeTab === id ? "page" : undefined}
              className={cn(
                "h-11 w-full justify-start gap-3 px-3 text-muted-foreground",
                activeTab === id &&
                  "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary",
              )}
            >
              <Icon className="size-[18px]" />
              {label}
              {id === "students" && (
                <span className="ml-auto rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {studentCount}
                </span>
              )}
            </Button>
          ))}
        </nav>
        <div className="mx-4 mt-auto mb-5 rounded-xl border bg-background p-4">
          <div className="mb-3 flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Check className="size-4" />
          </div>
          <p className="text-sm font-semibold">A little more organized.</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Every class, note, and teaching day in one place.
          </p>
        </div>
        <button
          onClick={() => onChangeTab("profile")}
          className="flex items-center gap-3 border-t p-5 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          <UserAvatar user={user} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">
              {user.displayName || "Your account"}
            </span>
            <span className="block text-xs text-muted-foreground">
              Personal workspace
            </span>
          </span>
          <ArrowUpRight className="size-4 text-muted-foreground" />
        </button>
      </aside>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 border-b bg-card/95 backdrop-blur pt-safe">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8 lg:h-16 lg:px-10">
            <div className="lg:hidden">
              <Brand />
            </div>
            <div className="hidden items-center gap-2 text-sm lg:flex">
              <span className="text-muted-foreground">Workspace</span>
              <span className="text-border">/</span>
              <span className="font-medium">{active.label}</span>
            </div>
            <div className="flex items-center gap-2">
              {syncStatus}
              <InstallButton iconOnly />
              <ThemeToggle />
              <span className="mx-1 hidden h-5 border-l lg:block" />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onChangeTab("profile")}
                aria-label="Open profile"
                className="hidden lg:inline-flex"
              >
                <UserAvatar user={user} className="size-8" />
              </Button>
            </div>
          </div>
        </header>
        <main
          id="main-content"
          className={cn(
            "workspace-content mx-auto px-3 py-4 pb-24 sm:px-6 lg:px-10 lg:py-7 lg:pb-12",
            activeTab === "calendar" ? "calendar-screen max-w-2xl" : "max-w-7xl",
          )}
        >
          <div key={activeTab} className="page-enter">
            {children}
          </div>
        </main>
      </div>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 pb-safe backdrop-blur lg:hidden"
      >
        <div className="grid h-[68px] grid-cols-4">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onChangeTab(id)}
              aria-current={activeTab === id ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1.5 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                activeTab === id ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="size-5" />
              <span>{label}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute bottom-1 h-0.5 w-8 rounded-full bg-primary transition-[opacity,transform] duration-200",
                  activeTab === id
                    ? "scale-x-100 opacity-100"
                    : "scale-x-50 opacity-0",
                )}
              />
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
      <div className="min-w-0">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {eyebrow}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </div>
  );
}

export function EmptyStudents({ onAdd }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
      <div className="mb-5 rounded-2xl bg-muted p-4">
        <Users className="size-7 text-muted-foreground" />
      </div>
      <h2 className="text-lg font-semibold">
        Your next teaching day starts here
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Add your first student to start tracking classes, payments, and the
        little things you want to remember.
      </p>
      <Button onClick={onAdd} className="mt-6">
        <Plus />
        Add a student
      </Button>
    </div>
  );
}
