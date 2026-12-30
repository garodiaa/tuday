import {
  addDoc,
  deleteDoc,
  deleteField,
  doc,
  FieldPath,
  serverTimestamp,
  updateDoc,
  collection,
  waitForPendingWrites,
  writeBatch,
} from "firebase/firestore";
import { db } from "../lib/firestore";
import { getEnvOrDefault } from "../lib/env";

function getStudentsCollectionRef(uid) {
  const basePath = getEnvOrDefault("VITE_FIRESTORE_BASE_PATH", "users");
  const segments = basePath.split("/").filter(Boolean);
  return collection(db, ...segments, uid, "students");
}

function getStudentDocRef(uid, studentId) {
  const basePath = getEnvOrDefault("VITE_FIRESTORE_BASE_PATH", "users");
  const segments = basePath.split("/").filter(Boolean);
  return doc(db, ...segments, uid, "students", studentId);
}

export async function addStudent(uid, name, teachingDays = [], teachingTime = "") {
  if (!db) throw new Error("Firestore is not initialized.");
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Student name is required.");

  return addDoc(getStudentsCollectionRef(uid), {
    name: trimmed,
    teachingDays,
    teachingTime,
    createdAt: serverTimestamp(),
    sessions: {},
    todo: "",
    order: Date.now(),
  });
}

export async function deleteStudent(uid, studentId) {
  if (!db) throw new Error("Firestore is not initialized.");
  return deleteDoc(getStudentDocRef(uid, studentId));
}

export async function updateStudent(uid, studentId, patch) {
  if (!db) throw new Error("Firestore is not initialized.");
  return updateDoc(getStudentDocRef(uid, studentId), patch);
}

/**
 * Changes individual fields, e.g. [[["sessions", "2026-01-05"], entry]], without
 * rewriting the rest, so edits from two devices don't overwrite each other.
 * A value of `undefined` removes the field.
 */
export async function updateStudentFields(uid, studentId, changes) {
  if (!db) throw new Error("Firestore is not initialized.");
  if (!changes.length) return;
  const args = changes.flatMap(([path, value]) => [new FieldPath(...path), value === undefined ? deleteField() : value]);
  return updateDoc(getStudentDocRef(uid, studentId), ...args);
}

/** Signing out deletes the offline copy, so refuse while it holds unsent changes. */
export async function ensureAllSynced() {
  if (!db) return;
  let timer;
  try {
    await Promise.race([
      waitForPendingWrites(db),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Some changes haven’t been synced yet. Reconnect and wait a moment before signing out, or they will be lost.")), 5000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function reorderStudents(uid, orderedIds) {
  if (!db) throw new Error("Firestore is not initialized.");
  if (!orderedIds.length) return;

  const batch = writeBatch(db);
  orderedIds.forEach((id, index) => {
    batch.update(getStudentDocRef(uid, id), { order: index });
  });
  return batch.commit();
}
