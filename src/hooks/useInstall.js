import { useSyncExternalStore } from "react";
import { getInstallState, subscribeInstall } from "@/lib/install";

export function useInstall() {
  return useSyncExternalStore(subscribeInstall, getInstallState, () => "manual");
}
