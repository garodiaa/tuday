import { ChevronLeft, ChevronRight, BangladeshiTaka } from "lucide-react";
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
import { EmptyStudents } from "./Workspace";

export function CalendarPanel({
  student,
  students,
  currentDate,
  monthLabel,
  count,
  onSelect,
  onChangeStudent,
  onChangeMonth,
  onToday,
  onDayClick,
  onAdd,
  notes,
  notesDirty,
  onNotesChange,
  onSaveNotes,
  onClearNotes,
  busy,
  online,
  error,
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
              className="h-12 min-w-0 w-56 justify-center border-0 bg-transparent font-sans text-[22px] font-semibold shadow-none dark:bg-transparent [&>span]:truncate [&>svg]:hidden"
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
          <Card className="py-0 shadow-xs">
            <div
              className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-2 px-3 py-5 sm:gap-5 sm:px-5"
              aria-label={monthLabel}
            >
              <div className="grid min-w-0 grid-cols-[2rem_minmax(0,1fr)_2rem] items-center sm:grid-cols-[2.75rem_minmax(0,1fr)_2.75rem]">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Previous month"
                  className="h-11 w-8 sm:w-11"
                  onClick={() => onChangeMonth(-1)}
                >
                  <ChevronLeft />
                </Button>
                <div className="min-w-0 text-center font-sans" aria-live="polite" aria-atomic="true">
                  <h2 className="font-sans text-[22px] font-bold leading-tight tracking-tight max-[360px]:text-lg sm:text-2xl">
                    {currentDate.toLocaleDateString("en", { month: "long" })}
                  </h2>
                  <p className="mt-1 font-sans text-base font-medium tabular-nums text-muted-foreground">
                    {currentDate.getFullYear()}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Next month"
                  className="h-11 w-8 sm:w-11"
                  onClick={() => onChangeMonth(1)}
                >
                  <ChevronRight />
                </Button>
              </div>
              <div className="min-w-20 shrink-0 border-l pl-3 text-right sm:pl-5">
                <p className="font-sans text-[40px] font-bold leading-none tabular-nums text-primary">
                  {count}
                </p>
                <p className="mt-2 font-sans text-[11px] font-medium text-muted-foreground">
                  Days taught
                </p>
              </div>
            </div>
          </Card>
          <Card aria-label="Monthly calendar" className="gap-0 overflow-hidden py-0 shadow-xs">
            <CardContent className="p-3 sm:p-5">
              <CalendarGrid
                key={`${student.id}-${currentDate.getFullYear()}-${currentDate.getMonth()}`}
                currentDate={currentDate}
                selectedStudent={student}
                onDayClick={onDayClick}
              />
            </CardContent>
            <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-sans text-[10px] text-muted-foreground">
                {!!student.teachingDays?.length && <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-primary/25" />Scheduled</span>}
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-primary" />
                  Taught
                </span>
                <span className="flex items-center gap-1">
                  <BangladeshiTaka strokeWidth={2} className="size-3" />
                  Paid
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-1 rounded-full bg-foreground" />
                  Note
                </span>
              </div>
              {(currentDate.getMonth() !== new Date().getMonth() ||
                currentDate.getFullYear() !== new Date().getFullYear()) && (
                <Button variant="ghost" size="sm" className="h-8 px-2 font-sans text-xs" onClick={onToday}>
                  Today
                </Button>
              )}

            </div>
          </Card>
          <NotesCard
            teachingTime={student.teachingTime}
            value={notes}
            dirty={notesDirty}
            onChange={onNotesChange}
            onSave={onSaveNotes}
            onClear={onClearNotes}
            busy={busy}
            online={online}
            error={error}
          />
        </div>
      )}
    </>
  );
}
