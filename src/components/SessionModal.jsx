import { IoCheckmark, IoDocumentTextOutline, IoClose } from "react-icons/io5";
import { safeFormatDate, safeGetDay } from "../lib/date";

export function SessionModal({
  open,
  data,
  onClose,
  onToggleTaught,
  onChangeTopic,
  onSave,
}) {
  if (!open || !data?.dateKey) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/60"
        aria-label="Close modal"
        onClick={onClose}
      />

      <div className="relative bg-base-100 w-full max-w-md sm:rounded-2xl rounded-t-3xl shadow-2xl p-6">
        <div className="w-12 h-1.5 bg-base-200 rounded-full mx-auto mb-6 sm:hidden" />

        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="text-4xl font-black">
              {safeGetDay(data.dateKey)}
            </div>
            <div className="text-sm font-semibold opacity-60 uppercase">
              {safeFormatDate(data.dateKey)}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-circle"
          >
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleTaught}
          className={`w-full py-4 px-6 rounded-2xl flex items-center justify-between border-2 transition-all mb-6 ${
            data.taught
              ? "bg-secondary/10 border-secondary"
              : "bg-base-100 border-base-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-full ${
                data.taught
                  ? "bg-secondary text-secondary-content"
                  : "bg-base-200"
              }`}
            >
              <IoCheckmark className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-bold text-lg">Taught</div>
              <div className="text-xs opacity-70">Mark attendance</div>
            </div>
          </div>
          {data.taught && <span className="font-bold text-secondary">ON</span>}
        </button>

        <div className="relative mb-6">
          <IoDocumentTextOutline className="absolute top-3 left-4 w-5 h-5 opacity-50" />
          <textarea
            value={data.topic}
            onChange={(e) => onChangeTopic(e.target.value)}
            placeholder="Taught or Notes..."
            className="textarea textarea-bordered w-full h-32 pl-12 py-3 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={onSave}
          className="btn btn-primary btn-block btn-lg"
        >
          Save Entry
        </button>

        <div className="h-6 sm:hidden" />
      </div>
    </div>
  );
}
