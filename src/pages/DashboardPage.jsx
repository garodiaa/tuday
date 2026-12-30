import { useEffect, useMemo, useState } from "react";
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
import { useOnline } from "@/hooks/useOnline";
import { SyncStatus } from "@/components/SyncStatus";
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
  const [newTeachingTime, setNewTeachingTime] = useState("");
  const [editTeachingTime, setEditTeachingTime] = useState("");
  const [newTeachingDays, setNewTeachingDays] = useState([]);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editTeachingDays, setEditTeachingDays] = useState([]);
  const [overviewDrafts, setOverviewDrafts] = useState({});
  const [overviewNotesDrafts, setOverviewNotesDrafts] = useState({});

  // Todo/Notes State
  const online = useOnline();
  const [noteDrafts, setNoteDrafts] = useState({});
  const draftKey = user ? user.uid + "/" + activeStudentId : "";
  const todoValue = noteDrafts[draftKey] ?? selectedStudent?.todo ?? "";
  const isTodoDirty = todoValue !== (selectedStudent?.todo || "");
  const updateNoteDraft = (value) => setNoteDrafts((prev) => ({ ...prev, [draftKey]: value }));
  const [saved, setSaved] = useState(false);

  const [pendingActions, setPendingActions] = useState(0);
  const [actionError, setActionError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  // Kept apart from save errors: a slow sign-in can still succeed after its
  // timeout, and that message must not follow the user into the workspace.
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState("");
  const handleLogin = async () => {
    setSigningIn(true);
    setLoginError("");
    try {
      await login();
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setSigningIn(false);
    }
  };
  const handleLogout = async () => {
    await logout();
    setLoginError("");
  };
  const busy = pendingActions > 0;
  const runAction = async (action, { local = false } = {}) => {
    if (!local && !navigator.onLine) {
      setActionError("You’re offline. Reconnect and try saving again; your draft is still here.");
      return false;
    }
    setPendingActions((count) => count + 1);
    setActionError("");
    try {
      await action();
      if (!local) setSaved(true);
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

  const [sessionOriginal, setSessionOriginal] = useState(null);
  const sessionDirty = isModalOpen && JSON.stringify(modalData) !== JSON.stringify(sessionOriginal);
  const unsavedNotes = students.some((student) => {
    const value = noteDrafts[user?.uid + "/" + student.id];
    return value !== undefined && value !== (student.todo || "");
  });
  const unsavedOverview = students.some((student) =>
    Object.entries(overviewNotesDrafts[student.id] || {}).some(([month, text]) => text !== (student.overviewNotes?.[month] || "")) ||
    Object.entries(overviewDrafts[student.id] || {}).some(([month, values]) => JSON.stringify(values) !== JSON.stringify(student.overview?.[month] || []))
  );
  const hasUnsavedChanges = unsavedNotes || unsavedOverview || sessionDirty;
  useEffect(() => {
    if (!hasUnsavedChanges && !busy) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedChanges, busy]);

  const closeSession = () => {
    if (sessionDirty) {
      setConfirmation({
        title: "Discard class changes?",
        description: "Your changes haven’t been saved. Keep editing to finish this entry.",
        cancelLabel: "Keep editing", confirmLabel: "Discard changes", local: true,
        action: () => setIsModalOpen(false),
      });
    } else setIsModalOpen(false);
  };

  const selectStudent = (id) => {
    setSelectedStudentId(id);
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
    const docRef = await addStudent(user.uid, newStudentName, newTeachingDays, newTeachingTime);
    setNewTeachingDays([]);
    setNewTeachingTime("");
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
    setEditTeachingDays(student.teachingDays || []);
    setEditTeachingTime(student.teachingTime || "");
  };

  const handleSaveEditing = async (e) => {
    e.stopPropagation();
    if (!user || !editName.trim()) return;

    await updateStudent(user.uid, editingStudentId, { name: editName, teachingDays: editTeachingDays, teachingTime: editTeachingTime });
    setEditingStudentId(null);
    setEditName("");
  };

  const handleCancelEditing = (e) => {
    e?.stopPropagation();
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

    const entry = {
      dateKey,
      taught: !!session.taught,
      topic: session.topic || "",
      feePaid: !!session.feePaid,
      paymentAmount: session.paymentAmount == null ? "" : String(session.paymentAmount),
    };
    setModalData(entry);
    setSessionOriginal(entry);
    setIsModalOpen(true);
  };

  const handleSaveSession = async () => {
    if (!selectedStudent || !user || !modalData.dateKey) return;

    const amount = modalData.paymentAmount ?? "";
    if (modalData.feePaid && amount !== "" && (!Number.isFinite(Number(amount)) || Number(amount) < 0 || !/^\d+(\.\d{1,2})?$/.test(amount))) {
      throw new Error("Enter a valid payment amount with up to two decimal places.");
    }
    const updatedSessions = {
      ...(selectedStudent.sessions || {}),
      [modalData.dateKey]: {
        taught: modalData.taught,
        topic: modalData.topic,
        feePaid: modalData.feePaid,
        ...(modalData.feePaid && amount !== "" ? { paymentAmount: Number(amount) } : {}),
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
    const key = draftKey;
    const value = todoValue;
    await updateStudent(user.uid, selectedStudent.id, { todo: value });
    setNoteDrafts((prev) => {
      if (prev[key] !== value) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  if (loading) return <LoadingScreen />;
  if (error) return <SetupError error={error} onLogout={user ? () => runAction(handleLogout, { local: true }) : undefined} />;
  if (!user)
    return (
      <WelcomeScreen
        onLogin={handleLogin}
        busy={signingIn}
        error={loginError}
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
      syncStatus={<SyncStatus iconOnly online={online} busy={busy} dirty={hasUnsavedChanges} error={actionError} saved={saved} />}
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
          teachingTime={newTeachingTime}
          setTeachingTime={setNewTeachingTime}
          editTeachingTime={editTeachingTime}
          setEditTeachingTime={setEditTeachingTime}
          teachingDays={newTeachingDays}
          setTeachingDays={setNewTeachingDays}
          editTeachingDays={editTeachingDays}
          setEditTeachingDays={setEditTeachingDays}
          setName={setNewStudentName}
          onAdd={() => runAction(handleAddStudent)}
          error={actionError}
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
          onToday={() => setCurrentDate(new Date())}
          student={selectedStudent}
          students={visibleStudents}
          currentDate={currentDate}
          monthLabel={monthLabel}
          count={monthlyStats.count}
          onSelect={selectStudent}
          onChangeStudent={changeStudent}
          onChangeMonth={changeMonth}
          onDayClick={(day) => {
            setActionError("");
            handleDayClick(day);
          }}
          onAdd={() => setActiveTab("students")}
          notes={todoValue}
          notesDirty={isTodoDirty}
          online={online}
          error={actionError}
          onNotesChange={updateNoteDraft}
          onSaveNotes={() => runAction(handleSaveTodo)}
          onClearNotes={() =>
            setConfirmation({
              title: "Clear student notes?",
              local: true,
              description:
                "This clears the current note. Choose Save afterward to update the stored note.",
              action: () => {
                updateNoteDraft("");
              },
            })
          }
          busy={busy}
        />
      )}
      {activeTab === "profile" && (
        <ProfilePanel
          user={user}
          online={online}
          syncBusy={busy}
          dirty={hasUnsavedChanges}
          saveError={actionError}
          saved={saved}
          studentCount={visibleStudents.length}
          onLogout={() => {
            const signOut = async () => {
              await handleLogout();
              setNoteDrafts({}); setOverviewDrafts({}); setOverviewNotesDrafts({});
              setSelectedStudentId(null); setSaved(false);
            };
            if (hasUnsavedChanges) setConfirmation({ title: "Sign out without saving?", description: "Unsaved drafts will be discarded. Stay here to save your changes first.", cancelLabel: "Stay here", confirmLabel: "Discard and sign out", local: true, action: signOut });
            else runAction(signOut, { local: true });
          }}
          busy={busy}
        />
      )}
      <SessionModal
        open={isModalOpen}
        data={modalData}
        onClose={closeSession}
        online={online}
        onToggleTaught={() =>
          setModalData((prev) => ({ ...prev, taught: !prev.taught }))
        }
        onToggleFee={() =>
          setModalData((prev) => ({ ...prev, feePaid: !prev.feePaid }))
        }
        onChangeAmount={(paymentAmount) => setModalData((prev) => ({ ...prev, paymentAmount }))}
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
            <AlertDialogCancel disabled={busy}>{confirmation?.cancelLabel || "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={async (event) => {
                event.preventDefault();
                if (await runAction(confirmation.action, { local: confirmation.local })) setConfirmation(null);
              }}
            >
              {busy ? "Working…" : confirmation?.confirmLabel || "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Workspace>
  );
}
