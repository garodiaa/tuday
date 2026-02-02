import {
  IoChevronBack,
  IoChevronForward,
  IoMenu,
  IoMoonOutline,
  IoSunnyOutline,
} from "react-icons/io5";
import logo from "../assets/logo.png";

export function Header({
  students,
  selectedStudent,
  onChangeStudent,
  title,
  showStudentNav = true,
  showMonthNav = false,
  monthLabel,
  onPrevMonth,
  onNextMonth,
}) {
  return (
    <div className="bg-base-100 sticky top-0 z-20 border-b border-base-200 pt-safe">
      <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
        <div className="w-10" />

        <div className="flex items-center gap-2">
          {showMonthNav ? (
            <>
              <button
                type="button"
                onClick={onPrevMonth}
                className="btn btn-ghost btn-circle"
                aria-label="Previous month"
              >
                <IoChevronBack className="w-6 h-6" />
              </button>
              <div className="px-2">
                <span className="text-xl font-black tracking-tight leading-none max-w-[240px] truncate block">
                  {monthLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={onNextMonth}
                className="btn btn-ghost btn-circle"
                aria-label="Next month"
              >
                <IoChevronForward className="w-6 h-6" />
              </button>
            </>
          ) : (
            <>
              {showStudentNav && (
                <button
                  type="button"
                  onClick={() => onChangeStudent(-1)}
                  disabled={students.length <= 1}
                  className="btn btn-ghost btn-circle disabled:opacity-20"
                  aria-label="Previous student"
                >
                  <IoChevronBack className="w-6 h-6" />
                </button>
              )}

              <div className="px-2">
                {title ? (
                  <span className="text-xl font-black tracking-tight leading-none max-w-[240px] truncate block">
                    {title}
                  </span>
                ) : selectedStudent ? (
                  <span className="text-xl font-black tracking-tight leading-none max-w-[200px] truncate block">
                    {selectedStudent.name}
                  </span>
                ) : (
                  <img
                    src={logo}
                    alt="EdLog"
                    className="h-8 w-auto object-contain rounded-lg"
                  />
                )}
              </div>

              {showStudentNav && (
                <button
                  type="button"
                  onClick={() => onChangeStudent(1)}
                  disabled={students.length <= 1}
                  className="btn btn-ghost btn-circle disabled:opacity-20"
                  aria-label="Next student"
                >
                  <IoChevronForward className="w-6 h-6" />
                </button>
              )}
            </>
          )}
        </div>

        <div className="w-10 flex items-center justify-end">
          <label className="swap swap-rotate">
            <input
              type="checkbox"
              className="theme-controller"
              value="dark"
              aria-label="Toggle dark mode"
            />
            <IoSunnyOutline className="swap-off w-6 h-6" />
            <IoMoonOutline className="swap-on w-6 h-6" />
          </label>
        </div>
      </div>
    </div>
  );
}
