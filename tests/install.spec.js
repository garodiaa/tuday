import { test, expect } from "@playwright/test";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
const MESSENGER = "Mozilla/5.0 (Linux; Android 14; SM-A155F; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 [FB_IAB/Orca-Android;FBAV/500.0.0.0;]";

async function open(page) {
  // Signed out, without contacting Firebase.
  await page.route("**/src/lib/firebase.js*", (route) => route.fulfill({ contentType: "application/javascript", body: "export const auth = {}; export const app = null; export const firebaseConfigError = null;" }));
  await page.route("**/firebase_auth.js*", (route) => route.fulfill({ contentType: "application/javascript", body: `
    export class GoogleAuthProvider {}
    export function onAuthStateChanged(auth, callback) { queueMicrotask(() => callback(null)); return () => {}; }
    export async function signInWithPopup() {}
    export async function signOut() {}` }));
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
}
const heroButton = (page) => page.locator(".welcome-copy").getByRole("button", { name: "Add to Home Screen" });
const offerInstall = (page, outcome) => page.evaluate((outcome) => {
  const event = new Event("beforeinstallprompt", { cancelable: true });
  window.__prompts = 0;
  event.prompt = async () => { window.__prompts += 1; };
  event.userChoice = Promise.resolve({ outcome });
  window.dispatchEvent(event);
}, outcome);

test.describe("Android", () => {
  test.use({ userAgent: ANDROID, viewport: { width: 390, height: 844 } });

  test("installs in one tap and confirms", async ({ page }) => {
    await open(page);
    await offerInstall(page, "accepted");
    await heroButton(page).click();
    expect(await page.evaluate(() => window.__prompts)).toBe(1);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByText("Added. Open Tuday from your Home Screen.").first()).toBeVisible();
    await expect(heroButton(page)).toHaveCount(0);
  });

  test("shows the menu steps after a dismissed prompt or in browsers without one", async ({ page }) => {
    await open(page);
    await offerInstall(page, "dismissed");
    await heroButton(page).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await heroButton(page).click();
    await expect(page.getByRole("dialog")).toContainText("three-dot menu");
    await expect(page.getByRole("dialog")).not.toContainText("Safari");
  });
});

test.describe("iPhone", () => {
  test.use({ userAgent: IPHONE, viewport: { width: 375, height: 667 } });

  test("opens the Share menu steps", async ({ page }, testInfo) => {
    await open(page);
    await page.screenshot({ path: testInfo.outputPath("iphone-welcome.png") });
    await heroButton(page).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Share");
    await expect(dialog).toContainText("Sign in again the first time");
    await expect(dialog).not.toContainText("three-dot menu");
    await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const box = await dialog.boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(667);
    await page.screenshot({ path: testInfo.outputPath("iphone-install.png") });
  });

  test("is hidden once Tuday is running as an app", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
    await open(page);
    await expect(page.getByRole("button", { name: "Add to Home Screen" })).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Add Tuday to your Home Screen" })).toHaveCount(0);
  });
});

test.describe("in-app browser", () => {
  test.use({ userAgent: MESSENGER, viewport: { width: 390, height: 844 } });

  test("explains that Google sign-in needs a real browser", async ({ page }, testInfo) => {
    await open(page);
    await expect(page.getByRole("note")).toContainText("Open Tuday in Chrome.");
    await expect(page.getByRole("button", { name: "Copy link" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
    await page.screenshot({ path: testInfo.outputPath("in-app-browser.png") });
  });
});
