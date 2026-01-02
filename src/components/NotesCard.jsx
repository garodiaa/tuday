import { Eraser, FileText } from "lucide-react";

export function NotesCard({ value, dirty, onChange, onSave, onClear }) {
  return (
    <div className="card bg-base-100 border border-base-200">
      <div className="card-body p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Student Notes
          </h3>

          <div className="flex gap-2">
            {value && (
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-circle"
                aria-label="Clear notes"
                onClick={onClear}
              >
                <Eraser className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              className={`btn btn-sm ${dirty ? "btn-primary" : "btn-disabled"}`}
              onClick={onSave}
              disabled={!dirty}
            >
              Save
            </button>
          </div>
        </div>

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Payment details, progress notes, reminders..."
          className="textarea textarea-bordered w-full h-24"
        />
      </div>
    </div>
  );
}
