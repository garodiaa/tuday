import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPlatform } from "@/lib/install";

export function InAppBrowserNotice({ children }) {
  const [copied, setCopied] = useState(false);
  const url = window.location.origin;
  const browser = getPlatform() === "ios" ? "Safari" : "Chrome";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // The address stays visible and selectable when copying is unavailable.
    }
  };
  return (
    <div role="note" className="max-w-md space-y-3 rounded-lg border border-primary/25 bg-primary/5 p-4 text-sm leading-6">
      <p><strong>Open Tuday in {browser}.</strong> {children}</p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="select-all break-all font-sans text-xs text-muted-foreground">{url}</span>
        <Button type="button" variant="outline" size="sm" onClick={copy}>
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy link"}
        </Button>
      </div>
    </div>
  );
}
