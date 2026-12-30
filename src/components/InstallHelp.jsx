import { useInstall } from "@/hooks/useInstall";
import { useText } from "@/lib/language";
import { InstallButton } from "./InstallButton";
import { AndroidSteps, IosSteps } from "./InstallSteps";

export function InstallHelp({ prominent = false }) {
  const state = useInstall();
  const { install } = useText();
  if (state === "standalone") return null;

  const instructions = (
    <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">
      <div>
        <h3 className="mb-2 font-sans text-sm font-semibold text-foreground">{install.ios}</h3>
        <IosSteps />
      </div>
      <div>
        <h3 className="mb-2 font-sans text-sm font-semibold text-foreground">{install.android}</h3>
        <AndroidSteps />
      </div>
      <p className="border-t pt-3">{install.computer}</p>
    </div>
  );

  if (prominent) {
    return (
      <section aria-label={install.region} className="rounded-3xl border bg-card p-6 sm:p-7">
        <h2 className="font-sans text-xl font-semibold">{install.action}</h2>
        <p className="mt-1.5 text-base text-muted-foreground">{install.text}</p>
        <div className="my-5"><InstallButton className="h-11 font-sans" /></div>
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
