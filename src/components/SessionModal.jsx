import { useEffect, useState } from "react";
import {
  IoCheckmark,
  IoCashOutline,
  IoDocumentTextOutline,
  IoClose,
} from "react-icons/io5";
import { safeFormatDate, safeGetDay } from "../lib/date";

const CLOSE_ANIMATION_MS = 200;

export function SessionModal({
  open,
  data,
  onClose,
  onToggleTaught,
  onToggleFee,
  onChangeTopic,
  onSave,
}) {
  const [prevOpen, setPrevOpen] = useState(open);
  const [closing, setClosing] = useState(false);

  if (open !== prevOpen) {
    setPrevOpen(open);
    setClosing(!open);
  }

  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => setClosing(false), CLOSE_ANIMATION_MS);
    return () => clearTimeout(timer);
  }, [closing]);

  if ((!open && !closing) || !data?.dateKey) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/60 ${
          closing ? "animate-fade-out" : "animate-fade-in"
        }`}
        aria-label="Close modal"
        onClick={onClose}
      />

      <div
        className={`relative bg-base-100 w-full max-w-md sm:rounded-2xl rounded-t-3xl shadow-2xl p-6 ${
          closing ? "animate-fade-out-down" : "animate-fade-in-up"
        }`}
      >
        <div className="w-12 h-1.5 bg-base-200 rounded-full mx-auto mb-6 sm:hidden" />

        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="text-4xl font-black">{safeGetDay(data.dateKey)}</div>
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
          className={`w-full py-4 px-6 rounded-2xl flex items-center justify-between border-2 transition-all duration-200 mb-3 ${
            data.taught
              ? "bg-secondary/10 border-secondary"
              : "bg-base-100 border-base-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-full transition-colors duration-200 ${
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

        <button
          type="button"
          onClick={onToggleFee}
          className={`w-full py-4 px-6 rounded-2xl flex items-center justify-between border-2 transition-all duration-200 mb-6 ${
            data.feePaid
              ? "bg-success/10 border-success"
              : "bg-base-100 border-base-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-full transition-colors duration-200 ${
                data.feePaid ? "bg-success text-success-content" : "bg-base-200"
              }`}
            >
              <IoCashOutline className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-bold text-lg">Fees</div>
              <div className="text-xs opacity-70">Mark salary given</div>
            </div>
          </div>
          {data.feePaid && (
            <span className="font-bold text-success flex items-center gap-1">
              <IoCashOutline className="w-4 h-4" />
              PAID
            </span>
          )}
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
