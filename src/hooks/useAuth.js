import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, firebaseConfigError } from "../lib/firebase";

export function useAuth() {
  const initialError =
    firebaseConfigError || (!auth ? "Firebase auth is not initialized." : null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!initialError);
  const [error, setError] = useState(initialError);

  useEffect(() => {
    if (initialError) return;

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [initialError]);

  const login = async () => {
    if (!auth) return;
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setError(err);
    }
  };

  const logout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
    } catch (err) {
      setError(err);
    }
  };

  return { user, loading, error, login, logout };
}
