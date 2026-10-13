import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { subscribeTheme, getDarkTheme, toggleTheme } from "@/lib/theme";

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribeTheme, getDarkTheme, () => false);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}
