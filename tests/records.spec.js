import { test, expect } from "@playwright/test";

// Real Firestore client, storage hooks, and services with a signed-in user; the
// server is always unreachable, so nothing leaves the browser.
async function openWithFirestore(page) {
  let attempts = 0;
  await page.route("**/src/lib/firebase.js*", async (route) => {
    const source = await (await route.fetch()).text();
    const [, appUrl] = source.match(/from\s+["']([^"']*firebase_app\.js[^"']*)["']/);
    await route.fulfill({ contentType: "application/javascript", body: `
      import { initializeApp } from ${JSON.stringify(appUrl)};
      export const auth = {}; export const firebaseConfigError = null;
      export const app = initializeApp({ projectId: "offline-test", apiKey: "test", appId: "test" });` });
  });
  await page.route("**/firebase_auth.js*", (route) => route.fulfill({ contentType: "application/javascript", body: `
    export class GoogleAuthProvider {}
    const user = { uid: "test", displayName: "Test Tutor", email: "test@example.test" };
    export function onAuthStateChanged(auth, callback) { window.__authCallback = callback; queueMicrotask(() => callback(user)); return () => {}; }
    export async function signInWithPopup() { window.__authCallback(user); return { user }; }
    export async function signOut() { window.__authCallback(null); }` }));
  await page.route("https://firestore.googleapis.com/**", (route) => { attempts += 1; return route.abort(); });
  await page.goto("/");
  await expect.poll(() => attempts).toBeGreaterThan(0);
}
// Writes stay pending without a server, but the SDK applies and stores them locally.
const save = (page, changes, id) => page.evaluate(async ({ changes, id }) => {
  const students = await import("/src/services/students.js");
  if (id) students.updateStudentFields("test", id, changes);
  else students.addStudent("test", "Cached Kid");
}, { changes, id });
const studentId = (page) => page.evaluate(async () => {
  const { db } = await import("/src/lib/firestore.js");
  const source = await (await fetch("/src/services/students.js")).text();
  const { collection, getDocsFromCache } = await import(source.match(/from\s+["']([^"']*firebase_firestore\.js[^"']*)["']/)[1]);
  return (await getDocsFromCache(collection(db, "users", "test", "students"))).docs[0]?.id;
});

test("unreachable records show a connection message, never an empty workspace", async ({ page }) => {
  await page.clock.install();
  await openWithFirestore(page);
  await page.clock.runFor(12000);
  await expect(page.getByRole("status")).toContainText("Your Tutoring Space");
  await expect(page.getByRole("button", { name: "Add a student", exact: true })).toHaveCount(0);
  await page.clock.runFor(5000);
  await expect(page.getByText(/taking too long to load/)).toBeVisible();
  await expect(page.getByText(/environment variables/)).toHaveCount(0);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
});

test("records stay readable offline, edits touch one date, and cleanup removes them", async ({ page }) => {
  await openWithFirestore(page);
  await save(page);
  const picker = page.getByRole("combobox", { name: "Select student" });
  await expect(picker).toContainText("Cached Kid");
  const id = await studentId(page);
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  await save(page, [[["sessions", `${month}-03`], { taught: true, topic: "First device", feePaid: false }]], id);
  await save(page, [[["sessions", `${month}-04`, "taught"], true]], id);
  await save(page, [[["sessions", `${month}-05`], { taught: true, topic: "", feePaid: false }]], id);
  await save(page, [[["sessions", `${month}-05`], undefined]], id);

  await page.reload();
  await expect(picker).toContainText("Cached Kid");
  const name = now.toLocaleDateString("en-US", { month: "long" });
  await expect(page.getByRole("button", { name: `${name} 3, ${now.getFullYear()}, taught, has notes`, exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: `${name} 4, ${now.getFullYear()}, taught`, exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: `${name} 5, ${now.getFullYear()}`, exact: true })).toBeVisible();

  // Signing out would delete these unsent changes, so it is refused.
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Profile" }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("haven’t been synced", { timeout: 8000 });
  await expect(page.getByRole("heading", { name: "Profile & preferences" })).toBeVisible();

  // Once the session ends, the copy is deleted and a new sign-in still works.
  await page.evaluate(() => window.__authCallback(null));
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("tuday-local-records"))).toBeNull();
  expect(await studentId(page)).toBeUndefined();
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("tuday-local-records"))).toBe("1");
  await expect(page.getByText("Cached Kid")).toHaveCount(0);
});
