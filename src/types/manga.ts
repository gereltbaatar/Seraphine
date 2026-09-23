// Core domain types for the manga/webtoon reader.
//
// These are shaped like a relational schema (entities reference each other by
// id) so the mock TypeScript data can later be replaced by a real database
// (Postgres/Supabase) with a mechanical migration. See docs/plans for the
// schema design notes.

/** A genre/category. Manga reference these by id via `categoryIds`. */
export type Category = {
  id: string;
  /** Display name, e.g. "Adal yavdal" / "Action". */
  name: string;
  /** URL-safe identifier, e.g. "action". */
  slug: string;
  /**
   * Background art for the category card on the home page. Empty when no image
   * has been uploaded yet — the card then renders as a flat `overlayColor` tile.
   */
  image: string;
  /** CSS colour drawn over `image` on the card, e.g. "#111827". */
  overlayColor: string;
  /** Opacity of the overlay layer, 0–1. */
  overlayOpacity: number;
  /** Manual position in the home grid; lower comes first, ties break by name. */
  sortOrder: number;
};

/** Overlay defaults for a category that hasn't been styled yet. */
export const DEFAULT_OVERLAY_COLOR = "#111827";
export const DEFAULT_OVERLAY_OPACITY = 0.45;

/** Publication status of a manga. */
export type MangaStatus = "ongoing" | "completed" | "ended";

/** The fixed set of emoji reactions a reader can leave on a chapter. */
export type ReactionType = "like" | "love" | "funny" | "wow" | "sad";

/** Reaction counts for a single chapter, keyed by reaction type. */
export type ChapterReactions = Record<ReactionType, number>;

/** A single readable chapter. `pages` are ordered image URLs (top-to-bottom). */
export type Chapter = {
  id: string;
  /** The manga this chapter belongs to. */
  mangaId: string;
  /** Sequential chapter number (1, 2, 3 …). */
  number: number;
  title: string;
  /** Ordered list of page image URLs. */
  pages: string[];
  /** ISO 8601 timestamp. */
  createdAt: string;
  reactions: ChapterReactions;
};

/** A manga/webtoon catalog entry with its chapters. */
export type Manga = {
  id: string;
  /** URL-safe identifier, used in /manga/[slug]. */
  slug: string;
  title: string;
  description: string;
  status: MangaStatus;
  /** Portrait cover image (used in cards/lists). */
  coverImage: string;
  /** Wide banner image (used in the hero carousel). */
  bannerImage: string;
  /** References to `Category.id`. */
  categoryIds: string[];
  /** Denormalized convenience field; equals `chapters.length`. */
  chapterCount: number;
  chapters: Chapter[];
  /** Total view count, used for "popular"/"trending" ordering. */
  views: number;
  /** Average rating, 0–5. */
  rating: number;
  /** ISO 8601 timestamp. */
  createdAt: string;
  /** ISO 8601 timestamp. */
  updatedAt: string;
};

/**
 * Per-browser reading position. Stored in localStorage (no auth), NOT in the
 * catalog/mock data. Powers the "Continue reading" home section.
 */
export type ReadingProgress = {
  mangaId: string;
  chapterId: string;
  /** Index into `Chapter.pages` the reader last reached. */
  pageIndex: number;
  /** ISO 8601 timestamp of last read. */
  updatedAt: string;
};

/** Empty reaction tally — useful as a default when seeding new chapters. */
export const EMPTY_REACTIONS: ChapterReactions = {
  like: 0,
  love: 0,
  funny: 0,
  wow: 0,
  sad: 0,
};

/** Display metadata for each reaction type (emoji + label). */
export const REACTION_META: Record<
  ReactionType,
  { emoji: string; label: string }
> = {
  like: { emoji: "👍", label: "Таалагдсан" },
  love: { emoji: "❤️", label: "Хайртай" },
  funny: { emoji: "😂", label: "Хөгжилтэй" },
  wow: { emoji: "😮", label: "Гайхалтай" },
  sad: { emoji: "😢", label: "Гунигтай" },
};
