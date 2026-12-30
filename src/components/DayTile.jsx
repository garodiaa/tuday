import { BangladeshiTaka } from "lucide-react";
import { cn } from "@/lib/utils";

/** The look of one calendar date, matching the marks used in the workspace. */
export function DayTile({ as: Tag = "span", label, taught, planned, paid, noted, delay = 0, className, ...props }) {
  return (
    <Tag
      className={cn(
        "relative flex aspect-square min-w-0 items-center justify-center overflow-hidden rounded-xl font-sans text-sm font-semibold tabular-nums",
        planned ? "bg-primary/15 dark:bg-primary/20" : "bg-muted",
        className,
      )}
      {...props}
    >
      {taught && <span aria-hidden="true" className="day-mark absolute inset-0 bg-primary" style={{ animationDelay: `${delay}ms` }} />}
      <span className={cn("relative z-10", taught && "day-mark-text text-white")} style={taught ? { animationDelay: `${delay}ms` } : undefined}>
        {paid && <BangladeshiTaka aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 size-[2.6em] -translate-x-1/2 -translate-y-1/2 opacity-25" />}
        {label}
        {noted && <span aria-hidden="true" className="absolute left-1/2 top-full size-[0.3em] -translate-x-1/2 rounded-full bg-current" />}
      </span>
    </Tag>
  );
}
