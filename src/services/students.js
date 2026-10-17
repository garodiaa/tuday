import {
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
  collection,
  writeBatch,
} from "firebase/firestore";
import { db } from "../lib/firebase";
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

export async function reorderStudents(uid, orderedIds) {
  if (!db) throw new Error("Firestore is not initialized.");
  if (!orderedIds.length) return;

  const batch = writeBatch(db);
  orderedIds.forEach((id, index) => {
    batch.update(getStudentDocRef(uid, id), { order: index });
  });
  return batch.commit();
}
