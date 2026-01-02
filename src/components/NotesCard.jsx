import { IoTrashOutline, IoDocumentTextOutline } from "react-icons/io5";

export function NotesCard({ value, dirty, onChange, onSave, onClear }) {
  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <IoDocumentTextOutline className="w-4 h-4 text-primary" />
            Notes
          </h3>

          <div className="flex gap-2">
            {value && (
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-circle"
                aria-label="Clear notes"
                onClick={onClear}
              >
                <IoTrashOutline className="w-4 h-4" />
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
          placeholder="Reminders..."
          className="textarea textarea-ghost bg-base-200/30 w-full h-24 focus:bg-base-200/50 transition-colors"
        />
      </div>
    </div>
  );
}
