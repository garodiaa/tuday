import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { subscribeTheme, getDarkTheme, toggleTheme } from "@/lib/theme";

const englishLabels = { light: "Switch to light mode", dark: "Switch to dark mode" };

export function ThemeToggle({ labels = englishLabels }) {
  const dark = useSyncExternalStore(subscribeTheme, getDarkTheme, () => false);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={dark ? labels.light : labels.dark}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}
