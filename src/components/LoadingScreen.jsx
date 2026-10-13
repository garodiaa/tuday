import { AnimatedLogo } from "./AnimatedLogo";

export function LoadingScreen({ label = "Opening your workspace…" }) {
  return (
    <div
      role="status"
      className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background p-6"
    >
      <AnimatedLogo loading className="size-24" />
      <div className="launch-copy text-center">
        <p className="font-brand text-3xl font-semibold">
          tuday<span className="text-primary">.</span>
        </p>
        <p className="mt-3 text-xs text-muted-foreground">{label}</p>
      </div>
      <div aria-hidden="true" className="loading-dots flex gap-1.5">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
