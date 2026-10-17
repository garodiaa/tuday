import { ArrowUpRight, Eraser, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyStudents, MonthNavigation } from "./Workspace";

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
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <MonthNavigation label={monthLabel} onChange={onChangeMonth} className="w-full justify-between sm:w-auto" />
        <p className="font-sans text-xs text-muted-foreground">
          {students.length} students ·{" "}
          {sessions.filter((session) => session.taught).length} classes ·{" "}
          {sessions.filter((session) => session.feePaid).length} paid
        </p>
      </div>
      {!students.length ? (
        <EmptyStudents onAdd={onAdd} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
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
                <div className="flex items-center gap-3 border-b px-5 py-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-sm font-semibold uppercase">
                    {student.name.slice(0, 1)}
                  </span>
                  <button
                    onClick={() => onSelect(student.id)}
                    className="min-w-0 flex-1 truncate text-left font-sans text-sm font-semibold hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {student.name}
                  </button>
                  <Badge variant="secondary" className="text-[10px]">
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
                <CardContent className="p-5">
                  <div className="grid grid-cols-4 gap-2">
                    {values.map((value, index) => (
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
                        className={`h-11 text-center font-sans font-semibold tabular-nums shadow-none ${value ? "border-primary/20 bg-primary/5 text-primary" : "border-transparent bg-muted/60"}`}
                        aria-label={`Date entry ${index + 1} for ${student.name}`}
                      />
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-1 border-t pt-4">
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
