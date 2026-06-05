# Manga Reader — Data Model & Mock Data Design

**Date:** 2026-06-05
**Status:** Implemented (mock layer)

## Goal

A **free, no-login** manga/webtoon reader. Users open the site, browse, click a
title, and read immediately. No authentication anywhere in the flow.

This document records the data model decisions and how the current TypeScript
mock layer maps to a future real database.

## Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Data layer (now) | TypeScript mock fixtures in `src/data/` | Build the UI immediately; types are shaped relationally so a DB drops in later. |
| Chapter pages | `pages: string[]` (ordered image URLs) | Matches a top-to-bottom reader; simplest thing that works. |
| Reactions | Fixed emoji set, counts per chapter, dedup in `localStorage` | No identity needed for a no-auth site. |
| Categories | Separate `Category` list, referenced by `categoryIds` | Single source of truth for filters/sidebar; mirrors a join table. |
| Field naming | Clean names (`description`, `status`, `chapters`…) | Replaces the original typo'd fields. |

## Schema evolution from the original

The original draft schema was:

```ts
{ name, des, champterCount, stasus, categoryIds, chamtersId, mainImage }
```

Changes made and why:

- `name` → `title`; `des` → `description`; `stasus` → `status`;
  `champterCount` → `chapterCount`; `chamtersId` → `chapters` (typo fixes).
- `chaptersId: array` (ids only) → `chapters: Chapter[]` (full embedded
  objects). The reader needs page images and reactions, not just ids.
- `mainImage: text` → split into `coverImage` (portrait, for cards) and
  `bannerImage` (wide, for the hero carousel) — different aspect ratios.
- Added `views`, `rating`, `createdAt`, `updatedAt` to drive the home-page
  sections (Trending, Popular, New Releases, Recommended) and ordering.

## Entities

```
Category { id, name, slug }

Manga {
  id, title, description, status,
  coverImage, bannerImage,
  categoryIds: string[]   // -> Category.id
  chapterCount,           // denormalized = chapters.length
  chapters: Chapter[],
  views, rating, createdAt, updatedAt
}

Chapter {
  id, mangaId, number, title,
  pages: string[],        // ordered image URLs
  createdAt,
  reactions: { like, love, funny, wow, sad }  // counts
}

ReadingProgress { mangaId, chapterId, pageIndex, updatedAt }
  // client-only (localStorage), NOT in the catalog
```

`status` is one of `ongoing | completed | ended`.

## Why reactions and progress are client-side

With no accounts, "did *this person* already react?" and "where did *this
person* stop reading?" can only be answered per-browser. So:

- The catalog stores reaction **counts**. `src/lib/reactions.ts` keeps, in
  `localStorage`, which single reaction this browser left on each chapter, and
  returns the count delta to apply (add / remove / switch).
- `src/lib/reading-progress.ts` keeps one `ReadingProgress` per manga in
  `localStorage`, powering the "Continue reading" home row.

Both libraries are SSR-safe (guard on `typeof window`) and degrade silently if
storage is unavailable.

## File layout

```
src/types/manga.ts        # all domain types + REACTION_META / EMPTY_REACTIONS
src/data/categories.ts    # mock categories + categoryById lookup
src/data/manga.ts         # mock manga catalog (8 titles) + mangaById lookup
src/data/queries.ts       # read-only selectors (home sections, search, nav)
src/data/index.ts         # barrel
src/lib/reactions.ts      # localStorage reaction dedup
src/lib/reading-progress.ts  # localStorage reading position
```

UI components import only from `@/data` (selectors) and `@/lib/*` — never the
raw arrays directly. This is the seam to swap for a backend.

## Migration path to a real database

The selectors in `src/data/queries.ts` are the only API the UI sees, so the
swap is contained. A relational mapping (e.g. Postgres/Supabase):

- `categories` table → `Category`.
- `manga` table → `Manga` minus `chapters`/`chapterCount` (derive on read).
- `manga_categories` join table → replaces the `categoryIds` array.
- `chapters` table (FK `manga_id`) → `Chapter` minus `pages`/`reactions`.
- `chapter_pages` table (FK `chapter_id`, `index`, `image_url`) **or** a
  `jsonb pages` column → the `pages` array.
- `chapter_reactions` table (`chapter_id`, `type`, `count`) → reaction counts.

`ReadingProgress` stays client-side until accounts exist; with auth it becomes a
`reading_progress` table keyed by user id.

## Out of scope (YAGNI)

Accounts, comments, bookmarks/favorites server-side, ratings submission,
pagination of the catalog, and a real image CDN. Add when needed.
