import {
  DEFAULT_OVERLAY_COLOR,
  DEFAULT_OVERLAY_OPACITY,
  EMPTY_REACTIONS,
} from "@/types/manga";
import type { Category, Chapter, Manga } from "@/types/manga";

// Convert Supabase rows (snake_case) into the app's domain types (camelCase).
// Kept in one place so the query layer is the only thing that knows the DB shape.

type ChapterRow = {
  id: string;
  manga_id: string;
  number: number;
  title: string;
  pages: string[];
  created_at: string;
};

type MangaRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: Manga["status"];
  cover_image: string;
  banner_image: string;
  chapter_count: number;
  views: number;
  rating: number | string;
  created_at: string;
  updated_at: string;
};

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  overlay_color?: string | null;
  overlay_opacity?: number | string | null;
  sort_order?: number | null;
};

export const toCategory = (row: CategoryRow): Category => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  image: row.image ?? "",
  overlayColor: row.overlay_color ?? DEFAULT_OVERLAY_COLOR,
  overlayOpacity:
    row.overlay_opacity == null
      ? DEFAULT_OVERLAY_OPACITY
      : Number(row.overlay_opacity),
  sortOrder: row.sort_order ?? 0,
});

export const toChapter = (row: ChapterRow): Chapter => ({
  id: row.id,
  mangaId: row.manga_id,
  number: row.number,
  title: row.title,
  pages: row.pages ?? [],
  createdAt: row.created_at,
  // Reaction counts aren't stored on the chapter; they're derived from the
  // chapter_reactions table. Start empty — the reader can fetch live counts
  // separately if needed.
  reactions: { ...EMPTY_REACTIONS },
});

// A manga joined with its chapters and category ids. `chapters`/`categoryIds`
// default to empty when the query didn't include them.
export const toManga = (
  row: MangaRow,
  chapters: ChapterRow[] = [],
  categoryIds: string[] = [],
): Manga => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  description: row.description,
  status: row.status,
  coverImage: row.cover_image,
  bannerImage: row.banner_image,
  categoryIds,
  chapterCount: row.chapter_count,
  chapters: [...chapters]
    .sort((a, b) => a.number - b.number)
    .map(toChapter),
  views: row.views,
  rating: typeof row.rating === "string" ? Number(row.rating) : row.rating,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});
