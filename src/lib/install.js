// Chrome fires `beforeinstallprompt` once, often before React mounts, so this
// module is imported from main.jsx and holds on to the event until it is needed.
let promptEvent = null;
let added = false;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

export function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || !!navigator.standalone;
}

export function getPlatform() {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac; touch support tells them apart.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return /Android/.test(ua) ? "android" : "desktop";
}

// Browsers built into apps like Messenger can't install web apps, and Google
// refuses to sign people in from them.
export function isInAppBrowser() {
  if (isStandalone()) return false;
  const ua = navigator.userAgent;
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly|LinkedInApp|; wv\)/i.test(ua) ||
    (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua));
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  promptEvent = event;
  notify();
});
window.addEventListener("appinstalled", () => {
  promptEvent = null;
  added = true;
  notify();
});

export function subscribeInstall(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** "standalone" | "added" | "prompt" (one tap) | "manual" (needs instructions) */
export function getInstallState() {
  if (isStandalone()) return "standalone";
  if (added) return "added";
  return promptEvent ? "prompt" : "manual";
}

/** Returns false when the browser could not show its own install dialog. */
export async function promptInstall() {
  const event = promptEvent;
  if (!event) return false;
  promptEvent = null; // The browser allows each event to be used only once.
  try {
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === "accepted") added = true;
    return true;
  } catch {
    return false;
  } finally {
    notify();
  }
}
