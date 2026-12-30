import { useEffect, useRef, useState } from "react";
import {
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, firebaseConfigError } from "../lib/firebase";
import { timeoutError } from "../lib/errors";
import { clearLocalRecords } from "../lib/localRecords";

function describeLoginError(err) {
  const code = err?.code || "";
  const messages = {
    "auth/popup-closed-by-user": "Sign-in was cancelled. Tap Continue with Google to try again.",
    "auth/cancelled-popup-request": "The previous sign-in was cancelled. Please try again.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in window. Allow popups, or open Tuday in Safari or Chrome and try again.",
    "auth/network-request-failed": "Couldn’t connect to Google. Check your connection, turn off any ad blocker for Tuday, and try again.",
    "auth/web-storage-unsupported": "Your browser is blocking the storage Google sign-in needs. Allow cookies or leave private browsing, then try again.",
    "auth/user-disabled": "This account has been disabled. Try a different Google account.",
    "auth/too-many-requests": "Too many sign-in attempts. Wait a few minutes and try again.",
    // Setup mistakes, for whoever is deploying the app.
    "auth/unauthorized-domain": `Sign-in isn’t enabled for this web address. In Firebase, open Authentication → Settings → Authorized domains and add ${window.location.hostname}`,
    "auth/operation-not-allowed": "Google sign-in is turned off. In Firebase, open Authentication → Sign-in method and enable Google.",
    "auth/configuration-not-found": "Firebase Authentication isn’t set up. In Firebase, open Authentication, choose Get started, and enable Google.",
  };
  if (/^auth\/(invalid-api-key|api-key-not-valid)/.test(code)) {
    return "The Firebase API key isn’t valid. Check VITE_FIREBASE_API_KEY, then rebuild or restart the app.";
  }
  return messages[code] || err?.message || "Sign-in failed. Please try again.";
}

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
      setError(timeoutError("Sign-in is taking too long. Check your connection, then reload to retry."));
      setLoading(false);
    }, 15000);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      clearTimeout(timer);
      setUser(currentUser);
      if (currentUser) completeLogin.current?.(currentUser);
      else clearLocalRecords();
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
    if (!navigator.onLine) throw Object.assign(new Error("You’re offline. Reconnect to sign in."), { code: "tuday/offline" });
    let timer;
    try {
      const authenticated = new Promise((resolve) => { completeLogin.current = resolve; });
      // Keep this call directly in the click handler so browsers allow the popup.
      const popup = signInWithPopup(auth, new GoogleAuthProvider());
      await Promise.race([
        popup,
        authenticated,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(Object.assign(new Error("Google sign-in hasn’t finished yet. If the sign-in window is still open, carry on there and Tuday will open by itself. Otherwise, try again. If you’re using the installed app, try opening Tuday in Safari or Chrome."), { code: "tuday/login-timeout" })), 45000);
        }),
      ]);
    } catch (err) {
      throw Object.assign(new Error(describeLoginError(err), { cause: err }), { code: err?.code });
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
