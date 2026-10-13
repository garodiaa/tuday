import { Check, Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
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

export function StudentsPanel({
  students,
  hiddenStudents,
  activeStudentId,
  onSelect,
  onReorder,
  name,
  setName,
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
}) {
  return (
    <>
      <PageHeading
        eyebrow="People behind the progress"
        title="Your students"
        description="A place for every student, and everything you’re teaching them."
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6 xl:col-start-1 xl:row-start-1">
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
                      className="flex min-w-0 flex-1 items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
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
        <Card className="order-first shadow-xs xl:order-none xl:col-start-2">
          <CardHeader>
            <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Plus className="size-5" />
            </div>
            <CardTitle>Add a student</CardTitle>
            <CardDescription>
              Give their next chapter a place to start.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAdd();
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <label htmlFor="new-student" className="text-xs font-medium">
                  Student name
                </label>
                <Input
                  id="new-student"
                  placeholder="e.g. Alex Morgan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="off"
                />
              </div>
              <Button
                type="submit"
                disabled={busy || !name.trim()}
                className="w-full"
              >
                <Plus />
                Add student
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
