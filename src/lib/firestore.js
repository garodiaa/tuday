import {
  clearIndexedDbPersistence,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  terminate,
} from "firebase/firestore";
import { app } from "./firebase";

// Records are cached on the device so they can be read offline. The SDK falls
// back to memory by itself when the browser blocks storage.
function createDb() {
  if (!app) return null;
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    return getFirestore(app); // Already initialized, e.g. by a hot reload.
  }
}

export let db = createDb();

/** Deletes the cached records, then opens a fresh database for the next sign-in. */
export async function resetDb() {
  if (!db) return;
  const previous = db;
  try {
    await terminate(previous);
    await clearIndexedDbPersistence(previous);
  } finally {
    db = createDb();
  }
}
