import { IoLogoUsd } from "react-icons/io5";
import {
  generateDateKey,
  getDaysInMonth,
  getFirstDayOfMonth,
} from "../lib/date";

export function CalendarGrid({ currentDate, selectedStudent, onDayClick }) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const cells = [];

  for (let i = 0; i < firstDay; i++) cells.push(<div key={`empty-${i}`} />);

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = generateDateKey(year, month, day);
    const session = selectedStudent?.sessions?.[dateKey];
    const isTaught = !!session?.taught;
    const isFeePaid = !!session?.feePaid;
    const hasTopic = (session?.topic || "").trim().length > 0;
    const isToday =
      new Date().toDateString() === new Date(year, month, day).toDateString();

    cells.push(
      <button
        key={day}
        type="button"
        onClick={() => onDayClick(day)}
        data-tip={hasTopic ? session.topic : undefined}
        className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all duration-200 border hover:ring-2 hover:ring-primary hover:ring-offset-2 hover:scale-[1.04] focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:outline-none active:scale-95 ${
          hasTopic ? "tooltip tooltip-primary" : ""
        } ${
          isTaught
            ? "bg-secondary text-secondary-content border-secondary/20 hover:bg-secondary/90"
            : "bg-base-100 text-base-content border-base-200 hover:bg-base-200 hover:text-base-content"
        } ${
          isToday
            ? "ring-2 ring-primary ring-offset-2 ring-offset-base-200"
            : ""
        }`}
      >
        <span className="text-lg font-bold">{day}</span>
        {(isFeePaid || hasTopic) && (
          <div className="flex items-center justify-center gap-0.5 mt-0.5 h-3.5">
            {isFeePaid && (
              <IoLogoUsd
                className={`w-3.5 h-3.5 animate-pop-in ${
                  isTaught ? "text-secondary-content" : "text-success"
                }`}
              />
            )}
            {hasTopic && (
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  isTaught ? "bg-secondary-content" : "bg-primary"
                }`}
              />
            )}
          </div>
        )}
      </button>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-7 gap-2 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div
            key={d}
            className="text-center text-[10px] font-bold opacity-60 uppercase tracking-wider"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">{cells}</div>
    </div>
  );
}
