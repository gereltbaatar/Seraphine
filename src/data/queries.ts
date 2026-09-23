import { createClient } from "@/lib/supabase/server";
import type { Category, Chapter, Manga } from "@/types/manga";

import { toCategory, toChapter, toManga } from "./mappers";

// Read-only selectors backed by Supabase. All run on the server (Server
// Components / Server Actions) via the SSR client.

const MANGA_COLS =
  "id, slug, title, description, status, cover_image, banner_image, chapter_count, views, rating, created_at, updated_at";

const CATEGORY_COLS =
  "id, name, slug, image, overlay_color, overlay_opacity, sort_order";

// --- Categories -------------------------------------------------------------

export const getAllCategories = async (): Promise<Category[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select(CATEGORY_COLS)
    .order("sort_order")
    .order("name");
  return (data ?? []).map(toCategory);
};

// Categories that are ready to show as home page cards. A category with no
// uploaded art would render as a bare colour tile, so it's held back until the
// admin gives it an image.
export const getCategoryCards = async (): Promise<Category[]> => {
  const categories = await getAllCategories();
  return categories.filter((c) => c.image !== "");
};

// How many manga sit in each category, keyed by category id. Powers the count
// line on the home cards and the admin list in one round trip.
export const getCategoryCounts = async (): Promise<Record<string, number>> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("manga_categories")
    .select("category_id");
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    counts[row.category_id] = (counts[row.category_id] ?? 0) + 1;
  }
  return counts;
};

export const getCategoryById = async (
  id: string,
): Promise<Category | undefined> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select(CATEGORY_COLS)
    .eq("id", id)
    .maybeSingle();
  return data ? toCategory(data) : undefined;
};

// Resolve a manga's category id references to full Category objects. Sync —
// the manga already carries categoryIds, so we just look them up.
export const getCategoriesForManga = async (
  manga: Manga,
): Promise<Category[]> => {
  if (manga.categoryIds.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select(CATEGORY_COLS)
    .in("id", manga.categoryIds);
  return (data ?? []).map(toCategory);
};

// --- Manga + chapters -------------------------------------------------------

const categoryIdsFor = async (mangaId: string): Promise<string[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("manga_categories")
    .select("category_id")
    .eq("manga_id", mangaId);
  return (data ?? []).map((r) => r.category_id);
};

export const getAllManga = async (): Promise<Manga[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .order("updated_at", { ascending: false });
  return (data ?? []).map((m) => toManga(m));
};

// Full manga with its chapters and category ids — for the detail page.
export const getMangaById = async (
  id: string,
): Promise<Manga | undefined> => {
  const supabase = await createClient();
  const [{ data: manga }, { data: chapters }, categoryIds] = await Promise.all([
    supabase.from("manga").select(MANGA_COLS).eq("id", id).maybeSingle(),
    supabase
      .from("chapters")
      .select("id, manga_id, number, title, pages, created_at")
      .eq("manga_id", id)
      .order("number"),
    categoryIdsFor(id),
  ]);
  if (!manga) return undefined;
  return toManga(manga, chapters ?? [], categoryIds);
};

// Same as getMangaById but keyed by the URL slug. Powers /manga/[slug].
export const getMangaBySlug = async (
  slug: string,
): Promise<Manga | undefined> => {
  const supabase = await createClient();
  const { data: manga } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .eq("slug", slug)
    .maybeSingle();
  if (!manga) return undefined;

  const [{ data: chapters }, categoryIds] = await Promise.all([
    supabase
      .from("chapters")
      .select("id, manga_id, number, title, pages, created_at")
      .eq("manga_id", manga.id)
      .order("number"),
    categoryIdsFor(manga.id),
  ]);
  return toManga(manga, chapters ?? [], categoryIds);
};

export const getChapter = async (
  mangaId: string,
  chapterId: string,
): Promise<Chapter | undefined> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("chapters")
    .select("id, manga_id, number, title, pages, created_at")
    .eq("id", chapterId)
    .eq("manga_id", mangaId)
    .maybeSingle();
  return data ? toChapter(data) : undefined;
};

// Previous/next chapter within the same manga, by chapter number.
export const getAdjacentChapters = async (
  mangaId: string,
  chapterId: string,
): Promise<{ prev?: Chapter; next?: Chapter }> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("chapters")
    .select("id, manga_id, number, title, pages, created_at")
    .eq("manga_id", mangaId)
    .order("number");
  const chapters = (data ?? []).map(toChapter);
  const idx = chapters.findIndex((c) => c.id === chapterId);
  if (idx === -1) return {};
  return { prev: chapters[idx - 1], next: chapters[idx + 1] };
};

// --- Home page sections -----------------------------------------------------

export const getTrending = async (limit = 8): Promise<Manga[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .order("views", { ascending: false })
    .limit(limit);
  return (data ?? []).map((m) => toManga(m));
};

export const getPopularThisWeek = async (limit = 8): Promise<Manga[]> => {
  const supabase = await createClient();
  // Most viewed among recently updated.
  const { data } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .order("updated_at", { ascending: false })
    .limit(limit);
  return (data ?? [])
    .map((m) => toManga(m))
    .sort((a, b) => b.views - a.views);
};

export const getNewReleases = async (limit = 8): Promise<Manga[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map((m) => toManga(m));
};

export const getThisSeason = async (limit = 8): Promise<Manga[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .order("updated_at", { ascending: false })
    .limit(limit * 2);
  return (data ?? [])
    .map((m) => toManga(m))
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
};

export const getRecommended = async (limit = 8): Promise<Manga[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .order("rating", { ascending: false })
    .limit(limit);
  return (data ?? []).map((m) => toManga(m));
};

export const getFeatured = async (limit = 5): Promise<Manga[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .eq("status", "ongoing")
    .order("rating", { ascending: false })
    .limit(limit);
  return (data ?? []).map((m) => toManga(m));
};

// --- Search / category ------------------------------------------------------

export const searchManga = async (query: string): Promise<Manga[]> => {
  const supabase = await createClient();
  const q = query.trim();
  if (!q) return getAllManga();
  const { data } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .or(`title.ilike.%${q}%,description.ilike.%${q}%`)
    .order("views", { ascending: false });
  return (data ?? []).map((m) => toManga(m));
};

export const getMangaByCategory = async (
  categoryId: string,
): Promise<Manga[]> => {
  const supabase = await createClient();
  const { data: links } = await supabase
    .from("manga_categories")
    .select("manga_id")
    .eq("category_id", categoryId);
  const ids = (links ?? []).map((r) => r.manga_id);
  if (ids.length === 0) return [];
  const { data } = await supabase
    .from("manga")
    .select(MANGA_COLS)
    .in("id", ids)
    .order("views", { ascending: false });
  return (data ?? []).map((m) => toManga(m));
};
