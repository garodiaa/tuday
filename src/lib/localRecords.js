const KEY = "tuday-local-records";
let clearing = null;

/** Notes that this device is about to keep a copy of someone's records. */
export function markLocalRecords() {
  try { localStorage.setItem(KEY, "1"); } catch { /* Storage may be disabled. */ }
}

/**
 * Removes the offline copy once nobody is signed in. The marker is only dropped
 * after the copy is gone, so an interrupted cleanup is retried on the next visit.
 */
export function clearLocalRecords() {
  try {
    if (!localStorage.getItem(KEY)) return Promise.resolve();
  } catch {
    return Promise.resolve();
  }
  clearing ??= import("./firestore")
    .then(({ resetDb }) => resetDb())
    .then(() => localStorage.removeItem(KEY))
    .catch((error) => console.warn("Couldn’t clear offline records yet.", error))
    .finally(() => { clearing = null; });
  return clearing;
}

/** Resolves when no cleanup is running, so a new sign-in gets a usable database. */
export const localRecordsReady = () => clearing ?? Promise.resolve();
