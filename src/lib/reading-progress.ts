import type { ReadingProgress } from "@/types/manga";

// Per-browser reading position, stored in localStorage (no auth).
//
// Powers the "Continue reading" home section. One entry per manga; reading a
// new chapter overwrites the prior position for that manga. When a backend
// with accounts exists, this moves server-side keyed by user.

const STORAGE_KEY = "manga:progress";

/** Map of `mangaId -> ReadingProgress`. */
type ProgressStore = Record<string, ReadingProgress>;

const isBrowser = (): boolean => typeof window !== "undefined";

const read = (): ProgressStore => {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressStore) : {};
  } catch {
    return {};
  }
};

const write = (store: ProgressStore): void => {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Degrade silently.
  }
};

/** Record where the reader currently is. Pass an ISO timestamp for `now`. */
export const saveProgress = (
  mangaId: string,
  chapterId: string,
  pageIndex: number,
  now: string,
): void => {
  const store = read();
  store[mangaId] = { mangaId, chapterId, pageIndex, updatedAt: now };
  write(store);
};

/** Reading position for a single manga, if the reader has started it. */
export const getProgress = (mangaId: string): ReadingProgress | undefined =>
  read()[mangaId];

/** All in-progress reads, newest first — feeds the "Continue reading" row. */
export const getAllProgress = (): ReadingProgress[] =>
  Object.values(read()).sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );

/** Forget a manga's progress (e.g. user finished or dismissed it). */
export const clearProgress = (mangaId: string): void => {
  const store = read();
  delete store[mangaId];
  write(store);
};
