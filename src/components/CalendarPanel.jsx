import { ChevronLeft, ChevronRight, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarGrid } from "./CalendarGrid";
import { NotesCard } from "./NotesCard";
import { EmptyStudents, MonthNavigation } from "./Workspace";

export function CalendarPanel({
  student,
  students,
  currentDate,
  monthLabel,
  count,
  onSelect,
  onChangeStudent,
  onChangeMonth,
  onDayClick,
  onAdd,
  notes,
  notesDirty,
  onNotesChange,
  onSaveNotes,
  onClearNotes,
  busy,
}) {
  return (
    <>
      <h1 className="sr-only">Teaching calendar</h1>
      {!!students.length && (
        <div
          className="mb-4 flex items-center justify-center gap-2"
          aria-label="Student navigation"
        >
          <Button
            variant="ghost"
            size="icon-lg"
            disabled={students.length < 2}
            aria-label="Previous student"
            onClick={() => onChangeStudent(-1)}
          >
            <ChevronLeft />
          </Button>
          <Select value={student?.id || ""} onValueChange={onSelect}>
            <SelectTrigger
              aria-label="Select student"
              className="h-11 min-w-0 w-52 justify-center border-0 bg-transparent font-sans text-lg font-semibold shadow-none dark:bg-transparent [&>span]:truncate [&>svg]:hidden"
            >
              <SelectValue placeholder="Select student" />
            </SelectTrigger>
            <SelectContent>
              {students.map((s) => (
                <SelectItem key={s.id} value={s.id} className="font-sans">
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="icon-lg"
            disabled={students.length < 2}
            aria-label="Next student"
            onClick={() => onChangeStudent(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
      {!student ? (
        <EmptyStudents onAdd={onAdd} />
      ) : (
        <div className="space-y-4">
          <Card className="gap-0 overflow-hidden py-0 shadow-xs">
            <div className="flex items-center justify-center border-b px-3 py-3">
              <MonthNavigation
                label={monthLabel}
                onChange={onChangeMonth}
                className="w-full justify-between border-0 p-0 shadow-none"
              />
            </div>
            <CardContent className="p-3 sm:p-5">
              <CalendarGrid
                key={`${student.id}-${currentDate.getFullYear()}-${currentDate.getMonth()}`}
                currentDate={currentDate}
                selectedStudent={student}
                onDayClick={onDayClick}
              />
            </CardContent>
            <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
              <div className="flex items-center gap-3 font-sans text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-primary" />
                  Taught
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="size-3" />
                  Paid
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-1 rounded-full bg-foreground" />
                  Note
                </span>
              </div>
              <p className="shrink-0 font-sans text-xs">
                <span className="font-sans font-bold tabular-nums text-primary">
                  {count}
                </span>{" "}
                <span className="text-muted-foreground">days taught</span>
              </p>
            </div>
          </Card>
          <NotesCard
            value={notes}
            dirty={notesDirty}
            onChange={onNotesChange}
            onSave={onSaveNotes}
            onClear={onClearNotes}
            busy={busy}
          />
        </div>
      )}
    </>
  );
}
