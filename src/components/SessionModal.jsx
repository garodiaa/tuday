import { CalendarCheck2, Save, Wallet } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function SessionModal({
  open,
  data,
  onClose,
  onToggleTaught,
  onToggleFee,
  onChangeTopic,
  onChangeAmount,
  onSave,
  busy,
  error,
  online = true,
}) {
  const returnFocus = useRef(null);
  const date = data.dateKey ? new Date(`${data.dateKey}T12:00:00`) : null;
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onClose();
      }}
    >
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto bg-card sm:max-w-md"
        showCloseButton={!busy}
        onOpenAutoFocus={() => {
          returnFocus.current = document.activeElement;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocus.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle className="font-sans text-2xl tracking-tight">
            {date?.toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
            }) || "Class entry"}
          </DialogTitle>
          <DialogDescription className="font-sans">
            {date?.toLocaleDateString(undefined, {
              weekday: "long",
              year: "numeric",
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="my-2 space-y-3">
          <label
            htmlFor="session-taught"
            className="flex cursor-pointer items-center gap-3 rounded-xl border p-4"
          >
            <span className="rounded-lg bg-primary/10 p-2 text-primary">
              <CalendarCheck2 className="size-5" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold">Taught</span>
            </span>
            <Switch
              id="session-taught"
              checked={data.taught}
              onCheckedChange={onToggleTaught}
              disabled={busy}
            />
          </label>
          <label
            htmlFor="session-fee"
            className="flex cursor-pointer items-center gap-3 rounded-xl border p-4"
          >
            <span className="rounded-lg bg-muted p-2">
              <Wallet className="size-5" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold">
                Payment received
              </span>
            </span>
            <Switch
              id="session-fee"
              checked={data.feePaid}
              onCheckedChange={onToggleFee}
              disabled={busy}
            />
          </label>
        </div>
        {data.feePaid && (
          <div className="space-y-2">
            <label htmlFor="payment-amount" className="font-sans text-sm font-medium">Salary received (৳)</label>
            <Input id="payment-amount" type="number" inputMode="decimal" min="0" step="0.01"
              value={data.paymentAmount ?? ""} onChange={(event) => onChangeAmount(event.target.value)}
              placeholder="Amount (optional)" disabled={busy} className="font-sans" />
          </div>
        )}
        <div className="space-y-2">
          <label htmlFor="session-notes" className="text-sm font-medium">
            Class notes
          </label>
          <Textarea
            id="session-notes"
            value={data.topic}
            onChange={(e) => onChangeTopic(e.target.value)}
            placeholder="Add a note…"
            className="min-h-32"
            disabled={busy}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {!online && <p className="text-xs text-muted-foreground">Offline · reconnect to save. Your entry is still open.</p>}
        <DialogFooter className="mt-3">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button className="font-brand" onClick={onSave} disabled={busy || !online}>
            <Save />
            {busy ? "Saving…" : "Save entry"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
