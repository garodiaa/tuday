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
import { useText } from "@/lib/language";
import { getPlatform, isInAppBrowser, promptInstall } from "@/lib/install";
import { AndroidSteps, IosSteps } from "./InstallSteps";
import { InAppBrowserNotice } from "./InAppBrowserNotice";

// Android and desktop Chrome/Edge can install in one tap. iPhone and iPad have no
// install API, so there the button opens the steps for the Share menu instead.
export function InstallButton({ iconOnly = false, ...props }) {
  const state = useInstall();
  const text = useText();
  const [open, setOpen] = useState(false);
  const platform = getPlatform();

  if (state === "standalone") return null;
  if (state === "added") {
    return iconOnly ? null : (
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Check aria-hidden="true" className="size-4 text-primary" />
        {platform === "desktop" ? text.install.addedDesktop : text.install.added}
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
        aria-label={iconOnly ? text.install.action : undefined}
        title={iconOnly ? text.install.action : undefined}
        {...props}
      >
        <Smartphone />
        {!iconOnly && text.install.action}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent closeLabel={text.install.close} className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <DialogHeader className="px-6 sm:pl-0">
            <DialogTitle className="leading-snug">{text.install.region}</DialogTitle>
            <DialogDescription>
              {platform === "ios"
                ? text.install.iosReason
                : text.install.otherReason}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm leading-relaxed">
            {isInAppBrowser() && (
              <InAppBrowserNotice>{text.inApp.install}</InAppBrowserNotice>
            )}
            {platform === "ios" && (
              <>
                <IosSteps />
                <p className="border-t pt-3 text-xs text-muted-foreground">{text.install.iosAfter}</p>
              </>
            )}
            {platform === "android" && (
              <>
                <AndroidSteps />
                <p className="border-t pt-3 text-xs text-muted-foreground">{text.install.androidAfter}</p>
              </>
            )}
            {platform === "desktop" && (
              <p>{text.install.desktop(window.location.host)}</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
