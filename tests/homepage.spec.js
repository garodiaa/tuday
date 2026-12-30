import { test, expect } from "@playwright/test";

async function open(page, path = "/", failure = null) {
  await page.addInitScript((failure) => { window.__failure = failure; }, failure);
  await page.route("**/src/lib/firebase.js*", (route) => route.fulfill({ contentType: "application/javascript", body: "export const auth = {}; export const app = null; export const firebaseConfigError = null;" }));
  await page.route("**/firebase_auth.js*", (route) => route.fulfill({ contentType: "application/javascript", body: `
    export class GoogleAuthProvider {}
    window.__subscriptions = 0;
    export function onAuthStateChanged(auth, callback) { window.__subscriptions += 1; queueMicrotask(() => callback(null)); return () => {}; }
    export function signInWithPopup() { return Promise.reject({ code: window.__failure }); }
    export async function signOut() {}` }));
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test("English is the default and the language choice is remembered", async ({ page }) => {
  await open(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Make every teaching day count.");
  const subscriptions = await page.evaluate(() => window.__subscriptions);
  await page.getByRole("link", { name: "বাংলা" }).click();
  await expect(page).toHaveURL(/\/bn$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page).toHaveTitle(/টিউটরদের/);
  await expect(page.getByRole("button", { name: "Google দিয়ে সাইন ইন করুন" })).toBeVisible();
  // Switching must not restart sign-in.
  expect(await page.evaluate(() => window.__subscriptions)).toBe(subscriptions);

  await page.goto("/");
  await expect(page).toHaveURL(/\/bn$/);
  await page.getByRole("link", { name: "English" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Make every teaching day count.");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle(/Teaching Calendar/);
});

test("the example calendar counts the days a visitor taps", async ({ page }) => {
  await open(page);
  const demo = page.getByRole("region", { name: "Example calendar" });
  await expect(demo.getByRole("button", { pressed: true })).toHaveCount(5);
  await expect(demo).toContainText("5 classes this month");
  const day = demo.getByRole("button", { pressed: false }).first();
  const name = await day.getAttribute("aria-label");
  await day.focus();
  await page.keyboard.press("Enter");
  await expect(demo.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(demo).toContainText("6 classes this month");
  await demo.getByRole("button", { name, exact: true }).click();
  await expect(demo).toContainText("5 classes this month");
});

test("Bangla covers sign-in errors, install steps, and Bangla numerals", async ({ page }) => {
  await open(page, "/bn", "auth/popup-blocked");
  await expect(page.getByRole("region", { name: "উদাহরণ ক্যালেন্ডার" })).toContainText("৫");
  await page.getByRole("button", { name: "Google দিয়ে সাইন ইন করুন" }).click();
  await expect(page.getByRole("alert")).toContainText("পপ-আপ চালু করুন");
  await page.getByRole("button", { name: "Tuday-তে সাইন ইন করুন" }).click();
  await expect(page.locator("section").filter({ hasText: "পরের ক্লাসটি দিয়েই শুরু হোক।" }).getByRole("alert")).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(1);
  await page.locator(".welcome-copy").getByRole("button", { name: "হোম স্ক্রিনে যোগ করুন" }).click();
  await expect(page.getByRole("dialog")).toContainText("Tuday হোম স্ক্রিনে যোগ করুন");
  await expect(page.getByRole("button", { name: "বন্ধ করুন" })).toBeVisible();
});

test("the nav bar stays visible and the footer credits the developer", async ({ page }, testInfo) => {
  await open(page);
  await page.getByRole("link", { name: "How it works" }).click();
  const heading = page.getByRole("heading", { name: "Set up before your next class" });
  await expect(heading).toBeInViewport();
  await page.waitForTimeout(800); // Smooth scrolling.
  const bar = await page.getByRole("banner").boundingBox();
  expect(bar.y).toBe(0);
  expect((await heading.boundingBox()).y).toBeGreaterThan(bar.height);
  await page.screenshot({ path: testInfo.outputPath("nav-scrolled.png") });
  await page.goto("/bn");
  const credit = page.getByRole("contentinfo").getByRole("link", { name: "@garodiaa" });
  await expect(credit).toHaveAttribute("href", "https://github.com/garodiaa");
  await credit.scrollIntoViewIfNeeded();
  await page.setViewportSize({ width: 390, height: 844 });
  await credit.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("footer.png") });
});

test("the privacy page opens from the footer in both languages", async ({ page }, testInfo) => {
  await open(page);
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page).toHaveTitle("Privacy - Tuday");
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await expect(page.getByText(/Google Analytics uses cookies/)).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("privacy-en.png"), fullPage: true });
  await page.getByRole("link", { name: "বাংলা" }).click();
  await expect(page).toHaveURL(/\/bn\/privacy$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page).toHaveTitle("প্রাইভেসি - Tuday");
  await page.setViewportSize({ width: 360, height: 800 });
  expect(await fits(page)).toBeTruthy();
  await page.screenshot({ path: testInfo.outputPath("privacy-bn.png"), fullPage: true });
  await page.getByRole("link", { name: "Tuday-তে ফিরে যান" }).click();
  await expect(page).toHaveURL(/\/bn$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

for (const [language, path] of [["en", "/"], ["bn", "/bn"]]) {
  test(`${language} homepage fits phones, tablets, and desktops`, async ({ page }, testInfo) => {
    await open(page, path);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1300); // Example dates finish filling in.
    for (const [name, width] of [["desktop", 1440], ["tablet", 820], ["mobile", 360]]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await fits(page)).toBeTruthy();
      await page.screenshot({ path: testInfo.outputPath(`${language}-${name}.png`), fullPage: true });
    }
  });
}
