import { test, expect } from "@playwright/test";

// Mock only the auth and persistence boundaries; exercise the real UI and dashboard logic.
// These modules are intercepted by Playwright and never included in the shipped app.
async function setup(
  page,
  { signedIn = true, empty = false, error = null, loading = false } = {},
) {
  await page.addInitScript(
    ({ signedIn, empty, error, loading }) => {
      const date = new Date();
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      window.__testUser = signedIn
        ? {
            uid: "test-tutor",
            displayName: "Jordan Taylor",
            email: "jordan@example.test",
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
    { signedIn, empty, error, loading },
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
    export async function addStudent(uid, name) { const id = 'new-student'; emit([...snapshot(), { id, name, sessions: {}, todo: '' }]); return { id }; }
    export async function updateStudent(uid, id, patch) { if (window.__failNextSave) { window.__failNextSave = false; throw new Error('Test save failed. Please try again.'); } emit(snapshot().map(s => s.id === id ? {...s, ...patch} : s)); }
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
  await dialog.getByRole("switch", { name: /Class taught/ }).click();
  await dialog.getByRole("switch", { name: /Payment received/ }).click();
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
    dialog.getByRole("switch", { name: /Class taught/ }),
  ).toBeChecked();
  await expect(
    dialog.getByRole("switch", { name: /Payment received/ }),
  ).toBeChecked();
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
  await page.getByLabel("New name for Alex Morgan").fill("Alex Rivera");
  await page.getByRole("button", { name: "Save student name" }).click();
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
  await page.getByLabel("Student name", { exact: true }).fill("Noah Lee");
  await page.getByRole("button", { name: "Add student", exact: true }).click();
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

test("today shortcut and home-screen installation help", async ({ page }) => {
  await setup(page);
  const currentMonth = new Date().toLocaleDateString("en", { month: "long" });
  await page.getByRole("button", { name: "Previous month", exact: true }).click();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(page.getByRole("heading", { name: currentMonth, exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Today", exact: true })).toHaveCount(0);
  await nav(page).getByRole("button", { name: "Profile", exact: true }).click();
  await expect(page.getByText("2.2", { exact: true })).toBeVisible();
  await page.locator("summary").filter({ hasText: "Add to Home Screen" }).click();
  await expect(page.getByText(/Open Tuday in Safari/)).toBeVisible();
  await page.goto("/not-a-page");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await page.getByRole("link", { name: "Back to Tuday" }).click();
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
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
    "Opening your workspace",
  );
});
