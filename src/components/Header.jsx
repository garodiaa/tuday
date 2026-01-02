import { ChevronDown, ChevronLeft, ChevronRight, Menu } from "lucide-react";

export function Header({
  students,
  selectedStudent,
  selectedStudentId,
  onOpenSidebar,
  onChangeStudent,
  isDropdownOpen,
  setIsDropdownOpen,
  onSelectStudent,
}) {
  return (
    <div className="bg-base-100 sticky top-0 z-20 border-b border-base-200">
      <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="btn btn-ghost btn-circle"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeStudent(-1)}
            disabled={students.length <= 1}
            className="btn btn-ghost btn-circle disabled:opacity-20"
            aria-label="Previous student"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2"
              aria-haspopup="menu"
              aria-expanded={isDropdownOpen}
            >
              <span className="text-xl font-black tracking-tight leading-none max-w-[200px] truncate">
                {selectedStudent ? selectedStudent.name : "EdLog"}
              </span>
              <ChevronDown className="w-4 h-4 opacity-60" />
            </button>

            {isDropdownOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-30 cursor-default"
                  aria-label="Close dropdown"
                  onClick={() => setIsDropdownOpen(false)}
                />
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-56 rounded-2xl bg-base-100 shadow-xl border border-base-200 z-40 py-2 max-h-80 overflow-y-auto">
                  {students.length === 0 ? (
                    <div className="px-4 py-3 text-sm opacity-60">
                      No students yet
                    </div>
                  ) : (
                    students.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          onSelectStudent(s.id);
                          setIsDropdownOpen(false);
                        }}
                        className={`w-full text-left px-5 py-3 text-sm font-semibold hover:bg-base-200/60 transition-colors ${
                          selectedStudentId === s.id
                            ? "text-primary bg-base-200/60"
                            : ""
                        }`}
                      >
                        {s.name}
                      </button>
                    ))
                  )}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onChangeStudent(1)}
            disabled={students.length <= 1}
            className="btn btn-ghost btn-circle disabled:opacity-20"
            aria-label="Next student"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        <div className="w-10" />
      </div>
    </div>
  );
}
