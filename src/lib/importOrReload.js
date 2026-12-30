const KEY = "tuday-chunk-reload";

// After a new version is deployed, a page that was already open can ask for a
// file that no longer exists. Reload once to pick up the new version.
export async function importOrReload(load) {
  try {
    const module = await load();
    try { sessionStorage.removeItem(KEY); } catch { /* Storage may be disabled. */ }
    return module;
  } catch (error) {
    let reload = false;
    try {
      reload = !sessionStorage.getItem(KEY);
      sessionStorage.setItem(KEY, "1");
    } catch {
      reload = false; // Without a marker, reloading could loop forever.
    }
    if (!reload) throw error;
    window.location.reload();
    return new Promise(() => {});
  }
}
