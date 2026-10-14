import { Check, Cloud, CloudUpload, LoaderCircle, CloudOff, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function SyncStatus({ online, busy, dirty, error, saved, iconOnly = false }) {
  const label = !online ? (busy ? "Offline · waiting to sync" : "Offline · reconnect to save")
    : busy ? "Saving…" : error ? "Not saved · try again" : dirty ? "Unsaved changes" : saved ? "Changes saved" : "Online";
  const Icon = !online ? CloudOff : busy ? LoaderCircle : error ? AlertCircle : dirty ? CloudUpload : saved ? Check : Cloud;
  return (
    <div title={label} aria-live="polite" aria-atomic="true" tabIndex={iconOnly ? 0 : undefined} className={cn("flex items-center gap-2 font-sans text-xs text-muted-foreground", iconOnly && "size-9 shrink-0 justify-center rounded-md focus-visible:outline-2 focus-visible:outline-ring", (!online || error) && "text-destructive", online && !error && (busy || dirty) && "text-primary")}>
      <Icon aria-hidden="true" className={cn("shrink-0", iconOnly ? "size-4" : "size-3.5", busy && online && "animate-spin")} />
      <span className={iconOnly ? "sr-only" : undefined}>{label}</span>
    </div>
  );
}
