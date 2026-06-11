// Per-browser record of which chapters the reader has opened. Powers the
// read-state ticks in the chapter list. localStorage only (no auth), like the
// other client stores.

type Store = Record<string, string[]>; // mangaId -> read chapterId[]

const STORAGE_KEY = "manga:read";
const EMPTY: Store = {};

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

/** Read chapter ids for one manga. */
export const getReadIds = (store: Store, mangaId: string): string[] =>
  store[mangaId] ?? [];

/** Mark a chapter as read. No-op (and no write) if already recorded. */
export const markChapterRead = (mangaId: string, chapterId: string): void => {
  const store = read();
  const ids = store[mangaId] ?? [];
  if (ids.includes(chapterId)) return;
  write({ ...store, [mangaId]: [...ids, chapterId] });
};
