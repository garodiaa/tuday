import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { db } from "../lib/firestore";
import { localRecordsReady, markLocalRecords } from "../lib/localRecords";
import { getEnvOrDefault } from "../lib/env";
import { timeoutError } from "../lib/errors";

const initialState = { uid: null, students: [], loading: true, error: null };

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
  const [snapshotState, setSnapshotState] = useState(initialState);
  const { students, loading, error } = snapshotState;

  useEffect(() => {
    if (!user || !db) return;
    const timer = setTimeout(() => {
      setSnapshotState({ uid: user.uid, students: [], loading: false, error: timeoutError("Your records are taking too long to load. Check your connection and reload to retry.") });
    }, 15000);

    let synced = false;
    let unsubscribe = null;
    let cancelled = false;
    const subscribe = () => {
      if (cancelled) return;
      markLocalRecords();
      unsubscribe = onSnapshot(
        query(getStudentsCollectionRef(user.uid)),
        // Without metadata events, an account with no students would never hear
        // that the server confirmed the empty list.
        { includeMetadataChanges: true },
        (snapshot) => {
          // When the server can't be reached, Firestore reports an empty cached list
          // after 10 seconds. Showing it would look like every record was deleted.
          if (!synced && snapshot.empty && snapshot.metadata.fromCache) return;
          synced = true;
          clearTimeout(timer);
          setSnapshotState({ uid: user.uid, students: sortStudents(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))), loading: false, error: null });
        },
        (err) => {
          clearTimeout(timer);
          setSnapshotState({ uid: user.uid, students: [], error: err, loading: false });
        }
      );
    };
    localRecordsReady().then(subscribe);

    return () => { cancelled = true; clearTimeout(timer); unsubscribe?.(); setSnapshotState(initialState); };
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
