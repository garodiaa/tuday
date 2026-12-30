import { test, expect } from "@playwright/test";

// Mock only the auth and persistence boundaries; exercise the real UI and dashboard logic.
// These modules are intercepted by Playwright and never included in the shipped app.
async function setup(
  page,
  { signedIn = true, empty = false, error = null, loading = false, photoURL = null, providerData = [] } = {},
) {
  await page.addInitScript(
    ({ signedIn, empty, error, loading, photoURL, providerData }) => {
      const date = new Date();
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      window.__testUser = signedIn
        ? {
            uid: "test-tutor",
            displayName: "Jordan Taylor",
            email: "jordan@example.test",
            photoURL,
            providerData,
          }
        : null;
      window.__testError = error;
      window.__testLoading = loading;
      window.__testStudents = empty
        ? []
        : [
            {
              id: "alex",
              name: "Alex Morgan",
              order: 0,
              sessions: {
                [`${month}-03`]: {
                  taught: true,
                  topic: "Algebra practice",
                  feePaid: true,
                },
                [`${month}-08`]: { taught: true, topic: "", feePaid: false },
              },
              todo: "Review fractions before the next class.",
              overviewNotes: { [month]: "Bring practice sheets" },
            },
            {
              id: "sam",
              name: "Sam Chen",
              order: 1,
              sessions: { [`${month}-05`]: { taught: true } },
              todo: "Prepare a reading exercise",
            },
            {
              id: "mia",
              name: "Mia Patel",
              order: 2,
              sessions: {},
              hidden: true,
              todo: "Resume in November",
            },
          ];
    },
    { signedIn, empty, error, loading, photoURL, providerData },
  );
  await page.route("**/src/hooks/useAuth.js*", async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    const react = source.match(/from\s+["']([^"']*\/react\.js[^"']*)["']/)?.[1];
    if (!react) throw new Error("Unable to locate Vite React module");
    await route.fulfill({
      contentType: "application/javascript",
      body: `
      import React from ${JSON.stringify(react)};
      const { useState } = React;
      export function useAuth() {
        const [user, setUser] = useState(window.__testUser);
        return { user, loading: window.__testLoading, error: window.__testError,
          login: async () => setUser({ uid: 'test-tutor', displayName: 'Jordan Taylor', email: 'jordan@example.test' }),
          logout: async () => setUser(null) };
      }`,
    });
  });
  await page.route("**/src/services/students.js*", async (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `
    const listeners = new Set();
    export const snapshot = () => window.__testStudents;
    export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
    function emit(students) { window.__testStudents = students; listeners.forEach(fn => fn()); }
    export async function addStudent(uid, name, teachingDays = [], teachingTime = "") { const id = 'new-student'; emit([...snapshot(), { id, name, teachingDays, teachingTime, sessions: {}, todo: '' }]); return { id }; }
    export async function updateStudent(uid, id, patch) { if (window.__failNextSave) { window.__failNextSave = false; throw new Error('Test save failed. Please try again.'); } if (window.__holdSave) await new Promise(resolve => { window.__finishSave = resolve; }); emit(snapshot().map(s => s.id === id ? {...s, ...patch} : s)); }
    export async function updateStudentFields(uid, id, changes) {
      window.__fieldSaves = [...(window.__fieldSaves || []), changes.map(([path]) => path.join('/'))];
      const student = structuredClone(snapshot().find(s => s.id === id));
      for (const [path, value] of changes) {
        let target = student;
        for (const key of path.slice(0, -1)) target = target[key] ??= {};
        if (value === undefined) delete target[path.at(-1)]; else target[path.at(-1)] = value;
      }
      await updateStudent(uid, id, student);
    }
    export async function ensureAllSynced() {}
    export async function deleteStudent(uid, id) { emit(snapshot().filter(s => s.id !== id)); }
    export async function reorderStudents(uid, ids) { emit(ids.map(id => snapshot().find(s => s.id === id))); }
  `,
    }),
  );
  await page.route("**/src/hooks/useStudents.js*", async (route) => {
    const response = await route.fetch();
    const react = (await response.text()).match(
      /from\s+["']([^"']*\/react\.js[^"']*)["']/,
    )?.[1];
    await route.fulfill({
      contentType: "application/javascript",
      body: `
      import React from ${JSON.stringify(react)};
      const { useSyncExternalStore, useMemo } = React;
      import { snapshot, subscribe, reorderStudents } from '/src/services/students.js';
      export function useStudents() {
        const students = useSyncExternalStore(subscribe, snapshot);
        const byId = useMemo(() => new Map(students.map(s => [s.id, s])), [students]);
        return { students, byId, loading: false, error: null, applyLocalOrder: ids => reorderStudents('test-tutor', ids) };
      }`,
    });
  });
  await page.goto("/");
}

const nav = (page) =>
  page.getByRole("navigation", { name: "Main navigation", exact: true });
const screenshot = (page, testInfo, name) =>
  page.screenshot({ path: testInfo.outputPath(name), fullPage: true });

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
});

test("overview preserves existing dates and clears monthly notes", async ({
  page,
}, testInfo) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await setup(page);
  await nav(page)
    .getByRole("button", { name: "Overview", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await page.getByRole("button", { name: "3 dates per row" }).click();
  await expect(page.getByLabel("Date entry 1 for Alex Morgan", { exact: true }).locator("..")).toHaveClass(/grid-cols-3/);
  await expect(page.getByLabel("Date entry 12 for Alex Morgan", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Date entry 13 for Alex Morgan", { exact: true })).toHaveCount(0);
  await nav(page).getByRole("button", { name: "Calendar", exact: true }).click();
  await nav(page).getByRole("button", { name: "Overview", exact: true }).click();
  await expect(page.getByRole("button", { name: "3 dates per row" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "4 dates per row" }).click();
  await expect(page.getByLabel("Date entry 1 for Alex Morgan", { exact: true }).locator("..")).toHaveClass(/grid-cols-4/);
  await screenshot(page, testInfo, "overview-desktop.png");
  await expect(
    page.getByLabel("Date entry 1 for Alex Morgan", { exact: true }),
  ).toHaveValue("3");
  await page
    .getByLabel("Date entry 3 for Alex Morgan", { exact: true })
    .fill("12");
  await page.getByRole("heading", { name: "Overview" }).click();
  await expect(
    page.getByLabel("Date entry 1 for Alex Morgan", { exact: true }),
  ).toHaveValue("3");
  await expect(
    page.getByLabel("Date entry 2 for Alex Morgan", { exact: true }),
  ).toHaveValue("8");
  await page
    .getByRole("button", { name: "Clear note for Alex Morgan", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Note for Alex Morgan", exact: true }),
  ).toHaveValue("");
  expect(
    await page.evaluate(
      () => Object.values(window.__testStudents[0].overviewNotes)[0],
    ),
  ).toBe("");
  await page.getByRole("button", { name: "Next month", exact: true }).click();
  await expect(
    page.getByLabel("Date entry 1 for Alex Morgan", { exact: true }),
  ).toHaveValue("");
  await page
    .getByRole("button", { name: "Previous month", exact: true })
    .click();
  await expect(
    page.getByLabel("Date entry 3 for Alex Morgan", { exact: true }),
  ).toHaveValue("12");
  expect(errors).toEqual([]);
});

test("overview removes and moves classes but keeps their notes and payments", async ({ page }) => {
  await setup(page);
  await nav(page).getByRole("button", { name: "Overview", exact: true }).click();
  const cell = (index) => page.getByLabel(`Date entry ${index} for Alex Morgan`, { exact: true });
  const heading = page.getByRole("heading", { name: "Overview" });
  const sessions = () => page.evaluate(() => Object.fromEntries(Object.entries(window.__testStudents[0].sessions).map(([key, value]) => [key.slice(-2), value])));

  // Leaving a cell unchanged must not save anything.
  await cell(1).focus();
  await heading.click();
  expect(await page.evaluate(() => window.__fieldSaves)).toBeUndefined();

  await cell(1).fill(""); // Has a note and a payment.
  await heading.click();
  await expect.poll(sessions).toEqual({ "03": { taught: false, topic: "Algebra practice", feePaid: true }, "08": { taught: true, topic: "", feePaid: false } });
  await expect(page.getByText("1 classes").first()).toBeVisible();
  await expect(cell(2)).toHaveValue("8"); // Cells must not shift while editing.

  await cell(2).fill("9"); // Moves a class that has no details.
  await heading.click();
  await expect.poll(async () => Object.keys(await sessions()).sort()).toEqual(["03", "09"]);
  const saves = await page.evaluate(() => window.__fieldSaves.map((paths) => paths.map((path) => path.replace(/\d{4}-\d{2}-/, ""))));
  expect(saves).toEqual([["sessions/03/taught"], ["sessions/08", "sessions/09/taught"]]);

  // Re-adding the date brings its note and payment back into the month.
  await cell(1).fill("3");
  await heading.click();
  await expect.poll(async () => (await sessions())["03"]).toEqual({ taught: true, topic: "Algebra practice", feePaid: true });
});

test("overview keeps classes recorded elsewhere while a date is being edited", async ({ page }) => {
  await setup(page);
  await nav(page).getByRole("button", { name: "Overview", exact: true }).click();
  await page.getByLabel("Date entry 3 for Alex Morgan", { exact: true }).fill("12");
  await page.evaluate(async () => {
    const { updateStudentFields } = await import("/src/services/students.js");
    const month = Object.keys(window.__testStudents[0].sessions)[0].slice(0, 7);
    await updateStudentFields("test-tutor", "alex", [[["sessions", `${month}-20`], { taught: true, topic: "", feePaid: false }]]);
  });
  await page.getByRole("heading", { name: "Overview" }).click();
  await expect.poll(() => page.evaluate(() => Object.keys(window.__testStudents[0].sessions).map((key) => key.slice(-2)).sort())).toEqual(["03", "08", "12", "20"]);
  await nav(page).getByRole("button", { name: "Calendar", exact: true }).click();
  await nav(page).getByRole("button", { name: "Overview", exact: true }).click();
  await expect(page.getByLabel("Date entry 4 for Alex Morgan", { exact: true })).toHaveValue("20");
});

test("overview starts with 12 dates and grows past them", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setup(page);
  await page.evaluate(async () => {
    const { updateStudentFields } = await import("/src/services/students.js");
    const month = Object.keys(window.__testStudents[0].sessions)[0].slice(0, 7);
    await updateStudentFields("test-tutor", "alex", Array.from({ length: 18 }, (_, i) => [["sessions", `${month}-${String(i + 1).padStart(2, "0")}`, "taught"], true]));
  });
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("button", { name: "Overview" }).click();
  await expect(page.getByLabel("Date entry 18 for Alex Morgan", { exact: true })).toHaveValue("18");
  await expect(page.getByLabel("Date entry 20 for Alex Morgan", { exact: true })).toHaveValue("");
  await expect(page.getByLabel(/^Date entry \d+ for Sam Chen$/)).toHaveCount(12);
  await page.getByLabel("Date entry 12 for Sam Chen", { exact: true }).fill("28");
  await expect(page.getByLabel(/^Date entry \d+ for Sam Chen$/)).toHaveCount(16);
});

test("calendar session, payment, notes, save failure, and dialog keyboard behavior", async ({
  page,
}, testInfo) => {
  await setup(page);
  await expect(nav(page).getByRole("button", { name: "Calendar", exact: true })).toHaveAttribute("aria-current", "page");
  await nav(page)
    .getByRole("button", { name: "Overview", exact: true })
    .click();
  await page.reload();
  await expect(nav(page).getByRole("button", { name: "Calendar", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("combobox", { name: "Select student" }),
  ).toBeVisible();
  await screenshot(page, testInfo, "calendar-desktop.png");
  const firstDay = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1,
  ).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  await page.getByRole("button", { name: firstDay, exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("switch", { name: /Taught/ }).click();
  await dialog.getByRole("switch", { name: /Payment received/ }).click();
  await dialog.getByLabel("Salary received (৳)", { exact: true }).fill("1500.50");
  await dialog
    .getByLabel("Class notes", { exact: true })
    .fill("Fractions and homework");
  await screenshot(page, testInfo, "session-dialog.png");
  await page.evaluate(() => {
    window.__failNextSave = true;
  });
  await dialog.getByRole("button", { name: "Save entry" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Test save failed");
  await dialog.getByRole("button", { name: "Save entry" }).click();
  await expect(dialog).not.toBeVisible();
  await page
    .getByRole("button", {
      name: `${firstDay}, taught, payment recorded, has notes`,
      exact: true,
    })
    .click();
  await expect(
    dialog.getByRole("switch", { name: /Taught/ }),
  ).toBeChecked();
  await expect(
    dialog.getByRole("switch", { name: /Payment received/ }),
  ).toBeChecked();
  await expect(dialog.getByLabel("Salary received (৳)", { exact: true })).toHaveValue("1500.5");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByRole("button", {
      name: `${firstDay}, taught, payment recorded, has notes`,
      exact: true,
    }),
  ).toBeFocused();
  await page
    .getByLabel("Note", { exact: true })
    .fill("Review decimals next week");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("All saved");
  await page.getByRole("button", { name: "Clear notes", exact: true }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Cancel" })
    .click();
  await expect(page.getByLabel("Note", { exact: true })).toHaveValue(
    "Review decimals next week",
  );
  await page.getByRole("button", { name: "Next student", exact: true }).click();
  await expect(page.getByLabel("Note", { exact: true })).toHaveValue(
    "Prepare a reading exercise",
  );
});

test("student add, rename, reorder, hide, restore, and confirmed delete", async ({
  page,
}, testInfo) => {
  await setup(page);
  await nav(page)
    .getByRole("button", { name: /Students/ })
    .click();
  await screenshot(page, testInfo, "students-desktop.png");
  await page.getByRole("button", { name: "Reorder Sam Chen" }).focus();
  await page.keyboard.press("ArrowUp");
  expect(await page.evaluate(() => window.__testStudents[0].id)).toBe("sam");
  const handle = await page
    .getByRole("button", { name: "Reorder Sam Chen" })
    .boundingBox();
  const target = await page
    .getByRole("button", { name: "Reorder Alex Morgan" })
    .boundingBox();
  await page.mouse.move(
    handle.x + handle.width / 2,
    handle.y + handle.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    target.x + target.width / 2,
    target.y + target.height / 2,
    { steps: 10 },
  );
  await page.mouse.up();
  expect(await page.evaluate(() => window.__testStudents[0].id)).toBe("alex");
  await page.getByRole("button", { name: "Edit Alex Morgan" }).click();
  await page.getByLabel("Student name", { exact: true }).fill("Alex Rivera");
  await page.getByRole("button", { name: "Save student" }).click();
  await expect(
    page.getByRole("button", { name: "Alex Rivera", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hide Alex Rivera" }).click();
  await expect(
    page.getByRole("button", { name: "Restore Alex Rivera" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Restore Alex Rivera" }).click();
  await expect(
    page.getByRole("button", { name: "Hide Alex Rivera" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Add Student", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Add student" })).toBeVisible();
  await page.getByLabel("Student name", { exact: true }).fill("Noah Lee");
  await page.getByRole("button", { name: "Save student", exact: true }).click();
  await expect(
    page.getByRole("combobox", { name: "Select student" }),
  ).toBeVisible();
  await nav(page)
    .getByRole("button", { name: /Students/ })
    .click();
  await page.getByRole("button", { name: "Delete Noah Lee" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Cancel" })
    .click();
  await expect(
    page.getByRole("button", { name: "Noah Lee", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Delete Noah Lee" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Confirm" })
    .click();
  await expect(
    page.getByRole("button", { name: "Noah Lee", exact: true }),
  ).not.toBeVisible();
});

test("weekly teaching days can be added, edited, cleared, and keep class records", async ({ page }, testInfo) => {
  await setup(page);
  await nav(page).getByRole("button", { name: /Students/ }).click();
  await page.getByRole("button", { name: "Add Student", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Add student" })).toBeVisible();
  await page.getByLabel("Student name", { exact: true }).fill("Weekly student");
  await expect(page.getByLabel("Teaching time", { exact: true })).toBeVisible();
  await page.getByLabel("Teaching time", { exact: true }).fill("16:30");
  await page.getByRole("button", { name: "Monday", exact: true }).click();
  await page.getByRole("button", { name: "Wednesday", exact: true }).click();
  await page.getByRole("button", { name: "Save student", exact: true }).click();
  expect(await page.evaluate(() => window.__testStudents.find(s => s.id === 'new-student').teachingDays)).toEqual([1, 3]);
  await expect(page.getByLabel("Teaching time", { exact: true })).toHaveText("4:30 PM");
  const scheduled = page.getByRole("button", { name: /scheduled teaching day/ });
  expect(await scheduled.count()).toBeGreaterThan(0);
  await expect(scheduled.first()).toHaveClass(/bg-primary\/15/);
  await scheduled.first().click();
  await page.getByRole("switch", { name: "Taught" }).click();
  await page.getByRole("button", { name: "Save entry" }).click();
  await expect(page.getByRole("button", { name: /taught, scheduled teaching day/ })).toHaveClass(/bg-primary text-primary-foreground/);
  await page.getByRole("button", { name: "Next month", exact: true }).click();
  expect(await scheduled.count()).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Previous month", exact: true }).click();
  await nav(page).getByRole("button", { name: /Students/ }).click();
  await page.getByRole("button", { name: "Edit Weekly student" }).click();
  const editor = page.getByRole("dialog", { name: "Edit student" });
  await expect(editor.getByRole("button", { name: "Monday", exact: true })).toHaveAttribute("aria-pressed", "true");
  await editor.getByRole("button", { name: "Monday", exact: true }).click();
  await editor.getByRole("button", { name: "Wednesday", exact: true }).click();
  await editor.getByLabel("Teaching time", { exact: true }).fill("18:00");
  await editor.getByRole("button", { name: "Tuesday", exact: true }).click();
  await page.setViewportSize({ width: 320, height: 800 });
  await screenshot(page, testInfo, "teaching-days-edit-mobile.png");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByRole("button", { name: "Save student" }).click();
  expect(await page.evaluate(() => window.__testStudents.find(s => s.id === 'new-student').teachingDays)).toEqual([2]);
  await page.getByRole("button", { name: "Weekly student", exact: true }).click();
  await expect(page.getByLabel("Teaching time", { exact: true })).toHaveText("6:00 PM");
  await expect(page.getByRole("button", { name: /taught/ }).filter({ hasText: /^\d+$/ })).toHaveCount(1);
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("button", { name: "Students", exact: true }).click();
  await page.getByRole("button", { name: "Edit Weekly student" }).click();
  await editor.getByRole("button", { name: "Tuesday", exact: true }).click();
  await editor.getByRole("button", { name: "Remove time" }).click();
  await page.getByRole("button", { name: "Save student" }).click();
  await page.getByRole("button", { name: "Weekly student", exact: true }).click();
  await expect(scheduled).toHaveCount(0);
  await expect(page.getByLabel("Teaching time", { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => Object.keys(window.__testStudents.find(s => s.id === 'new-student').sessions).length)).toBe(1);
});

test("profile photos load without a referrer and fall back to the Google provider", async ({ page }) => {
  const photo = "https://photos.example.test/google.png";
  await page.route(photo, async (route) => {
    expect(route.request().headers().referer).toBeUndefined();
    await route.fulfill({ path: "public/favicon.png", contentType: "image/png" });
  });
  await page.route("https://photos.example.test/broken.png", (route) => route.fulfill({ status: 404, body: "Missing photo" }));
  await setup(page, {
    photoURL: "https://photos.example.test/broken.png",
    providerData: [{ providerId: "google.com", photoURL: photo }],
  });
  await nav(page).getByRole("button", { name: "Profile", exact: true }).click();
  const image = page.locator("main").getByRole("img", { name: "Jordan Taylor", exact: true });
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute("src", photo);
  expect(await image.evaluate((element) => element.complete && element.naturalWidth > 0)).toBeTruthy();
  await expect(image).toHaveAttribute("referrerpolicy", "no-referrer");
});

test("dark mode stays synchronized and persists; sign-out and sign-in work", async ({
  page,
}, testInfo) => {
  await setup(page);
  await nav(page).getByRole("button", { name: "Profile", exact: true }).click();
  await page
    .getByRole("button", { name: "Switch to dark mode" })
    .last()
    .click();
  await expect(page.locator("html")).toHaveClass("dark");
  await expect(
    page.getByRole("button", { name: "Switch to light mode" }),
  ).toHaveCount(2);
  await screenshot(page, testInfo, "profile-dark.png");
  await page.reload();
  await expect(page.locator("html")).toHaveClass("dark");
  await screenshot(page, testInfo, "calendar-dark.png");
  await nav(page).getByRole("button", { name: "Profile", exact: true }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(
    page.getByRole("heading", { name: "Profile & preferences" }),
  ).toBeVisible();
});

test("mobile screens fit without horizontal scrolling", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setup(page);
  const mobile = page.getByRole("navigation", { name: "Mobile navigation" });
  for (const screen of ["Overview", "Calendar", "Students", "Profile"]) {
    await mobile.getByRole("button", { name: screen, exact: true }).click();
    await screenshot(page, testInfo, `mobile-${screen.toLowerCase()}.png`);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.setViewportSize({ width: 320, height: 740 });
  await mobile.getByRole("button", { name: "Calendar", exact: true }).click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test("note drafts survive student changes, failed saves, and offline mode", async ({ page }) => {
  await setup(page);
  const note = page.getByLabel("Note", { exact: true });
  await note.fill("Alex draft");
  await page.getByRole("button", { name: "Next student", exact: true }).click();
  await note.fill("Sam draft");
  await page.getByRole("button", { name: "Previous student", exact: true }).click();
  await expect(note).toHaveValue("Alex draft");
  await page.evaluate(() => { window.__failNextSave = true; });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(note).toHaveValue("Alex draft");
  await expect(page.getByRole("status")).toHaveText("Not saved · try again");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "onLine", { configurable: true, value: false });
    window.dispatchEvent(new Event("offline"));
  });
  await expect(page.getByRole("button", { name: "Save", exact: true })).toBeDisabled();
  await expect(page.getByRole("status")).toHaveText("Offline · reconnect to save");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
    window.dispatchEvent(new Event("online"));
    window.__holdSave = true;
  });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Saving…");
  await note.fill("Newer Alex draft");
  await page.evaluate(() => { window.__holdSave = false; window.__finishSave(); });
  await expect(page.getByRole("status")).toHaveText("Unsaved changes");
  await expect(note).toHaveValue("Newer Alex draft");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("All saved");
  await page.getByRole("button", { name: "Next student", exact: true }).click();
  await expect(note).toHaveValue("Sam draft");
  await nav(page).getByRole("button", { name: "Profile", exact: true }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.getByRole("alertdialog")).toContainText("Sign out without saving?");
  await page.getByRole("button", { name: "Stay here", exact: true }).click();
  await nav(page).getByRole("button", { name: "Calendar", exact: true }).click();
  await expect(note).toHaveValue("Sam draft");
  const warning = page.waitForEvent("dialog");
  const reload = page.reload({ timeout: 3000 }).catch(() => null);
  const dialog = await warning;
  expect(dialog.type()).toBe("beforeunload");
  await dialog.dismiss();
  await reload;
  await expect(note).toHaveValue("Sam draft");
});

test("class entry asks before discarding edits", async ({ page }) => {
  await setup(page);
  const date = new Date();
  const label = new Date(date.getFullYear(), date.getMonth(), 1).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  await page.getByRole("button", { name: label, exact: true }).click();
  await page.getByLabel("Class notes", { exact: true }).fill("Keep this draft");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Keep editing", exact: true }).click();
  await expect(page.getByLabel("Class notes", { exact: true })).toHaveValue("Keep this draft");
  await page.getByRole("dialog").getByRole("button", { name: "Cancel", exact: true }).click();
  await page.getByRole("button", { name: "Discard changes", exact: true }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByRole("button", { name: label, exact: true }).click();
  await expect(page.getByLabel("Class notes", { exact: true })).toHaveValue("");
});

test("calendar month arrows stay fixed throughout the year", async ({ page }) => {
  await setup(page);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const previous = page.getByRole("button", { name: "Previous month", exact: true });
    const next = page.getByRole("button", { name: "Next month", exact: true });
    const original = await Promise.all([previous.boundingBox(), next.boundingBox()]);
    for (let month = 0; month < 12; month++) {
      await next.click();
      for (const [index, button] of [previous, next].entries()) {
        const bounds = await button.boundingBox();
        expect(bounds.x).toBeCloseTo(original[index].x, 1);
        expect(bounds.y).toBeCloseTo(original[index].y, 1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    }
  }
});

test("today shortcut and home-screen installation help", async ({ page }) => {
  await setup(page);
  const currentMonth = new Date().toLocaleDateString("en", { month: "long" });
  await page.getByRole("button", { name: "Previous month", exact: true }).click();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(page.getByRole("heading", { name: currentMonth, exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Today", exact: true })).toHaveCount(0);
  await nav(page).getByRole("button", { name: "Profile", exact: true }).click();
  await expect(page.getByText("2.2", { exact: true })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("button", { name: "Add to Home Screen" })).toBeVisible();
  await page.locator("summary").filter({ hasText: "Step-by-step instructions" }).click();
  await expect(page.getByText(/Open Tuday in Safari/)).toBeVisible();
  await page.goto("/not-a-page");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await page.getByRole("link", { name: "Back to Tuday" }).click();
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test("homepage FAQ supports keyboard interaction and mobile layout", async ({ page }, testInfo) => {
  await setup(page, { signedIn: false });
  await page.getByRole("navigation", { name: "Homepage navigation" }).getByRole("link", { name: "FAQ", exact: true }).click();
  const question = page.getByRole("button", { name: "Does Tuday collect tuition payments?" });
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/It does not transfer money/)).toBeVisible();
  await page.keyboard.press("Space");
  await expect(question).toHaveAttribute("aria-expanded", "false");
  await page.setViewportSize({ width: 390, height: 844 });
  await question.click();
  await screenshot(page, testInfo, "homepage-faq-mobile.png");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});

test("welcome, empty, unauthorized-domain, loading, and not-found states", async ({
  page,
}, testInfo) => {
  await setup(page, { signedIn: false });
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();
  await screenshot(page, testInfo, "welcome-desktop.png");
  await page.setViewportSize({ width: 390, height: 844 });
  await screenshot(page, testInfo, "welcome-mobile.png");
  const installCard = page.getByRole("region", { name: "Add Tuday to your Home Screen" });
  const preview = page.locator(".welcome-preview");
  const previewBounds = await preview.boundingBox();
  const installBounds = await installCard.boundingBox();
  expect(installBounds.y).toBeGreaterThan(previewBounds.y + previewBounds.height);
  await installCard.scrollIntoViewIfNeeded();
  await expect(installCard.getByRole("heading", { name: "Add to Home Screen" })).toBeVisible();
  await screenshot(page, testInfo, "welcome-install-mobile.png");
  await page.goto("/not-a-page");
  await expect(page.getByRole("link", { name: "Back to Tuday" })).toBeVisible();
  await page.unrouteAll();
  await setup(page, { empty: true });
  await expect(
    page.getByRole("button", { name: "Add a student", exact: true }),
  ).toBeVisible();
  await page.unrouteAll();
  await setup(page, {
    error: {
      code: "auth/unauthorized-domain",
      message: "Firebase: Error (auth/unauthorized-domain).",
    },
  });
  await expect(page.getByText("127.0.0.1", { exact: true })).toBeVisible();
  await expect(page.getByText(/local .env/)).not.toBeVisible();
  await page.unrouteAll();
  await setup(page, { loading: true });
  await expect(page.getByRole("status")).toContainText(
    "Your Tutoring Space",
  );
});
