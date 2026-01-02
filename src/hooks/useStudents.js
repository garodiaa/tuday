import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../lib/firebase";
import { getEnvOrDefault } from "../lib/env";

function getStudentsCollectionRef(uid) {
  const basePath = getEnvOrDefault("VITE_FIRESTORE_BASE_PATH", "users");
  const segments = basePath.split("/").filter(Boolean);
  return collection(db, ...segments, uid, "students");
}

export function useStudents(user) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user || !db) return;
    const q = query(
      getStudentsCollectionRef(user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setStudents(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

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
  };
}
