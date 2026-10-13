import { useMemo, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SetupError } from "@/components/SetupError";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { Workspace } from "@/components/Workspace";
import { OverviewPanel } from "@/components/OverviewPanel";
import { StudentsPanel } from "@/components/StudentsPanel";
import { CalendarPanel } from "@/components/CalendarPanel";
import { ProfilePanel } from "@/components/ProfilePanel";
import { SessionModal } from "@/components/SessionModal";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useStudents } from "@/hooks/useStudents";
import { MONTHS, generateDateKey, getDaysInMonth } from "@/lib/date";
import {
  addStudent,
  deleteStudent,
  updateStudent,
  reorderStudents,
} from "@/services/students";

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
    [students],
  );
  const hiddenStudents = useMemo(
    () => students.filter((s) => s.hidden),
    [students],
  );

  const activeStudentId =
    selectedStudentId && visibleStudents.some((s) => s.id === selectedStudentId)
      ? selectedStudentId
      : visibleStudents[0]?.id || null;

  const selectedStudent = useMemo(
    () => (activeStudentId ? byId.get(activeStudentId) : null),
    [byId, activeStudentId],
  );

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());

  // UI State
  const [activeTab, setActiveTab] = useState("calendar");
  const [newStudentName, setNewStudentName] = useState("");
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editName, setEditName] = useState("");
  const [overviewDrafts, setOverviewDrafts] = useState({});
  const [overviewNotesDrafts, setOverviewNotesDrafts] = useState({});

  // Todo/Notes State
  const [todoText, setTodoText] = useState("");
  const [isTodoDirty, setIsTodoDirty] = useState(false);

  const todoValue = isTodoDirty ? todoText : selectedStudent?.todo || "";

  const [pendingActions, setPendingActions] = useState(0);
  const [actionError, setActionError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const busy = pendingActions > 0;
  const runAction = async (action) => {
    setPendingActions((count) => count + 1);
    setActionError("");
    try {
      await action();
      return true;
    } catch (err) {
      setActionError(err?.message || "Something went wrong. Please try again.");
      return false;
    } finally {
      setPendingActions((count) => count - 1);
    }
  };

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
      new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1),
    );

  const changeStudent = (delta) => {
    if (!visibleStudents.length) return;
    const currentIndex = visibleStudents.findIndex(
      (s) => s.id === activeStudentId,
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
    const fullOrder = [
      ...orderedVisibleIds,
      ...hiddenStudents.map((s) => s.id),
    ];
    applyLocalOrder(fullOrder);

    if (!user) return;
    runAction(() => reorderStudents(user.uid, fullOrder));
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
      const studentDraft =
        prev[studentId]?.[monthKey] || getOverviewValues(byId.get(studentId));
      const nextValues = Array.from(
        { length: 16 },
        (_, i) => studentDraft[i] ?? "",
      );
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

  const handleOverviewCommit = async (student, noteOverride) => {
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
      [monthKey]: noteOverride ?? getOverviewNote(student),
    };

    const nextSessions = { ...(student.sessions || {}) };
    const uniqueDays = Array.from(
      new Set(
        normalized
          .filter(Boolean)
          .map((value) => Number.parseInt(value, 10))
          .filter((value) => Number.isFinite(value)),
      ),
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

    if (!modalData.taught && !modalData.topic.trim() && !modalData.feePaid) {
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
  if (error) return <SetupError error={error} />;
  if (!user)
    return (
      <WelcomeScreen
        onLogin={() => runAction(login)}
        busy={busy}
        error={actionError}
      />
    );

  const monthLabel =
    MONTHS[currentDate.getMonth()] + " " + currentDate.getFullYear();
  const requestDelete = (id) =>
    setConfirmation({
      title: "Delete " + (byId.get(id)?.name || "this student") + "?",
      description:
        "This permanently removes their classes, payment records, and notes. You can hide the student instead to keep their records.",
      action: () => handleDeleteStudent(id),
    });

  return (
    <Workspace
      user={user}
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      studentCount={visibleStudents.length}
    >
      {actionError && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"
        >
          <AlertCircle className="size-4 shrink-0 text-destructive" />
          <p className="flex-1 break-words">{actionError}</p>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss error"
            onClick={() => setActionError("")}
          >
            <X />
          </Button>
        </div>
      )}
      {activeTab === "overview" && (
        <OverviewPanel
          students={visibleStudents}
          monthLabel={monthLabel}
          currentDate={currentDate}
          onChangeMonth={changeMonth}
          onAdd={() => setActiveTab("students")}
          onSelect={selectStudent}
          getValues={getOverviewValues}
          getNote={getOverviewNote}
          onCellChange={handleOverviewCellChange}
          onNoteChange={handleOverviewNoteChange}
          onCommit={(student) => runAction(() => handleOverviewCommit(student))}
          onClearNote={(student) => {
            handleOverviewNoteChange(student.id, "");
            runAction(() => handleOverviewCommit(student, ""));
          }}
        />
      )}
      {activeTab === "students" && (
        <StudentsPanel
          students={visibleStudents}
          hiddenStudents={hiddenStudents}
          activeStudentId={activeStudentId}
          onSelect={selectStudent}
          onReorder={handleReorder}
          name={newStudentName}
          setName={setNewStudentName}
          onAdd={() => runAction(handleAddStudent)}
          editingId={editingStudentId}
          editName={editName}
          setEditName={setEditName}
          onStartEdit={handleStartEditing}
          onSaveEdit={(event) => runAction(() => handleSaveEditing(event))}
          onCancelEdit={handleCancelEditing}
          onHide={(id) => runAction(() => handleHideStudent(id))}
          onRestore={(id) => runAction(() => handleUnhideStudent(id))}
          onDelete={requestDelete}
          busy={busy}
        />
      )}
      {activeTab === "calendar" && (
        <CalendarPanel
          student={selectedStudent}
          students={visibleStudents}
          currentDate={currentDate}
          monthLabel={monthLabel}
          count={monthlyStats.count}
          onSelect={selectStudent}
          onChangeStudent={changeStudent}
          onChangeMonth={changeMonth}
          onToday={() => setCurrentDate(new Date())}
          onDayClick={(day) => {
            setActionError("");
            handleDayClick(day);
          }}
          onAdd={() => setActiveTab("students")}
          notes={todoValue}
          notesDirty={isTodoDirty}
          onNotesChange={(next) => {
            setTodoText(next);
            setIsTodoDirty(true);
          }}
          onSaveNotes={() => runAction(handleSaveTodo)}
          onClearNotes={() =>
            setConfirmation({
              title: "Clear student notes?",
              description:
                "This clears the current note. Choose Save afterward to update the stored note.",
              action: () => {
                setTodoText("");
                setIsTodoDirty(true);
              },
            })
          }
          busy={busy}
        />
      )}
      {activeTab === "profile" && (
        <ProfilePanel
          user={user}
          onLogout={() => runAction(logout)}
          busy={busy}
        />
      )}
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
        onSave={() => runAction(handleSaveSession)}
        busy={busy}
        error={actionError}
      />
      <AlertDialog
        open={!!confirmation}
        onOpenChange={(open) => {
          if (!open && !busy) setConfirmation(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmation?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmation?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {actionError && (
            <p role="alert" className="text-sm text-destructive">
              {actionError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={async (event) => {
                event.preventDefault();
                if (await runAction(confirmation.action)) setConfirmation(null);
              }}
            >
              {busy ? "Working…" : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Workspace>
  );
}
