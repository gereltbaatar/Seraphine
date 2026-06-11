import type { ReactionType } from "@/types/manga";

// Client-side reaction de-duplication for the no-auth reader.
//
// The catalog stores reaction *counts* per chapter. Identity lives only in the
// browser: localStorage remembers which reaction (if any) this browser left on
// each chapter, so a user can't inflate counts by reloading. When a real
// backend exists, these helpers become the optimistic-update layer in front of
// an API call.

const STORAGE_KEY = "manga:reactions";

/** Map of `chapterId -> reaction this browser left`. */
type ReactionStore = Record<string, ReactionType>;

const isBrowser = (): boolean => typeof window !== "undefined";

const read = (): ReactionStore => {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ReactionStore) : {};
  } catch {
    return {};
  }
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const write = (store: ReactionStore): void => {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Storage full or disabled — degrade silently; counts just won't dedupe.
  }
  emit();
};

/** Subscribe to reaction changes (this tab via `emit`, other tabs via storage). */
export const subscribeReactions = (onChange: () => void): (() => void) => {
  listeners.add(onChange);
  if (isBrowser()) window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    if (isBrowser()) window.removeEventListener("storage", onChange);
  };
};

/** The reaction this browser has left on a chapter, if any. */
export const getMyReaction = (chapterId: string): ReactionType | undefined =>
  read()[chapterId];

/**
 * Toggle a reaction for a chapter and report how counts should change.
 *
 * Returns the delta the caller should apply to the chapter's reaction counts:
 * - First time      → `{ added }`
 * - Same reaction   → `{ removed }` (toggled off)
 * - Switch reaction → `{ added, removed }`
 */
export const toggleReaction = (
  chapterId: string,
  reaction: ReactionType,
): { added?: ReactionType; removed?: ReactionType } => {
  const store = read();
  const previous = store[chapterId];

  if (previous === reaction) {
    delete store[chapterId];
    write(store);
    return { removed: reaction };
  }

  store[chapterId] = reaction;
  write(store);
  return previous ? { added: reaction, removed: previous } : { added: reaction };
};
