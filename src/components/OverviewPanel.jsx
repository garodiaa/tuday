import { useState } from "react";
import { ArrowUpRight, Eraser, UserRound, Plus, CalendarCheck, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyStudents, MonthNavigation } from "./Workspace";
import { getSlotCount } from "@/lib/overview";

export function OverviewPanel({
  students,
  monthLabel,
  currentDate,
  onChangeMonth,
  onAdd,
  onSelect,
  getValues,
  getNote,
  onCellChange,
  onNoteChange,
  onCommit,
  onClearNote,
}) {
  const [columns, setColumns] = useState(() => {
    try {
      return localStorage.getItem("tuday-overview-columns") === "3" ? 3 : 4;
    } catch {
      return 4;
    }
  });
  const changeColumns = (value) => {
    setColumns(value);
    try {
      localStorage.setItem("tuday-overview-columns", String(value));
    } catch {
      // Keep the layout usable when browser storage is unavailable.
    }
  };
  const prefix = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-`;
  const sessions = students.flatMap((student) =>
    Object.entries(student.sessions || {})
      .filter(([date]) => date.startsWith(prefix))
      .map(([, value]) => value),
  );
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Overview</h1>
        <Button onClick={onAdd} size="sm">
          <Plus />
          Add student
        </Button>
      </div>
      <section aria-label="Monthly summary" className="mb-5 space-y-3">
        <MonthNavigation label={monthLabel} onChange={onChangeMonth} className="w-full justify-between py-2 [&>span]:flex-1" />
        <div className="grid grid-cols-3 divide-x rounded-xl border bg-card py-3 shadow-xs">
          {[
            { label: "Students", value: students.length, icon: UserRound },
            { label: "Total classes", value: sessions.filter((session) => session.taught).length, icon: CalendarCheck },
            { label: "Students paid", value: students.filter((student) => Object.entries(student.sessions || {}).some(([date, session]) => date.startsWith(prefix) && session.feePaid)).length, icon: UserCheck },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex min-w-0 flex-col items-center gap-1 px-2">
              <div className="flex items-center gap-2">
                <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
                <span className="font-sans text-xl font-semibold tabular-nums">{value}</span>
              </div>
              <span className="font-sans text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
        <p className="flex items-center justify-between rounded-lg bg-primary/10 px-3 py-2 font-sans text-sm">
          <span>Salary received</span>
          <span className="font-sans font-semibold">৳{sessions.reduce((total, session) => total + (session.feePaid && Number.isFinite(session.paymentAmount) ? session.paymentAmount : 0), 0).toLocaleString("en", { maximumFractionDigits: 2 })}</span>
        </p>
      </section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-sans text-sm font-semibold">Students</h2>
        <div className="flex items-center gap-2" role="group" aria-label="Dates per row">
        <span className="font-sans text-xs text-muted-foreground">Dates per row</span>
        <div className="flex gap-1 rounded-lg border bg-card p-1">
        {[3, 4].map((value) => (
          <Button key={value} size="sm" variant={columns === value ? "default" : "ghost"}
            className="min-w-10 font-sans" aria-label={`${value} dates per row`}
            aria-pressed={columns === value} onClick={() => changeColumns(value)}>
            {value}
          </Button>
        ))}
        </div>
        </div>
      </div>
      {!students.length ? (
        <EmptyStudents onAdd={onAdd} />
      ) : (
        <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
          {students.map((student) => {
            const values = getValues(student);
            const count = Object.entries(student.sessions || {}).filter(
              ([date, session]) => date.startsWith(prefix) && session.taught,
            ).length;
            return (
              <Card
                key={student.id}
                className="gap-0 overflow-hidden py-0 shadow-xs"
              >
                <div className="flex items-center gap-2 border-b px-3 py-2">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold uppercase">
                    {student.name.slice(0, 1)}
                  </span>
                  <button
                    onClick={() => onSelect(student.id)}
                    className="min-w-0 flex-1 truncate text-left font-sans text-sm font-semibold hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {student.name}
                  </button>
                  <Badge variant="secondary" className="shrink-0 font-sans text-[10px]">
                    {count} classes
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Open calendar for ${student.name}`}
                    onClick={() => onSelect(student.id)}
                  >
                    <ArrowUpRight />
                  </Button>
                </div>
                <CardContent className="p-3">
                  <div className={`grid gap-1.5 ${columns === 3 ? "grid-cols-3" : "grid-cols-4"}`}>
                    {Array.from({ length: getSlotCount(values, columns) }, (_, index) => values[index] ?? "").map((value, index) => (
                      <Input
                        key={index}
                        value={value}
                        onChange={(e) =>
                          onCellChange(student.id, index, e.target.value)
                        }
                        onBlur={() => onCommit(student)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            e.currentTarget.blur();
                          }
                        }}
                        inputMode="numeric"
                        maxLength={2}
                        placeholder="—"
                        className={`h-10 rounded-lg text-center font-sans text-base font-semibold tabular-nums shadow-none ${value ? "border-primary/25 bg-primary/10 text-foreground" : "border-border/70 bg-muted/40"}`}
                        aria-label={`Date entry ${index + 1} for ${student.name}`}
                      />
                    ))}
                  </div>
                  <div className="mt-2 flex items-center gap-1 rounded-lg border bg-muted/20 px-2">
                    <Input
                      value={getNote(student)}
                      onChange={(e) => onNoteChange(student.id, e.target.value)}
                      onBlur={() => onCommit(student)}
                      placeholder="Monthly note…"
                      aria-label={`Note for ${student.name}`}
                      className="h-9 min-w-0 border-transparent bg-transparent px-1 text-xs shadow-none"
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Clear note for ${student.name}`}
                      onClick={() => onClearNote(student)}
                    >
                      <Eraser className="text-muted-foreground" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
