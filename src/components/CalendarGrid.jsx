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
    const hasTopic = (session?.topic || "").trim().length > 0;
    const isToday =
      new Date().toDateString() === new Date(year, month, day).toDateString();

    cells.push(
      <button
        key={day}
        type="button"
        onClick={() => onDayClick(day)}
        className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all duration-150 border ${
          isTaught
            ? "bg-success text-success-content border-success/20"
            : "bg-base-100 text-base-content border-base-200"
        } ${
          isToday
            ? "ring-2 ring-primary ring-offset-2 ring-offset-base-200"
            : ""
        }`}
      >
        <span className="text-lg font-bold">{day}</span>
        {hasTopic && (
          <div
            className={`w-1.5 h-1.5 rounded-full mt-1 ${
              isTaught ? "bg-success-content" : "bg-primary"
            }`}
          />
        )}
      </button>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-7 mb-2 px-2">
        {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
          <div key={d} className="text-center text-xs font-bold opacity-60">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">{cells}</div>
    </div>
  );
}
