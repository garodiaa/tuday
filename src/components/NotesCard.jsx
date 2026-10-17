import { NotebookPen, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function NotesCard({ value, dirty, onChange, onSave, onClear, busy, online = true, error }) {
  return (
    <Card className="gap-2 py-3 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-0">
        <CardTitle className="flex items-center gap-2 font-sans text-sm">
          <NotebookPen className="size-4 text-muted-foreground" />
          Note
        </CardTitle>
          <div className="flex gap-1">
            {!!value && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Clear notes"
                onClick={onClear}
                disabled={busy}
              >
                <Trash2 />
              </Button>
            )}
            <Button size="sm" disabled={!dirty || busy || !online} onClick={onSave}>
              <Save />
              Save
            </Button>
          </div>
      </CardHeader>
      <CardContent className="px-3">
        <Textarea
          aria-label="Note"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Homework to check, topics to revisit, things to remember…"
          className="h-16 min-h-16 resize-y bg-muted/40 font-sans text-sm leading-relaxed shadow-none"
        />
        <div className="sr-only">
          <span role="status" className="text-[10px] text-muted-foreground">
            {!online ? "Offline · reconnect to save" : busy ? "Saving…" : error && dirty ? "Not saved · try again" : dirty ? "Unsaved changes" : "All saved"}
          </span>

        </div>
      </CardContent>
    </Card>
  );
}
