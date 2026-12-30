import { test, expect } from "@playwright/test";

// Exercise the real authentication hook and UI without contacting Google/Firebase.
async function setupAuth(page, mode = "blocked") {
  await page.clock.install();
  await page.addInitScript((mode) => { window.__authMode = mode; }, mode);
  await page.route("**/src/lib/firebase.js*", (route) => route.fulfill({ contentType: "application/javascript", body: "export const auth = {}; export const db = null; export const firebaseConfigError = null;" }));
  await page.route("**/firebase_auth.js*", (route) => route.fulfill({
    contentType: "application/javascript",
    body: `
      export class GoogleAuthProvider {}
      export function onAuthStateChanged(auth, callback) {
        window.__authCallback = callback;
        if (window.__authMode !== 'initial-hang') queueMicrotask(() => callback(null));
        return () => {};
      }
      export function signInWithPopup() {
        if (window.__authMode === 'hang') return new Promise(() => {});
        if (window.__authMode === 'success' || window.__authMode === 'success-event') {
          const user = { uid: 'test', displayName: 'Test Tutor', email: 'test@example.test' };
          window.__authCallback(user);
          return window.__authMode === 'success-event' ? new Promise(() => {}) : Promise.resolve({ user });
        }
        return Promise.reject({ code: { closed: 'auth/popup-closed-by-user', domain: 'auth/unauthorized-domain', disabled: 'auth/operation-not-allowed' }[window.__authMode] || 'auth/popup-blocked' });
      }
      export async function signOut() { window.__authCallback(null); }
    `,
  }));
  await page.route("**/src/hooks/useStudents.js*", (route) => route.fulfill({ contentType: "application/javascript", body: "export function useStudents() { return { students: [], byId: new Map(), loading: false, error: null, applyLocalOrder() {} }; }" }));
  await page.goto("/");
}

test("blocked and cancelled Google popups remain retryable", async ({ page }) => {
  await setupAuth(page);
  const login = page.getByRole("button", { name: "Continue with Google" });
  await login.click();
  await expect(page.getByRole("alert")).toContainText("blocked");
  await expect(login).toBeEnabled();
  await page.evaluate(() => { window.__authMode = "closed"; });
  await login.click();
  await expect(page.getByRole("alert")).toContainText("cancelled");
  await page.evaluate(() => { window.__authMode = "success"; });
  await login.click();
  await expect(page.getByRole("heading", { name: "Teaching calendar" })).toBeAttached();
});

test("installed-app popup timeout releases the sign-in button", async ({ page }) => {
  await setupAuth(page, "hang");
  await page.evaluate(() => { Object.defineProperty(navigator, "standalone", { value: true }); });
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByRole("button", { name: "Connecting…" })).toBeDisabled();
  await page.clock.fastForward(46000);
  await expect(page.getByRole("alert")).toContainText("hasn’t finished");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeEnabled();
  await expect(page.getByRole("link", { name: "Open Tuday in browser" })).toBeVisible();
});

test("authentication completes even if the popup never resolves", async ({ page }) => {
  await setupAuth(page, "success-event");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByRole("heading", { name: "Teaching calendar" })).toBeAttached();
  await expect(page.getByText("Saving…", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Add a student", exact: true })).toBeEnabled();
});

test("initial authentication timeout offers recovery instead of endless loading", async ({ page }) => {
  await setupAuth(page, "initial-hang");
  await page.clock.fastForward(16000);
  await expect(page.getByText(/Sign-in is taking too long/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Reload/ })).toBeVisible();
});

test("a slow sign-in that finishes after the timeout opens a clean workspace", async ({ page }) => {
  await setupAuth(page, "hang");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await page.clock.fastForward(46000);
  await expect(page.getByRole("alert")).toContainText("carry on there");
  await page.evaluate(() => window.__authCallback({ uid: "test", displayName: "Test Tutor", email: "test@example.test" }));
  await expect(page.getByRole("heading", { name: "Teaching calendar" })).toBeAttached();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByText("Changes saved")).toHaveCount(0);
});

test("setup mistakes and offline sign-in explain what to do", async ({ page, context }) => {
  await setupAuth(page, "domain");
  const login = page.getByRole("button", { name: "Continue with Google" });
  await login.click();
  await expect(page.getByRole("alert")).toContainText("Authorized domains and add 127.0.0.1");
  await page.evaluate(() => { window.__authMode = "disabled"; });
  await login.click();
  await expect(page.getByRole("alert")).toContainText("enable Google");
  await context.setOffline(true);
  await login.click();
  await expect(page.getByRole("alert")).toContainText("Reconnect to sign in");
  await expect(page.getByRole("alert")).not.toContainText("draft");
});

test("unreachable records show a connection message, never an empty workspace", async ({ page }) => {
  await page.clock.install();
  // Real Firestore client and useStudents hook, with a signed-in user and no server.
  await page.route("**/src/lib/firebase.js*", async (route) => {
    const source = await (await route.fetch()).text();
    const [, appUrl] = source.match(/from\s+["']([^"']*firebase_app\.js[^"']*)["']/);
    const [, dbUrl] = source.match(/from\s+["']([^"']*firebase_firestore\.js[^"']*)["']/);
    await route.fulfill({ contentType: "application/javascript", body: `
      import { initializeApp } from ${JSON.stringify(appUrl)};
      import { getFirestore } from ${JSON.stringify(dbUrl)};
      export const auth = {}; export const firebaseConfigError = null;
      export const db = getFirestore(initializeApp({ projectId: "offline-test", apiKey: "test", appId: "test" }));` });
  });
  await page.route("**/firebase_auth.js*", (route) => route.fulfill({ contentType: "application/javascript", body: `
    export class GoogleAuthProvider {}
    const user = { uid: "test", displayName: "Test Tutor", email: "test@example.test" };
    export function onAuthStateChanged(auth, callback) { window.__authCallback = callback; queueMicrotask(() => callback(user)); return () => {}; }
    export async function signInWithPopup() {}
    export async function signOut() { window.__authCallback(null); }` }));
  let attempted = false;
  await page.route("https://firestore.googleapis.com/**", (route) => { attempted = true; return route.abort(); });
  await page.goto("/");
  await expect.poll(() => attempted).toBe(true);
  await page.clock.runFor(12000);
  await expect(page.getByRole("status")).toContainText("Your Tutoring Space");
  await expect(page.getByRole("button", { name: "Add a student", exact: true })).toHaveCount(0);
  await page.clock.runFor(5000);
  await expect(page.getByText(/taking too long to load/)).toBeVisible();
  await expect(page.getByText(/environment variables/)).toHaveCount(0);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
});
