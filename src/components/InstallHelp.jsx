import { Smartphone } from "lucide-react";

export function InstallHelp({ prominent = false }) {
  const instructions = (
    <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">
      <div>
        <h3 className="mb-2 font-sans text-sm font-semibold text-foreground">iPhone or iPad</h3>
        <ol className="list-decimal space-y-2 pl-5 marker:font-semibold marker:text-primary">
          <li>Open Tuday in <strong>Safari</strong>.</li>
          <li>Tap <strong>Share</strong> (the square with an arrow pointing up).</li>
          <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
          <li>Turn on <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.</li>
        </ol>
      </div>
      <div>
        <h3 className="mb-2 font-sans text-sm font-semibold text-foreground">Android</h3>
        <ol className="list-decimal space-y-2 pl-5 marker:font-semibold marker:text-primary">
          <li>Open Tuday in <strong>Chrome</strong>.</li>
          <li>Tap the <strong>three-dot menu</strong> in the top-right corner.</li>
          <li>Choose <strong>Add to Home screen</strong> or <strong>Install app</strong>, then confirm.</li>
        </ol>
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
        {instructions}
      </section>
    );
  }

  return (
    <details className="rounded-xl border border-border/60 p-4 text-sm">
      <summary className="cursor-pointer font-sans font-medium">
        <Smartphone aria-hidden="true" className="mr-2 inline size-4 text-muted-foreground" />
        Add to Home Screen
      </summary>
      {instructions}
    </details>
  );
}
