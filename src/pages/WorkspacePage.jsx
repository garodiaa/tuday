import { useEffect, useMemo, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SetupError } from "@/components/SetupError";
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
import { useStudents } from "@/hooks/useStudents";
import { MONTHS, generateDateKey } from "@/lib/date";
import { cleanDay, editDraft, getMonthKey, getSessionChanges, getValues, isDraftDirty, settleDraft } from "@/lib/overview";
import {
  addStudent,
  deleteStudent,
  updateStudent,
  updateStudentFields,
  ensureAllSynced,
  reorderStudents,
} from "@/services/students";

export default function WorkspacePage({ user, logout, activeTab, setActiveTab }) {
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
    Object.values(overviewDrafts[student.id] || {}).some(isDraftDirty)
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

  const getOverviewValues = (student) => {
    const monthKey = getMonthKey(currentDate);
    return getValues(student, monthKey, overviewDrafts[student.id]?.[monthKey]);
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
    const monthKey = getMonthKey(currentDate);
    const day = cleanDay(value, monthKey);
    if (day === null) return;
    setOverviewDrafts((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [monthKey]: editDraft(byId.get(studentId), monthKey, prev[studentId]?.[monthKey], index, day),
      },
    }));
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

  const handleOverviewCommit = (student, note = getOverviewNote(student)) => {
    const monthKey = getMonthKey(currentDate);
    const draft = overviewDrafts[student.id]?.[monthKey];
    const changes = getSessionChanges(student, monthKey, draft);
    if (note !== (student.overviewNotes?.[monthKey] ?? "")) changes.push([["overviewNotes", monthKey], note]);

    const settle = () => {
      setOverviewDrafts((prev) => draft ? {
        ...prev,
        [student.id]: { ...prev[student.id], [monthKey]: settleDraft(prev[student.id]?.[monthKey], draft) },
      } : prev);
      setOverviewNotesDrafts((prev) => {
        if (prev[student.id]?.[monthKey] !== note) return prev;
        const notes = { ...prev[student.id] };
        delete notes[monthKey];
        return { ...prev, [student.id]: notes };
      });
    };
    // Leaving a cell without changing anything is not a save.
    if (!changes.length) return settle();
    runAction(async () => {
      await updateStudentFields(user.uid, student.id, changes);
      settle();
    });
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
    const isEmpty = !modalData.taught && !modalData.topic.trim() && !modalData.feePaid;
    const entry = {
      taught: modalData.taught,
      topic: modalData.topic,
      feePaid: modalData.feePaid,
      ...(modalData.feePaid && amount !== "" ? { paymentAmount: Number(amount) } : {}),
    };

    await updateStudentFields(user.uid, selectedStudent.id, [
      [["sessions", modalData.dateKey], isEmpty ? undefined : entry],
    ]);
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

  const signOut = async () => {
    await ensureAllSynced();
    await logout();
  };

  if (studentsLoading) return <LoadingScreen />;
  if (studentsError) return <SetupError error={studentsError} notice={actionError} onLogout={() => runAction(signOut, { local: true })} />;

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
          onCommit={(student) => handleOverviewCommit(student)}
          onClearNote={(student) => {
            handleOverviewNoteChange(student.id, "");
            handleOverviewCommit(student, "");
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
