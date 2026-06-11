// Per-browser, per-manga UI state for the detail page: the reader's like/dislike
// and whether they've saved the title. Like reactions.ts and reading-progress.ts
// this lives only in localStorage (no auth) and becomes the optimistic layer in
// front of a real API later. A saved title is what powers the "My Loved" list.

export type MangaReaction = "like" | "dislike";

export type MangaStatus = {
  reaction?: MangaReaction;
  saved?: boolean;
};

type Store = Record<string, MangaStatus>;

const STORAGE_KEY = "manga:status";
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

// `useSyncExternalStore` needs a snapshot with a stable reference between calls
// when nothing changed, so cache the parsed store keyed by the raw string.
let cachedRaw: string | null = null;
let cachedStore: Store = EMPTY;

export const subscribe = (onChange: () => void): (() => void) => {
  listeners.add(onChange);
  // `storage` fires for changes in *other* tabs; `emit()` covers this one.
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

/** Toggle like/dislike: clicking the active one clears it. */
export const toggleReaction = (mangaId: string, reaction: MangaReaction) => {
  const store = read();
  const current = store[mangaId] ?? {};
  const next = current.reaction === reaction ? undefined : reaction;
  write({ ...store, [mangaId]: { ...current, reaction: next } });
};

export const toggleSaved = (mangaId: string) => {
  const store = read();
  const current = store[mangaId] ?? {};
  write({ ...store, [mangaId]: { ...current, saved: !current.saved } });
};
