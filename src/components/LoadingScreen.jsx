import { Calendar as CalendarIcon } from "lucide-react";

export function LoadingScreen({ label = "Loading..." }) {
  return (
    <div className="min-h-dvh grid place-items-center bg-base-200 text-base-content/60">
      <div className="flex flex-col items-center gap-3 animate-pulse">
        <CalendarIcon className="w-12 h-12 text-primary/60" />
        <p className="text-sm font-medium">{label}</p>
      </div>
    </div>
  );
}
