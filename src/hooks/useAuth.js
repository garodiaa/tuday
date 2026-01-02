import { useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { auth, firebaseConfigError } from "../lib/firebase";

export function useAuth() {
  const initialError =
    firebaseConfigError || (!auth ? "Firebase auth is not initialized." : null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!initialError);
  const [error, setError] = useState(initialError);

  useEffect(() => {
    if (initialError) return;

    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!isMounted) return;
      setUser(currentUser);
      setLoading(false);
    });

    (async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        if (!isMounted) return;
        setError(err);
        setLoading(false);
      }
    })();

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [initialError]);

  return { user, loading, error };
}
