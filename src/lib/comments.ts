// Per-browser chapter comments, stored in localStorage (no auth). Mirrors the
// reactions / manga-status stores: a flat list under one key, with a subscribe
// + snapshot pair so components can read it hydration-safely. Becomes the
// optimistic layer in front of a real comments API later.

export type ChapterComment = {
  id: string;
  chapterId: string;
  author: string;
  text: string;
  createdAt: string;
};

type Store = ChapterComment[];

const STORAGE_KEY = "manga:comments";
const EMPTY: Store = [];

const isBrowser = (): boolean => typeof window !== "undefined";

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const read = (): Store => {
  if (!isBrowser()) return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Store) : EMPTY;
  } catch {
    return EMPTY;
  }
};

const write = (store: Store): void => {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // storage full/disabled — degrade silently
  }
  emit();
};

let cachedRaw: string | null = null;
let cachedStore: Store = EMPTY;

export const subscribe = (onChange: () => void): (() => void) => {
  listeners.add(onChange);
  if (isBrowser()) window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    if (isBrowser()) window.removeEventListener("storage", onChange);
  };
};

export const getSnapshot = (): Store => {
  const raw = isBrowser()
    ? (window.localStorage.getItem(STORAGE_KEY) ?? "")
    : "";
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedStore = raw ? (JSON.parse(raw) as Store) : EMPTY;
  }
  return cachedStore;
};

export const getServerSnapshot = (): Store => EMPTY;

/** Comments for one chapter, newest first. */
export const getComments = (store: Store, chapterId: string): ChapterComment[] =>
  store
    .filter((c) => c.chapterId === chapterId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

export const addComment = (
  chapterId: string,
  author: string,
  text: string,
): void => {
  const comment: ChapterComment = {
    id: crypto.randomUUID(),
    chapterId,
    author,
    text,
    createdAt: new Date().toISOString(),
  };
  write([comment, ...read()]);
};

export const removeComment = (id: string): void => {
  write(read().filter((c) => c.id !== id));
};
