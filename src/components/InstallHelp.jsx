import { Smartphone } from "lucide-react";
import { useInstall } from "@/hooks/useInstall";
import { InstallButton } from "./InstallButton";
import { AndroidSteps, IosSteps } from "./InstallSteps";

export function InstallHelp({ prominent = false }) {
  const state = useInstall();
  if (state === "standalone") return null;

  const instructions = (
    <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">
      <div>
        <h3 className="mb-2 font-sans text-sm font-semibold text-foreground">iPhone or iPad</h3>
        <IosSteps />
      </div>
      <div>
        <h3 className="mb-2 font-sans text-sm font-semibold text-foreground">Android</h3>
        <AndroidSteps />
      </div>
      <p className="border-t pt-3 text-xs">On a computer, look for <strong>Install app</strong> in your browser menu. An internet connection is needed to sign in and sync.</p>
    </div>
  );

  if (prominent) {
    return (
      <section aria-label="Add Tuday to your Home Screen" className="rounded-2xl border border-primary/25 bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Smartphone aria-hidden="true" className="size-5" />
          </span>
          <h2 className="font-sans text-lg font-semibold">Add to Home Screen</h2>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">Keep Tuday one tap away, just like an app.</p>
        <div className="mt-4"><InstallButton variant="default" /></div>
        {instructions}
      </section>
    );
  }

  return (
    <section aria-label="Add Tuday to your Home Screen" className="space-y-4 rounded-xl border border-border/60 p-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans font-medium">Use Tuday like an app</h2>
        <InstallButton />
      </div>
      <details>
        <summary className="cursor-pointer font-sans text-xs text-muted-foreground">Step-by-step instructions</summary>
        {instructions}
      </details>
    </section>
  );
}
