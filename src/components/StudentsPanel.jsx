import { useState } from "react";
import { Check, Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SortableStudentList } from "./SortableStudentList";
import { PageHeading } from "./Workspace";
import { TeachingDaysPicker } from "./TeachingDaysPicker";

export function StudentsPanel({
  students,
  hiddenStudents,
  activeStudentId,
  onSelect,
  onReorder,
  name,
  setName,
  teachingDays,
  setTeachingDays,
  editTeachingDays,
  setEditTeachingDays,
  onAdd,
  editingId,
  editName,
  setEditName,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onHide,
  onRestore,
  onDelete,
  busy,
  error,
}) {
  const [addOpen, setAddOpen] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="The people you help grow"
        title="Your students"
        description="A place for every student, and everything you’re teaching them."
      />
      <div className="flex flex-col gap-6">
        <div className="w-full space-y-6">
          <Card className="shadow-xs">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Active students{" "}
                <Badge variant="secondary">{students.length}</Badge>
              </CardTitle>
              <CardDescription>
                Open a calendar or drag the handle to reorder. You can also use
                the handle’s arrow keys.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SortableStudentList
                students={students}
                activeStudentId={activeStudentId}
                onSelect={(id) => !editingId && onSelect(id)}
                onReorder={onReorder}
                emptyMessage="No students yet. Add your first student to get started."
                renderItem={(student) =>
                  editingId === student.id ? (
                    <div
                      className="min-w-0 flex-1 space-y-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-1">
                      <Input
                        aria-label={`New name for ${student.name}`}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="min-w-0"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") onSaveEdit(e);
                          if (e.key === "Escape") onCancelEdit(e);
                        }}
                      />
                      <Button
                        size="icon-sm"
                        aria-label="Save student name"
                        disabled={busy || !editName.trim()}
                        onClick={onSaveEdit}
                      >
                        <Check />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Cancel rename"
                        onClick={onCancelEdit}
                      >
                        <X />
                      </Button>
                      </div>
                      <TeachingDaysPicker value={editTeachingDays} onChange={setEditTeachingDays} disabled={busy} />
                    </div>
                  ) : (
                    <>
                      <span className="hidden size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold uppercase sm:flex">
                        {student.name.slice(0, 1)}
                      </span>
                      <button
                        className="min-w-0 flex-1 truncate py-2 text-left font-sans text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(student.id);
                        }}
                      >
                        {student.name}
                      </button>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit ${student.name}`}
                          onClick={(e) => onStartEdit(student, e)}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={busy}
                          aria-label={`Hide ${student.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onHide(student.id);
                          }}
                        >
                          <EyeOff className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={busy}
                          className="text-muted-foreground hover:text-destructive"
                          aria-label={`Delete ${student.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(student.id);
                          }}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </>
                  )
                }
              />
            </CardContent>
          </Card>
          {!!hiddenStudents.length && (
            <Card className="shadow-xs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <EyeOff className="size-4 text-muted-foreground" />
                  Hidden students
                  <Badge variant="secondary">{hiddenStudents.length}</Badge>
                </CardTitle>
                <CardDescription>
                  Their classes and notes are kept safe. Restore them whenever
                  you’re ready.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {hiddenStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center gap-3 rounded-lg border p-3"
                  >
                    <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                      {student.name}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy}
                      aria-label={`Restore ${student.name}`}
                      onClick={() => onRestore(student.id)}
                    >
                      <Eye />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy}
                      aria-label={`Delete ${student.name}`}
                      onClick={() => onDelete(student.id)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
        <Dialog open={addOpen} onOpenChange={(open) => { if (!busy) setAddOpen(open); }}>
          <DialogTrigger asChild>
            <Button className="order-first h-11 w-full self-start sm:w-auto" disabled={busy}>
              <Plus aria-hidden="true" />
              Add Student
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[85dvh] overflow-y-auto" showCloseButton={!busy}>
            <DialogHeader>
              <DialogTitle>Add student</DialogTitle>
              <DialogDescription>Enter a name and choose their teaching days.</DialogDescription>
            </DialogHeader>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!busy && name.trim() && await onAdd()) setAddOpen(false);
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <label htmlFor="new-student" className="font-sans text-sm font-medium">
                  Student name
                </label>
                <Input
                  id="new-student"
                  placeholder="Type student’s name"
                  className="h-12 bg-background font-sans text-base"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={busy}
                  autoComplete="off"
                />
              </div>
              <TeachingDaysPicker value={teachingDays} onChange={setTeachingDays} disabled={busy} />
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button
                type="submit"
                disabled={busy || !name.trim()}
                className="h-11 w-full"
              >
                {busy ? "Saving…" : "Save student"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
