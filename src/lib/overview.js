import { generateDateKey, getDaysInMonth } from "./date";

export const DEFAULT_SLOTS = 12; // Three classes a week for a month.

/** Slots to show: 12, plus another row whenever the last one fills up. */
export function getSlotCount(values, columns) {
  const used = values.findLastIndex(Boolean) + 1;
  return Math.max(DEFAULT_SLOTS, (Math.floor(used / columns) + 1) * columns);
}

export const getMonthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

/** Days marked as taught in a "YYYY-MM" month, in order. */
export function getTaughtDays(student, monthKey) {
  return Object.entries(student?.sessions || {})
    .filter(([key, session]) => key.startsWith(`${monthKey}-`) && session?.taught)
    .map(([key]) => Number(key.split("-")[2]))
    .sort((a, b) => a - b);
}

const draftDays = (draft) => [...new Set(draft.values.filter(Boolean).map(Number))].sort((a, b) => a - b);
const sameDays = (a, b) => a.join() === b.join();

// A draft is { base, values }: the taught days it started from and the typed
// cells. Comparing the two means only dates the tutor changed here are saved,
// so a class recorded meanwhile on another device is left alone.
export const isDraftDirty = (draft) => !!draft && !sameDays(draft.base, draftDays(draft));

export function getValues(student, monthKey, draft) {
  const days = getTaughtDays(student, monthKey);
  // Once saved, a draft only keeps cells in place; records changed elsewhere win.
  if (draft && (isDraftDirty(draft) || sameDays(draft.base, days))) return draft.values;
  return days.map(String);
}

export function editDraft(student, monthKey, draft, index, text) {
  const values = getValues(student, monthKey, draft);
  const next = Array.from({ length: Math.max(values.length, index + 1) }, (_, i) => values[i] ?? "");
  next[index] = text;
  return { base: values === draft?.values ? draft.base : getTaughtDays(student, monthKey), values: next };
}

/** Allows partial typing such as "3", but not dates the month doesn't have. */
export function cleanDay(text, monthKey) {
  const day = text.replace(/\D/g, "").slice(0, 2);
  const [year, month] = monthKey.split("-").map(Number);
  if (day && (Number(day) < 1 || Number(day) > getDaysInMonth(year, month - 1))) return null;
  return day && String(Number(day));
}

/** Field changes for a draft. `undefined` removes the field. */
export function getSessionChanges(student, monthKey, draft) {
  if (!draft) return [];
  const [year, month] = monthKey.split("-").map(Number);
  const days = draftDays(draft);
  const change = (day, taught) => {
    const key = generateDateKey(year, month - 1, day);
    const session = student.sessions?.[key];
    if (!!session?.taught === taught) return [];
    // A date with a note or payment keeps them and only stops counting as a class.
    if (taught || session.topic?.trim() || session.feePaid) return [[["sessions", key, "taught"], taught]];
    return [[["sessions", key], undefined]];
  };
  return [
    ...draft.base.filter((day) => !days.includes(day)).flatMap((day) => change(day, false)),
    ...days.filter((day) => !draft.base.includes(day)).flatMap((day) => change(day, true)),
  ];
}

/** The draft after `saved` was stored, keeping anything typed in the meantime. */
export function settleDraft(current, saved) {
  if (!current || !saved) return current;
  const base = draftDays(saved);
  if (current.values !== saved.values) return { base, values: current.values };
  // Blank out repeated dates without moving the other cells.
  return { base, values: saved.values.map((value, i) => (saved.values.indexOf(value) === i ? value : "")) };
}
