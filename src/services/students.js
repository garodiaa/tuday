import {
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
  collection,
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

export async function addStudent(uid, name) {
  if (!db) throw new Error("Firestore is not initialized.");
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Student name is required.");

  return addDoc(getStudentsCollectionRef(uid), {
    name: trimmed,
    createdAt: serverTimestamp(),
    sessions: {},
    todo: "",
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
