import { useRef, useState } from "react";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const ROW_GLIDE =
  "transform 220ms cubic-bezier(0.2, 0, 0, 1), background-color 200ms ease, color 200ms ease";

export function SortableStudentList({
  students,
  activeStudentId,
  onSelect,
  onReorder,
  renderItem,
  emptyMessage = "No students yet.",
}) {
  const listRef = useRef(null);
  const dragRef = useRef(null);
  const [rowStep, setRowStep] = useState(0);
  const [drag, setDrag] = useState(null);

  const startDrag = (event, id, fromIndex) => {
    if (event.button && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture?.(event.pointerId);

    let measured = 56;
    const list = listRef.current;
    if (list?.children.length > 1) {
      measured = list.children[1].offsetTop - list.children[0].offsetTop;
    } else if (list?.children.length === 1) {
      measured = list.children[0].offsetHeight + 8;
    }
    setRowStep(measured);

    dragRef.current = {
      id,
      fromIndex,
      overIndex: fromIndex,
      startY: event.clientY,
    };
    setDrag({ id, fromIndex, overIndex: fromIndex, y: 0 });
  };

  const moveDrag = (event) => {
    const info = dragRef.current;
    if (!info) return;

    const step = rowStep || 56;
    const y = event.clientY - info.startY;
    const overIndex = clamp(
      info.fromIndex + Math.round(y / step),
      0,
      students.length - 1,
    );

    const next = { ...info, y, overIndex };
    dragRef.current = next;
    setDrag(next);
  };

  const finishDrag = (cancelled) => {
    const info = dragRef.current;
    dragRef.current = null;
    setDrag(null);

    if (!info || cancelled) return;
    if (info.overIndex === info.fromIndex) return;
    if (students[info.fromIndex]?.id !== info.id) return;

    const ids = students.map((s) => s.id);
    const [moved] = ids.splice(info.fromIndex, 1);
    ids.splice(info.overIndex, 0, moved);
    onReorder(ids);
  };

  if (!students.length) {
    return (
      <div className="text-sm opacity-60 text-center py-4">{emptyMessage}</div>
    );
  }

  const step = rowStep || 56;

  return (
    <div
      ref={listRef}
      className={`space-y-2 ${drag ? "select-none" : ""}`}
      onPointerMove={drag ? moveDrag : undefined}
      onPointerUp={drag ? () => finishDrag(false) : undefined}
      onPointerCancel={drag ? () => finishDrag(true) : undefined}
    >
      {students.map((student, index) => {
        const isDragging = drag?.id === student.id;
        let shift = 0;
        if (drag && !isDragging) {
          const { fromIndex, overIndex } = drag;
          if (fromIndex < overIndex && index > fromIndex && index <= overIndex)
            shift = -step;
          else if (
            fromIndex > overIndex &&
            index >= overIndex &&
            index < fromIndex
          )
            shift = step;
        }

        return (
          <div
            key={student.id}
            onClick={() => onSelect(student.id)}
            className={`group flex min-w-0 items-center gap-2 p-2 rounded-xl cursor-pointer border ${
              isDragging
                ? "bg-card text-primary shadow-lg"
                : activeStudentId === student.id
                  ? "bg-primary/5 border-primary/20"
                  : "hover:bg-muted/50"
            }`}
            style={
              isDragging
                ? {
                    transform: `translateY(${drag.y}px) scale(1.02)`,
                    transition: "box-shadow 200ms ease",
                    position: "relative",
                    zIndex: 10,
                  }
                : shift
                  ? {
                      transform: `translateY(${shift}px)`,
                      transition: ROW_GLIDE,
                    }
                  : { transition: ROW_GLIDE }
            }
          >
            <Button
              variant="ghost"
              size="icon-sm"
              type="button"
              aria-label={`Reorder ${student.name}`}
              className="shrink-0 cursor-grab active:cursor-grabbing touch-none select-none text-muted-foreground"
              onKeyDown={(event) => {
                if (event.key !== "ArrowUp" && event.key !== "ArrowDown")
                  return;
                event.preventDefault();
                event.stopPropagation();
                const target = clamp(
                  index + (event.key === "ArrowUp" ? -1 : 1),
                  0,
                  students.length - 1,
                );
                if (target === index) return;
                const ids = students.map((item) => item.id);
                [ids[index], ids[target]] = [ids[target], ids[index]];
                onReorder(ids);
              }}
              onPointerDown={(e) => startDrag(e, student.id, index)}
              onContextMenu={(e) => e.preventDefault()}
              onClick={(e) => e.stopPropagation()}
            >
              <GripVertical className="size-4" />
            </Button>
            {renderItem(student)}
          </div>
        );
      })}
    </div>
  );
}
