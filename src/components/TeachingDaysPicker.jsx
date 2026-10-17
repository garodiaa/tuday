import { cn } from "@/lib/utils";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function TeachingDaysPicker({ value = [], onChange, disabled }) {
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-2">
      <legend className="mb-2 font-sans text-xs font-medium">Default teaching days</legend>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => (
          <button
            key={day}
            type="button"
            aria-label={day}
            aria-pressed={value.includes(index)}
            onClick={() => onChange(value.includes(index) ? value.filter((item) => item !== index) : [...value, index].sort())}
            className={cn("h-9 min-w-0 rounded-md border font-sans text-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50", value.includes(index) ? "border-primary/40 bg-primary/15 text-foreground" : "border-border text-muted-foreground hover:bg-muted")}
          >
            {day.slice(0, 3)}
          </button>
        ))}
      </div>
      <p className="font-sans text-[11px] leading-relaxed text-muted-foreground">Optional. Repeats weekly; doesn’t mark classes as taught.</p>
    </fieldset>
  );
}
