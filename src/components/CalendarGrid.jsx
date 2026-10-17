import { BangladeshiTaka } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  generateDateKey,
  getDaysInMonth,
  getFirstDayOfMonth,
} from "../lib/date";

export function CalendarGrid({ currentDate, selectedStudent, onDayClick }) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = getFirstDayOfMonth(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  return (
    <div className="calendar-enter">
      <div className="mb-2 grid grid-cols-7">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="py-3 text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {Array.from({ length: totalCells }, (_, index) => {
          const day = index - firstDay + 1;
          if (day < 1 || day > daysInMonth)
            return (
              <div
                key={index}
                className="aspect-square rounded-xl bg-muted/25"
              />
            );
          const dateKey = generateDateKey(year, month, day);
          const session = selectedStudent?.sessions?.[dateKey];
          const scheduled = selectedStudent?.teachingDays?.includes(new Date(year, month, day).getDay());
          const hasNotes = !!session?.topic?.trim();
          const today =
            new Date().toDateString() ===
            new Date(year, month, day).toDateString();
          const label = [
            new Date(year, month, day).toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            }),
            session?.taught && "taught",
            session?.feePaid && "payment recorded",
            hasNotes && "has notes",
            scheduled && "scheduled teaching day",
          ]
            .filter(Boolean)
            .join(", ");
          return (
            <button
              key={index}
              type="button"
              aria-label={label}
              aria-current={today ? "date" : undefined}
              title={hasNotes ? session.topic : undefined}
              onClick={() => onDayClick(day)}
              className={cn(
                "relative flex aspect-square min-w-0 flex-col items-center justify-center rounded-xl border border-transparent font-sans text-sm font-medium tabular-nums transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-base",
                session?.taught
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : scheduled
                    ? "bg-primary/15 text-foreground hover:bg-primary/25 dark:bg-primary/20 dark:hover:bg-primary/30"
                    : "bg-muted/55 hover:bg-muted",
                today &&
                  "ring-1 ring-foreground ring-offset-2 ring-offset-card",
              )}
            >
              {session?.feePaid && (
                <BangladeshiTaka
                  aria-hidden="true"
                  strokeWidth={2}
                  className="pointer-events-none absolute left-1/2 top-1/2 size-[80%] -translate-x-1/2 -translate-y-1/2 opacity-25"
                />
              )}
              <span className="relative z-10">{day}</span>
              <span className="absolute bottom-1 z-10 flex h-3 items-center gap-0.5 sm:bottom-2">
                {hasNotes && (
                  <span className="size-1 rounded-full bg-current" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
