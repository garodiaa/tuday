import { useEffect, useRef, useState } from "react";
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
  const completeLogin = useRef(null);

  useEffect(() => {
    if (initialError) return;

    const timer = setTimeout(() => {
      setError(new Error("Sign-in is taking too long. Check your connection, then reload to retry."));
      setLoading(false);
    }, 15000);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      clearTimeout(timer);
      setUser(currentUser);
      if (currentUser) completeLogin.current?.(currentUser);
      setError(null);
      setLoading(false);
    }, (failure) => {
      clearTimeout(timer);
      setError(failure);
      setLoading(false);
    });

    return () => { clearTimeout(timer); unsubscribe(); };
  }, [initialError]);

  const login = async () => {
    if (!auth) throw new Error("Sign-in is unavailable. Reload and try again.");
    if (!navigator.onLine) throw new Error("You’re offline. Reconnect to sign in.");
    let timer;
    try {
      const authenticated = new Promise((resolve) => { completeLogin.current = resolve; });
      // Keep this call directly in the click handler so browsers allow the popup.
      const popup = signInWithPopup(auth, new GoogleAuthProvider());
      await Promise.race([
        popup,
        authenticated,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("Google sign-in hasn’t finished. Close the sign-in window and try again. If you’re using the installed app, try opening Tuday in Safari or Chrome.")), 45000);
        }),
      ]);
    } catch (err) {
      const messages = {
        "auth/popup-closed-by-user": "Sign-in was cancelled. Tap Continue with Google to try again.",
        "auth/cancelled-popup-request": "The previous sign-in was cancelled. Please try again.",
        "auth/popup-blocked": "Your browser blocked the Google sign-in window. Allow popups, or open Tuday in Safari or Chrome and try again.",
        "auth/network-request-failed": "Couldn’t connect to Google. Check your connection and try again.",
        "auth/unauthorized-domain": "Sign-in isn’t enabled for this web address. Add this domain to Firebase Authentication’s authorized domains.",
      };
      throw new Error(messages[err.code] || err.message || "Sign-in failed. Please try again.");
    } finally {
      clearTimeout(timer);
      completeLogin.current = null;
    }
  };

  const logout = async () => {
    if (auth) await signOut(auth);
  };

  return { user, loading, error, login, logout };
}
