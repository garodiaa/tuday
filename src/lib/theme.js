export function initializeTheme() {
  let dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  try {
    const saved = localStorage.getItem("tuday-theme");
    if (saved) dark = saved === "dark";
  } catch {
    /* Storage may be disabled. */
  }
  document.documentElement.classList.toggle("dark", dark);
}

export function subscribeTheme(callback) {
  const sync = () => {
    initializeTheme();
    callback();
  };
  window.addEventListener("tuday-theme-change", callback);
  window.addEventListener("storage", sync);
  return () => {
    window.removeEventListener("tuday-theme-change", callback);
    window.removeEventListener("storage", sync);
  };
}

export const getDarkTheme = () =>
  document.documentElement.classList.contains("dark");

export function toggleTheme() {
  const dark = !getDarkTheme();
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("tuday-theme", dark ? "dark" : "light");
  } catch {
    /* Storage may be disabled. */
  }
  window.dispatchEvent(new Event("tuday-theme-change"));
}
