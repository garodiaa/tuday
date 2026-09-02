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
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user || !db) return;
    const q = query(getStudentsCollectionRef(user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setStudents(sortStudents(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))));
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Optimistic reorder so the list doesn't flash back while Firestore syncs.
  const applyLocalOrder = (orderedIds) => {
    setStudents((prev) => {
      const map = new Map(prev.map((s) => [s.id, s]));
      const arranged = orderedIds.map((id) => map.get(id)).filter(Boolean);
      const rest = prev.filter((s) => !orderedIds.includes(s.id));
      return [...arranged, ...rest];
    });
  };

  const byId = useMemo(() => {
    const map = new Map();
    for (const student of students) map.set(student.id, student);
    return map;
  }, [students]);

  const effectiveStudents = user && db ? students : [];
  const effectiveLoading = user && db ? loading : false;

  return {
    students: effectiveStudents,
    loading: effectiveLoading,
    error,
    byId,
    applyLocalOrder,
  };
}
