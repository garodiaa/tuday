import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { LoadingScreen } from "../components/LoadingScreen";
import { Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";
import { CalendarGrid } from "../components/CalendarGrid";
import { NotesCard } from "../components/NotesCard";
import { SessionModal } from "../components/SessionModal";
import { useAuth } from "../hooks/useAuth";
import { useStudents } from "../hooks/useStudents";
import { MONTHS, generateDateKey } from "../lib/date";
import { addStudent, deleteStudent, updateStudent } from "../services/students";

export default function DashboardPage() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const {
    students,
    loading: studentsLoading,
    error: studentsError,
    byId,
  } = useStudents(user);

  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const activeStudentId =
    selectedStudentId && byId.has(selectedStudentId)
      ? selectedStudentId
      : students[0]?.id || null;

  const selectedStudent = useMemo(
    () => (activeStudentId ? byId.get(activeStudentId) : null),
    [byId, activeStudentId]
  );

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());

  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [isStudentDropdownOpen, setIsStudentDropdownOpen] = useState(false);

  // Todo/Notes State
  const [todoText, setTodoText] = useState("");
  const [isTodoDirty, setIsTodoDirty] = useState(false);

  const todoValue = isTodoDirty ? todoText : selectedStudent?.todo || "";

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState({
    dateKey: "",
    taught: false,
    topic: "",
  });

  const selectStudent = (id) => {
    setSelectedStudentId(id);
    setIsStudentDropdownOpen(false);
    setIsTodoDirty(false);
    setTodoText("");
  };

  const monthlyStats = useMemo(() => {
    if (!selectedStudent?.sessions) return { count: 0 };
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const keys = Object.keys(selectedStudent.sessions).filter((key) => {
      const [y, m] = key.split("-").map(Number);
      return y === year && m === month + 1;
    });

    return {
      count: keys.filter((k) => selectedStudent.sessions[k].taught).length,
    };
  }, [selectedStudent, currentDate]);

  const loading = authLoading || studentsLoading;
  const error = authError || studentsError;

  const changeMonth = (delta) =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1)
    );

  const changeStudent = (delta) => {
    if (!students.length) return;
    const currentIndex = students.findIndex((s) => s.id === activeStudentId);
    let newIndex = currentIndex + delta;
    if (newIndex < 0) newIndex = students.length - 1;
    if (newIndex >= students.length) newIndex = 0;
    selectStudent(students[newIndex].id);
  };

  const handleAddStudent = async () => {
    if (!newStudentName.trim() || !user) return;
    const docRef = await addStudent(user.uid, newStudentName);
    setNewStudentName("");
    selectStudent(docRef.id);
    setIsSidebarOpen(false);
  };

  const handleDeleteStudent = async (studentId) => {
    if (!user) return;
    if (!window.confirm("Delete this student?")) return;

    await deleteStudent(user.uid, studentId);
    if (activeStudentId === studentId) setSelectedStudentId(null);
  };

  const handleDayClick = (day) => {
    if (!selectedStudent) return;
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const dateKey = generateDateKey(year, month, day);
    const session = selectedStudent.sessions?.[dateKey] || {
      taught: false,
      topic: "",
    };

    setModalData({
      dateKey,
      taught: !!session.taught,
      topic: session.topic || "",
    });
    setIsModalOpen(true);
  };

  const handleSaveSession = async () => {
    if (!selectedStudent || !user || !modalData.dateKey) return;

    const updatedSessions = {
      ...(selectedStudent.sessions || {}),
      [modalData.dateKey]: {
        taught: modalData.taught,
        topic: modalData.topic,
      },
    };

    if (!modalData.taught && !modalData.topic.trim()) {
      delete updatedSessions[modalData.dateKey];
    }

    await updateStudent(user.uid, selectedStudent.id, {
      sessions: updatedSessions,
    });
    setIsModalOpen(false);
  };

  const handleSaveTodo = async () => {
    if (!selectedStudent || !user) return;
    await updateStudent(user.uid, selectedStudent.id, { todo: todoText });
    setIsTodoDirty(false);
  };

  if (loading) return <LoadingScreen />;

  if (error) {
    const code = typeof error === "object" && error ? error.code : null;
    const message = String((error && error.message) || error);

    return (
      <div className="min-h-dvh grid place-items-center bg-base-200 p-6">
        <div className="max-w-md w-full card bg-base-100 border border-base-200">
          <div className="card-body">
            <h2 className="card-title">Setup required</h2>

            <p className="text-sm opacity-70">{message}</p>

            {code === "auth/configuration-not-found" ? (
              <div className="text-sm opacity-70 space-y-2">
                <p>
                  Firebase Authentication isn’t enabled for this project yet.
                </p>
                <p>
                  In Firebase Console: <b>Authentication</b> →{" "}
                  <b>Get started</b>, then enable <b>Anonymous</b> sign-in.
                </p>
                <p>
                  If it still fails: in Google Cloud Console enable the{" "}
                  <b>Identity Toolkit API</b> (or “Identity Platform”).
                </p>
              </div>
            ) : code === "permission-denied" ||
              /insufficient permissions/i.test(message) ? (
              <div className="text-sm opacity-70 space-y-2">
                <p>
                  Firestore is rejecting reads/writes due to Security Rules.
                </p>
                <p>
                  In Firebase Console: <b>Firestore Database</b> → <b>Rules</b>,
                  then publish rules that allow each signed-in user (including
                  anonymous) to access only their own data.
                </p>
                <pre className="text-xs bg-base-200/60 rounded-xl p-3 overflow-x-auto border border-base-200">
                  {`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/students/{studentId} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}`}
                </pre>
                <p>
                  If your data path is different, update{" "}
                  <span className="font-mono">VITE_FIRESTORE_BASE_PATH</span>
                  in <span className="font-mono">.env</span> to match.
                </p>
              </div>
            ) : (
              <p className="text-sm opacity-70">
                Ensure you have a local <span className="font-mono">.env</span>{" "}
                based on <span className="font-mono">.env.example</span>, then
                restart <span className="font-mono">npm run dev</span>.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-base-200 text-base-content flex flex-col overflow-hidden">
      <Header
        students={students}
        selectedStudent={selectedStudent}
        selectedStudentId={activeStudentId}
        onOpenSidebar={() => setIsSidebarOpen(true)}
        onChangeStudent={changeStudent}
        isDropdownOpen={isStudentDropdownOpen}
        setIsDropdownOpen={setIsStudentDropdownOpen}
        onSelectStudent={selectStudent}
      />

      <main className="flex-1 overflow-y-auto px-4 py-4 pb-28">
        <div className="max-w-lg mx-auto w-full space-y-5">
          {!selectedStudent ? (
            <div className="flex flex-col items-center justify-center py-20 text-center opacity-70">
              <div className="w-24 h-24 bg-base-100 rounded-3xl flex items-center justify-center mb-6 border border-base-200">
                <Users className="w-10 h-10 opacity-40" />
              </div>
              <h2 className="text-2xl font-black opacity-90">
                No Student Selected
              </h2>
              <p className="mt-2 text-sm">
                Open the menu to add your first student.
              </p>
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="btn btn-primary mt-8"
              >
                Add Student
              </button>
            </div>
          ) : (
            <>
              <div className="card bg-base-100 border border-base-200">
                <div className="card-body p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => changeMonth(-1)}
                        className="btn btn-ghost btn-circle"
                        aria-label="Previous month"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <div>
                        <div className="text-xl font-black leading-none">
                          {MONTHS[currentDate.getMonth()]}
                        </div>
                        <div className="text-xs font-bold opacity-60 mt-1 uppercase tracking-wider">
                          {currentDate.getFullYear()}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => changeMonth(1)}
                        className="btn btn-ghost btn-circle"
                        aria-label="Next month"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-4xl font-black text-primary leading-none">
                        {monthlyStats.count}
                      </div>
                      <div className="text-[10px] font-bold opacity-60 uppercase tracking-wider mt-1">
                        Days Taught
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <CalendarGrid
                currentDate={currentDate}
                selectedStudent={selectedStudent}
                onDayClick={handleDayClick}
              />

              <NotesCard
                value={todoValue}
                dirty={isTodoDirty}
                onChange={(next) => {
                  setTodoText(next);
                  setIsTodoDirty(true);
                }}
                onSave={handleSaveTodo}
                onClear={() => {
                  if (!window.confirm("Clear notes?")) return;
                  setTodoText("");
                  setIsTodoDirty(true);
                }}
              />
            </>
          )}
        </div>
      </main>

      <Sidebar
        open={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        students={students}
        selectedStudentId={activeStudentId}
        onSelectStudent={selectStudent}
        newStudentName={newStudentName}
        setNewStudentName={setNewStudentName}
        onAddStudent={handleAddStudent}
        onDeleteStudent={handleDeleteStudent}
      />

      <SessionModal
        open={isModalOpen}
        data={modalData}
        onClose={() => setIsModalOpen(false)}
        onToggleTaught={() =>
          setModalData((prev) => ({ ...prev, taught: !prev.taught }))
        }
        onChangeTopic={(topic) => setModalData((prev) => ({ ...prev, topic }))}
        onSave={handleSaveSession}
      />
    </div>
  );
}
