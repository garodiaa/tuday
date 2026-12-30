import { useState } from "react";
import { Check, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInstall } from "@/hooks/useInstall";
import { getPlatform, isInAppBrowser, promptInstall } from "@/lib/install";
import { AndroidSteps, IosSteps } from "./InstallSteps";
import { InAppBrowserNotice } from "./InAppBrowserNotice";

// Android and desktop Chrome/Edge can install in one tap. iPhone and iPad have no
// install API, so there the button opens the steps for the Share menu instead.
export function InstallButton({ iconOnly = false, ...props }) {
  const state = useInstall();
  const [open, setOpen] = useState(false);
  const platform = getPlatform();

  if (state === "standalone") return null;
  if (state === "added") {
    return iconOnly ? null : (
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Check aria-hidden="true" className="size-4 text-primary" />
        Added. Open Tuday from your {platform === "desktop" ? "apps" : "Home Screen"}.
      </p>
    );
  }

  const install = async () => {
    if (state !== "prompt" || !(await promptInstall())) setOpen(true);
  };

  return (
    <>
      <Button
        type="button"
        variant={iconOnly ? "ghost" : "outline"}
        size={iconOnly ? "icon" : "default"}
        onClick={install}
        aria-label={iconOnly ? "Add to Home Screen" : undefined}
        title={iconOnly ? "Add to Home Screen" : undefined}
        {...props}
      >
        <Smartphone />
        {!iconOnly && "Add to Home Screen"}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <DialogHeader className="px-6 sm:pl-0">
            <DialogTitle className="leading-snug">Add Tuday to your Home Screen</DialogTitle>
            <DialogDescription>
              {platform === "ios"
                ? "Apple only allows this from the Share menu. It takes a few seconds."
                : "Your browser needs you to do this from its menu."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm leading-relaxed">
            {isInAppBrowser() && (
              <InAppBrowserNotice>The browser inside this app can’t add apps to your Home Screen.</InAppBrowserNotice>
            )}
            {platform === "ios" && (
              <>
                <IosSteps />
                <p className="border-t pt-3 text-xs text-muted-foreground">Sign in again the first time you open Tuday from the icon. Your records will be there.</p>
              </>
            )}
            {platform === "android" && (
              <>
                <AndroidSteps />
                <p className="border-t pt-3 text-xs text-muted-foreground">Already added it? Look for the Tuday icon with your other apps.</p>
              </>
            )}
            {platform === "desktop" && (
              <p>In Chrome or Edge, look for the install icon in the address bar or <strong>Install app</strong> in the browser menu. To add Tuday to your phone, open <strong className="break-all">{window.location.host}</strong> there and tap this button.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
