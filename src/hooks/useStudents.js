import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { db } from "../lib/firebase";
import { getEnvOrDefault } from "../lib/env";

function getStudentsCollectionRef(uid) {
  const basePath = getEnvOrDefault("VITE_FIRESTORE_BASE_PATH", "users");
  const segments = basePath.split("/").filter(Boolean);
  return collection(db, ...segments, uid, "students");
}

// Custom order wins once every student has one; until the first manual
// reorder, keep the previous newest-first behaviour.
function sortStudents(list) {
  const sorted = [...list];
  const allOrdered = sorted.every((s) => typeof s.order === "number");
  if (allOrdered) {
    sorted.sort((a, b) => a.order - b.order);
  } else {
    sorted.sort(
      (a, b) =>
        (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)
    );
  }
  return sorted;
}

export function useStudents(user) {
  const [snapshotState, setSnapshotState] = useState({ uid: null, students: [], loading: true, error: null });
  const { students, loading, error } = snapshotState;

  useEffect(() => {
    if (!user || !db) return;
    const q = query(getStudentsCollectionRef(user.uid));
    const timer = setTimeout(() => {
      setSnapshotState({ uid: user.uid, students: [], loading: false, error: new Error("Your records are taking too long to load. Check your connection and reload to retry.") });
    }, 15000);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        clearTimeout(timer);
        setSnapshotState({ uid: user.uid, students: sortStudents(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))), loading: false, error: null });
      },
      (err) => {
        clearTimeout(timer);
        setSnapshotState({ uid: user.uid, students: [], error: err, loading: false });
      }
    );

    return () => { clearTimeout(timer); unsubscribe(); };
  }, [user]);

  // Optimistic reorder so the list doesn't flash back while Firestore syncs.
  const applyLocalOrder = (orderedIds) => {
    setSnapshotState((prev) => {
      if (prev.uid !== user?.uid) return prev;
      const map = new Map(prev.students.map((s) => [s.id, s]));
      const arranged = orderedIds.map((id) => map.get(id)).filter(Boolean);
      const rest = prev.students.filter((s) => !orderedIds.includes(s.id));
      return { ...prev, students: [...arranged, ...rest] };
    });
  };

  const byId = useMemo(() => {
    const map = new Map();
    if (snapshotState.uid === user?.uid) for (const student of students) map.set(student.id, student);
    return map;
  }, [students, snapshotState.uid, user?.uid]);

  const matchingUser = snapshotState.uid === user?.uid;
  const effectiveStudents = user && db && matchingUser ? students : [];
  const effectiveLoading = user && db ? !matchingUser || loading : false;

  return {
    students: effectiveStudents,
    loading: effectiveLoading,
    error: matchingUser ? error : null,
    byId,
    applyLocalOrder,
  };
}
