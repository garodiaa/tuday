import { useMemo, useState } from "react";
import {
  IoChevronBack,
  IoChevronForward,
  IoPeopleOutline,
  IoAdd,
  IoTrashOutline,
  IoPencilOutline,
  IoCheckmark,
  IoClose,
  IoLogoGoogle,
  IoLogOutOutline,
  IoEyeOutline,
  IoEyeOffOutline,
} from "react-icons/io5";
import { CiEraser } from "react-icons/ci";
import { LoadingScreen } from "../components/LoadingScreen";
import { Header } from "../components/Header";
import { BottomNav } from "../components/BottomNav";
import { CalendarGrid } from "../components/CalendarGrid";
import { NotesCard } from "../components/NotesCard";
import { SessionModal } from "../components/SessionModal";
import { SortableStudentList } from "../components/SortableStudentList";
import { useAuth } from "../hooks/useAuth";
import { useStudents } from "../hooks/useStudents";
import { MONTHS, generateDateKey, getDaysInMonth } from "../lib/date";
import {
  addStudent,
  deleteStudent,
  updateStudent,
  reorderStudents,
} from "../services/students";
import logo from "../assets/logo.png";

export default function DashboardPage() {
  const {
    user,
    loading: authLoading,
    error: authError,
    login,
    logout,
  } = useAuth();
  const {
    students,
    loading: studentsLoading,
    error: studentsError,
    byId,
    applyLocalOrder,
  } = useStudents(user);

  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const visibleStudents = useMemo(
    () => students.filter((s) => !s.hidden),
    [students]
  );
  const hiddenStudents = useMemo(
    () => students.filter((s) => s.hidden),
    [students]
  );

  const activeStudentId =
    selectedStudentId && visibleStudents.some((s) => s.id === selectedStudentId)
      ? selectedStudentId
      : visibleStudents[0]?.id || null;

  const selectedStudent = useMemo(
    () => (activeStudentId ? byId.get(activeStudentId) : null),
    [byId, activeStudentId]
  );

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());

  // UI State
  const [activeTab, setActiveTab] = useState("overview");
  const [newStudentName, setNewStudentName] = useState("");
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editName, setEditName] = useState("");
  const [overviewDrafts, setOverviewDrafts] = useState({});
  const [overviewNotesDrafts, setOverviewNotesDrafts] = useState({});

  // Todo/Notes State
  const [todoText, setTodoText] = useState("");
  const [isTodoDirty, setIsTodoDirty] = useState(false);

  const todoValue = isTodoDirty ? todoText : selectedStudent?.todo || "";

  const nameColors = [
    "text-primary",
    "text-secondary",
    "text-accent",
    "text-info",
    "text-success",
    "text-warning",
    "text-error",
  ];

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState({
    dateKey: "",
    taught: false,
    topic: "",
    feePaid: false,
  });

  const selectStudent = (id) => {
    setSelectedStudentId(id);
    setIsTodoDirty(false);
    setTodoText("");
    setActiveTab("calendar");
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
    if (!visibleStudents.length) return;
    const currentIndex = visibleStudents.findIndex(
      (s) => s.id === activeStudentId
    );
    let newIndex = currentIndex + delta;
    if (newIndex < 0) newIndex = visibleStudents.length - 1;
    if (newIndex >= visibleStudents.length) newIndex = 0;
    selectStudent(visibleStudents[newIndex].id);
  };

  const handleAddStudent = async () => {
    if (!newStudentName.trim() || !user) return;
    const docRef = await addStudent(user.uid, newStudentName);
    setNewStudentName("");
    selectStudent(docRef.id);
  };

  const handleDeleteStudent = async (studentId) => {
    if (!user) return;
    if (!window.confirm("Delete this student?")) return;

    await deleteStudent(user.uid, studentId);
    if (activeStudentId === studentId) setSelectedStudentId(null);
  };

  const handleHideStudent = async (studentId) => {
    if (!user) return;
    await updateStudent(user.uid, studentId, { hidden: true });
    if (activeStudentId === studentId) setSelectedStudentId(null);
  };

  const handleUnhideStudent = async (studentId) => {
    if (!user) return;
    await updateStudent(user.uid, studentId, { hidden: false });
  };

  const handleReorder = (orderedVisibleIds) => {
    const fullOrder = [...orderedVisibleIds, ...hiddenStudents.map((s) => s.id)];
    applyLocalOrder(fullOrder);

    if (!user) return;
    reorderStudents(user.uid, fullOrder).catch((err) =>
      console.error("Failed to save student order", err)
    );
  };

  const getMonthKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

  const getSessionDaysForMonth = (student) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const sessions = student?.sessions || {};

    const days = Object.entries(sessions)
      .filter(([key, session]) => {
        const [y, m] = key.split("-").map(Number);
        return y === year && m === month && session?.taught;
      })
      .map(([key]) => Number(key.split("-")[2]))
      .filter((day) => Number.isFinite(day))
      .sort((a, b) => a - b);

    return Array.from(new Set(days));
  };

  const getOverviewValues = (student) => {
    const monthKey = getMonthKey(currentDate);
    const draft = overviewDrafts?.[student.id]?.[monthKey];
    if (draft) return Array.from({ length: 16 }, (_, i) => draft[i] ?? "");

    const sessionDays = getSessionDaysForMonth(student);
    const values = sessionDays.map((day) => String(day)).slice(0, 16);
    return Array.from({ length: 16 }, (_, i) => values[i] ?? "");
  };

  const getOverviewNote = (student) => {
    const monthKey = getMonthKey(currentDate);
    return (
      overviewNotesDrafts?.[student.id]?.[monthKey] ??
      student?.overviewNotes?.[monthKey] ??
      ""
    );
  };

  const handleOverviewCellChange = (studentId, index, value) => {
    const cleaned = value.replace(/[^\d]/g, "");
    let next = cleaned.slice(0, 2);
    if (next && (Number(next) < 1 || Number(next) > 31)) return;

    const monthKey = getMonthKey(currentDate);
    setOverviewDrafts((prev) => {
      const studentDraft = prev[studentId]?.[monthKey] || [];
      const nextValues = Array.from({ length: 16 }, (_, i) => studentDraft[i] ?? "");
      nextValues[index] = next;
      return {
        ...prev,
        [studentId]: {
          ...(prev[studentId] || {}),
          [monthKey]: nextValues,
        },
      };
    });
  };

  const handleOverviewNoteChange = (studentId, value) => {
    const monthKey = getMonthKey(currentDate);
    setOverviewNotesDrafts((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [monthKey]: value,
      },
    }));
  };

  const handleOverviewCommit = async (student) => {
    if (!user) return;
    const monthKey = getMonthKey(currentDate);
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);

    const draftValues = getOverviewValues(student);
    const normalized = draftValues.map((value) => {
      const parsed = Number.parseInt(value, 10);
      if (!Number.isFinite(parsed)) return "";
      if (parsed < 1 || parsed > daysInMonth) return "";
      return String(parsed);
    });

    const nextOverview = {
      ...(student.overview || {}),
      [monthKey]: normalized,
    };

    const nextNotes = {
      ...(student.overviewNotes || {}),
      [monthKey]: getOverviewNote(student),
    };

    const nextSessions = { ...(student.sessions || {}) };
    const uniqueDays = Array.from(
      new Set(
        normalized
          .filter(Boolean)
          .map((value) => Number.parseInt(value, 10))
          .filter((value) => Number.isFinite(value))
      )
    );

    uniqueDays.forEach((day) => {
      const dateKey = generateDateKey(year, month, day);
      const prev = nextSessions[dateKey] || {};
      nextSessions[dateKey] = { ...prev, taught: true };
    });

    await updateStudent(user.uid, student.id, {
      overview: nextOverview,
      overviewNotes: nextNotes,
      sessions: nextSessions,
    });

    setOverviewDrafts((prev) => ({
      ...prev,
      [student.id]: {
        ...(prev[student.id] || {}),
        [monthKey]: normalized,
      },
    }));
  };

  const handleStartEditing = (student, e) => {
    e.stopPropagation();
    setEditingStudentId(student.id);
    setEditName(student.name);
  };

  const handleSaveEditing = async (e) => {
    e.stopPropagation();
    if (!user || !editName.trim()) return;

    await updateStudent(user.uid, editingStudentId, { name: editName });
    setEditingStudentId(null);
    setEditName("");
  };

  const handleCancelEditing = (e) => {
    e.stopPropagation();
    setEditingStudentId(null);
    setEditName("");
  };

  const handleDayClick = (day) => {
    if (!selectedStudent) return;
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const dateKey = generateDateKey(year, month, day);
    const session = selectedStudent.sessions?.[dateKey] || {
      taught: false,
      topic: "",
      feePaid: false,
    };

    setModalData({
      dateKey,
      taught: !!session.taught,
      topic: session.topic || "",
      feePaid: !!session.feePaid,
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
        feePaid: modalData.feePaid,
      },
    };

    if (
      !modalData.taught &&
      !modalData.topic.trim() &&
      !modalData.feePaid
    ) {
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
                  <b>Get started</b>, then enable <b>Google</b> sign-in.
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
      {user && (
        <Header
          students={visibleStudents}
          selectedStudent={selectedStudent}
          onChangeStudent={changeStudent}
          title={
            activeTab === "overview"
              ? `${MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`
              : undefined
          }
          showStudentNav={activeTab !== "overview"}
          showMonthNav={activeTab === "overview"}
          monthLabel={`${MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`}
          onPrevMonth={() => changeMonth(-1)}
          onNextMonth={() => changeMonth(1)}
        />
      )}

      <main className="flex-1 overflow-y-auto px-4 py-4 pb-28">
        <div
          key={activeTab}
          className="max-w-lg mx-auto w-full space-y-5 animate-fade-in-up"
        >
          {activeTab === "profile" ? (
            <div className="card bg-base-100 shadow-sm">
              <div className="card-body p-6 text-center">
                <h2 className="card-title justify-center text-2xl mb-6">
                  Profile
                </h2>
                {user ? (
                  <div className="flex flex-col items-center gap-4">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName}
                        className="w-24 h-24 rounded-full border-4 border-base-200"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-base-200 flex items-center justify-center text-4xl font-bold opacity-40">
                        {user.displayName?.[0] || user.email?.[0] || "?"}
                      </div>
                    )}
                    <div>
                      <div className="font-bold text-lg">
                        {user.displayName || "User"}
                      </div>
                      <div className="text-sm opacity-60">{user.email}</div>
                    </div>
                    <button
                      onClick={logout}
                      className="btn btn-outline btn-error mt-4"
                    >
                      <IoLogOutOutline className="w-5 h-5" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4 py-8">
                    <p className="opacity-70 mb-4">
                      Sign in to sync your data across devices.
                    </p>
                    <button
                      onClick={login}
                      className="btn btn-primary btn-wide"
                    >
                      <IoLogoGoogle className="w-5 h-5" />
                      Sign in with Google
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : !user ? (
            <div className="flex flex-col items-center justify-center py-20 text-center opacity-70">
              <img src={logo} alt="EdLog" className="w-24 h-24 object-contain mb-6 rounded-2xl" />
              <h2 className="text-2xl font-black opacity-90">Welcome</h2>
              <p className="mt-2 text-sm mb-8">
                Please sign in to access your dashboard.
              </p>
              <button onClick={login} className="btn btn-primary">
                <IoLogoGoogle className="w-5 h-5 mr-2" />
                Sign in with Google
              </button>
            </div>
          ) : activeTab === "overview" ? (
            <div className="space-y-6">
              <div className="space-y-6">
                {visibleStudents.map((student, index) => {
                  const values = getOverviewValues(student);
                  const noteValue = getOverviewNote(student);
                  const nameColor = nameColors[index % nameColors.length];

                  return (
                    <div key={student.id} className="card bg-base-100 shadow-sm">
                      <div className="card-body p-5 space-y-1">
                        <div className={`text-base font-semibold ${nameColor}`}>
                          {student.name}
                        </div>

                        <div className="overflow-hidden rounded-xl border border-base-200">
                          <table className="w-full border-collapse text-center">
                            <tbody>
                              {Array.from({ length: 4 }, (_, row) => (
                                <tr key={`${student.id}-row-${row}`}>
                                  {Array.from({ length: 4 }, (_, col) => {
                                    const index = row * 4 + col;
                                    return (
                                      <td
                                        key={`${student.id}-${index}`}
                                        className="border border-base-300 p-0"
                                      >
                                        <input
                                          value={values[index]}
                                          onChange={(e) =>
                                            handleOverviewCellChange(
                                              student.id,
                                              index,
                                              e.target.value
                                            )
                                          }
                                          onBlur={() => handleOverviewCommit(student)}
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                              e.preventDefault();
                                              handleOverviewCommit(student);
                                            }
                                          }}
                                          inputMode="numeric"
                                          placeholder=""
                                          className="w-full h-10 text-center text-base font-semibold bg-transparent focus:outline-none"
                                          aria-label={`Date entry ${index + 1} for ${student.name}`}
                                        />
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={noteValue}
                            onChange={(e) =>
                              handleOverviewNoteChange(student.id, e.target.value)
                            }
                            onBlur={() => handleOverviewCommit(student)}
                            placeholder="Note or reminder..."
                            className="input input-bordered w-full focus-within:outline-none"
                            aria-label={`Note for ${student.name}`}
                          />
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm h-10 px-3"
                            aria-label={`Clear note for ${student.name}`}
                            onClick={() => {
                              handleOverviewNoteChange(student.id, "");
                              handleOverviewCommit(student);
                            }}
                          >
                            <CiEraser className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {visibleStudents.length === 0 && (
                  <div className="text-sm opacity-60 text-center py-4">
                    No active students yet. Add one from the Students tab.
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === "students" ? (
            <div className="space-y-6">
              <div className="card bg-base-100 shadow-sm">
                <div className="card-body p-5">
                  <h2 className="card-title text-lg mb-4">Add Student</h2>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAddStudent();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
                      placeholder="New student name..."
                      className="input input-bordered w-full focus:outline-none"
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
                </div>
              </div>

              <div className="card bg-base-100 shadow-sm">
                <div className="card-body p-5">
                  <h2 className="card-title text-lg mb-4">Your Students</h2>
                  <SortableStudentList
                    students={visibleStudents}
                    activeStudentId={activeStudentId}
                    onSelect={(id) => !editingStudentId && selectStudent(id)}
                    onReorder={handleReorder}
                    emptyMessage="No students yet. Add one above!"
                    renderItem={(s) =>
                      editingStudentId === s.id ? (
                        <div
                          className="flex items-center gap-2 flex-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="input input-sm input-bordered w-full h-8 flex-1 focus-within:border-none"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSaveEditing(e);
                              if (e.key === "Escape") handleCancelEditing(e);
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <div className="flex gap-1 shrink-0">
                            <button
                              onClick={handleSaveEditing}
                              className="btn btn-xs btn-circle btn-primary"
                            >
                              <IoCheckmark className="w-3 h-3" />
                            </button>
                            <button
                              onClick={handleCancelEditing}
                              className="btn btn-xs btn-circle btn-ghost"
                            >
                              <IoClose className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <span className="font-semibold truncate flex-1">
                            {s.name}
                          </span>
                          <div className="flex gap-0.5 items-center">
                            <button
                              type="button"
                              className="btn btn-ghost btn-circle btn-sm opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                              aria-label="Edit student"
                              onClick={(e) => handleStartEditing(s, e)}
                            >
                              <IoPencilOutline className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-circle btn-sm opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                              aria-label="Hide student"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleHideStudent(s.id);
                              }}
                            >
                              <IoEyeOffOutline className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-circle btn-sm opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                              aria-label="Delete student"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteStudent(s.id);
                              }}
                            >
                              <IoTrashOutline className="w-4 h-4" />
                            </button>
                          </div>
                        </>
                      )
                    }
                  />
                </div>
              </div>

              {hiddenStudents.length > 0 && (
                <div className="card bg-base-100 shadow-sm">
                  <div className="card-body p-5">
                    <h2 className="card-title text-lg">Hidden Students</h2>
                    <p className="text-xs opacity-60 mb-3">
                      Hidden students stay off your dashboard, but their
                      sessions and notes are kept safe.
                    </p>
                    <div className="space-y-2">
                      {hiddenStudents.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center justify-between p-3 rounded-2xl border border-base-200 bg-base-200/30"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <IoEyeOffOutline className="w-4 h-4 opacity-40 shrink-0" />
                            <span className="font-semibold truncate opacity-70">
                              {s.name}
                            </span>
                          </div>
                          <div className="flex gap-0.5 items-center">
                            <button
                              type="button"
                              className="btn btn-ghost btn-circle btn-sm"
                              aria-label={`Show ${s.name}`}
                              onClick={() => handleUnhideStudent(s.id)}
                            >
                              <IoEyeOutline className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-circle btn-sm"
                              aria-label={`Delete ${s.name}`}
                              onClick={() => handleDeleteStudent(s.id)}
                            >
                              <IoTrashOutline className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : !selectedStudent ? (
            <div className="flex flex-col items-center justify-center py-20 text-center opacity-70">
              <div className="w-24 h-24 bg-base-100 rounded-3xl flex items-center justify-center mb-6 shadow-sm">
                <IoPeopleOutline className="w-10 h-10 opacity-40" />
              </div>
              <h2 className="text-2xl font-black opacity-90">
                No Student Selected
              </h2>
              <p className="mt-2 text-sm">
                Go to the Students tab to add your first student.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("students")}
                className="btn btn-primary mt-8"
              >
                Manage Students
              </button>
            </div>
          ) : (
            <>
              <div
                key={`${activeStudentId}-${currentDate.getFullYear()}-${currentDate.getMonth()}`}
                className="space-y-5 animate-fade-in"
              >
                <div className="card bg-base-100 shadow-sm">
                  <div className="card-body p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => changeMonth(-1)}
                          className="btn btn-ghost btn-circle"
                          aria-label="Previous month"
                        >
                          <IoChevronBack className="w-5 h-5" />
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
                          <IoChevronForward className="w-5 h-5" />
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
              </div>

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

      {user && <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />}

      <SessionModal
        open={isModalOpen}
        data={modalData}
        onClose={() => setIsModalOpen(false)}
        onToggleTaught={() =>
          setModalData((prev) => ({ ...prev, taught: !prev.taught }))
        }
        onToggleFee={() =>
          setModalData((prev) => ({ ...prev, feePaid: !prev.feePaid }))
        }
        onChangeTopic={(topic) => setModalData((prev) => ({ ...prev, topic }))}
        onSave={handleSaveSession}
      />
    </div>
  );
}
