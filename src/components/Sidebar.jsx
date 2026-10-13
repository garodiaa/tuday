import { IoAdd, IoTrashOutline } from "react-icons/io5";
import logo from "../assets/logo.png";

export function Sidebar({
  open,
  onClose,
  students,
  selectedStudentId,
  onSelectStudent,
  newStudentName,
  setNewStudentName,
  onAddStudent,
  onDeleteStudent,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close sidebar"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 left-0 w-4/5 max-w-xs bg-base-100 shadow-2xl">
        <div className="p-6 bg-base-200/50 border-b border-base-200">
          <h2 className="text-xl font-black flex items-center gap-2">
            <img src={logo} alt="" className="w-8 h-8 object-contain" />
            Tuday
          </h2>
        </div>

        <div className="p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onAddStudent();
            }}
            className="flex gap-2 mb-6"
          >
            <input
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              placeholder="New student..."
              className="input input-bordered w-full"
            />
            <button
              type="submit"
              disabled={!newStudentName.trim()}
              className="btn btn-primary btn-square"
              aria-label="Add student"
            >
              <IoAdd className="w-5 h-5" />
            </button>
          </form>

          <h3 className="text-xs font-bold opacity-60 uppercase tracking-wider mb-3">
            Your Students
          </h3>

          <div className="space-y-2">
            {students.map((s) => (
              <div
                key={s.id}
                className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer border border-base-200 ${
                  selectedStudentId === s.id
                    ? "bg-base-200/60 text-primary"
                    : "hover:bg-base-200/40"
                }`}
                onClick={() => {
                  onSelectStudent(s.id);
                  onClose();
                }}
              >
                <span className="font-semibold truncate">{s.name}</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-circle btn-sm"
                  aria-label="Delete student"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteStudent(s.id);
                  }}
                >
                  <IoTrashOutline className="w-4 h-4" />
                </button>
              </div>
            ))}

            {students.length === 0 && (
              <div className="text-sm opacity-60">
                Add your first student above.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
