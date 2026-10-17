import { useId } from "react";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TeachingTimePicker({ value = "", onChange, disabled }) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="flex items-center gap-2 font-sans text-sm font-medium"><Clock className="size-4" />Teaching time</label>
      <div className="flex items-center gap-2">
        <Input id={id} type="time" value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} className="min-w-0 flex-1 font-sans" />
        {value && <Button type="button" variant="ghost" className="font-sans" disabled={disabled} onClick={() => onChange("")}>Remove time</Button>}
      </div>
    </div>
  );
}
