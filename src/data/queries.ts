import type { Category, Chapter, Manga } from "@/types/manga";
import { categories, categoryById } from "./categories";
import { mangaById, mangas } from "./manga";

// Read-only selectors over the mock data. These mirror the queries a real
// backend would expose, so swapping the data source later only touches this
// file — the home/list components keep calling the same functions.

export const getAllManga = (): Manga[] => mangas;

export const getMangaById = (id: string): Manga | undefined => mangaById[id];

export const getAllCategories = (): Category[] => categories;

export const getCategoryById = (id: string): Category | undefined =>
  categoryById[id];

/** Resolve a manga's category references to full Category objects. */
export const getCategoriesForManga = (manga: Manga): Category[] =>
  manga.categoryIds
    .map((id) => categoryById[id])
    .filter((c): c is Category => Boolean(c));

export const getChapter = (
  mangaId: string,
  chapterId: string,
): Chapter | undefined =>
  mangaById[mangaId]?.chapters.find((c) => c.id === chapterId);

/** Previous/next chapter within the same manga, by chapter number. */
export const getAdjacentChapters = (
  mangaId: string,
  chapterId: string,
): { prev?: Chapter; next?: Chapter } => {
  const manga = mangaById[mangaId];
  if (!manga) return {};
  const sorted = [...manga.chapters].sort((a, b) => a.number - b.number);
  const idx = sorted.findIndex((c) => c.id === chapterId);
  if (idx === -1) return {};
  return { prev: sorted[idx - 1], next: sorted[idx + 1] };
};

// --- Home page sections -----------------------------------------------------

const byViewsDesc = (a: Manga, b: Manga) => b.views - a.views;
const byUpdatedDesc = (a: Manga, b: Manga) =>
  Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
const byCreatedDesc = (a: Manga, b: Manga) =>
  Date.parse(b.createdAt) - Date.parse(a.createdAt);

/** Highest view counts overall. */
export const getTrending = (limit = 8): Manga[] =>
  [...mangas].sort(byViewsDesc).slice(0, limit);

/** Most popular among recently updated titles. */
export const getPopularThisWeek = (limit = 8): Manga[] =>
  [...mangas].sort(byUpdatedDesc).slice(0, limit).sort(byViewsDesc);

/** Newest titles by creation date. */
export const getNewReleases = (limit = 8): Manga[] =>
  [...mangas].sort(byCreatedDesc).slice(0, limit);

/** Editor's picks — here, the highest rated. */
export const getRecommended = (limit = 8): Manga[] =>
  [...mangas].sort((a, b) => b.rating - a.rating).slice(0, limit);

/** Featured titles for the hero carousel (top rated + ongoing). */
export const getFeatured = (limit = 5): Manga[] =>
  [...mangas]
    .filter((m) => m.status === "ongoing")
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);

/** Simple title/description search for the list page. */
export const searchManga = (query: string): Manga[] => {
  const q = query.trim().toLowerCase();
  if (!q) return mangas;
  return mangas.filter(
    (m) =>
      m.title.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q),
  );
};

/** All manga in a given category. */
export const getMangaByCategory = (categoryId: string): Manga[] =>
  mangas.filter((m) => m.categoryIds.includes(categoryId));
