import type { Chapter, ChapterReactions, Manga } from "@/types/manga";

/**
 * Mock manga catalog for development.
 *
 * Images use picsum.photos placeholders seeded by a stable string so the same
 * cover/page always renders the same image. Swap these for real asset URLs
 * (or a CDN) when wiring up a backend.
 */

/** A deterministic placeholder image URL. */
const cover = (seed: string) =>
  `https://picsum.photos/seed/${seed}/400/600`;
const banner = (seed: string) =>
  `https://picsum.photos/seed/${seed}-banner/1200/500`;
const page = (seed: string, n: number) =>
  `https://picsum.photos/seed/${seed}-p${n}/800/1200`;

const reactions = (
  partial: Partial<ChapterReactions> = {},
): ChapterReactions => ({
  like: 0,
  love: 0,
  funny: 0,
  wow: 0,
  sad: 0,
  ...partial,
});

/** Build `count` chapters for a manga, each with `pageCount` placeholder pages. */
const makeChapters = (
  mangaId: string,
  count: number,
  pageCount = 8,
): Chapter[] =>
  Array.from({ length: count }, (_, i): Chapter => {
    const number = i + 1;
    return {
      id: `${mangaId}-ch-${number}`,
      mangaId,
      number,
      title: `Chapter ${number}`,
      pages: Array.from({ length: pageCount }, (_, p) =>
        page(`${mangaId}-${number}`, p + 1),
      ),
      createdAt: `2026-0${((i % 9) + 1)}-15T00:00:00.000Z`,
      reactions: reactions({
        like: 120 - i * 3,
        love: 80 - i * 2,
        funny: 15,
        wow: 22,
        sad: 4,
      }),
    };
  });

export const mangas: Manga[] = [
  {
    id: "mg-shadow-blade",
    title: "Shadow Blade",
    description:
      "A wandering swordsman bound to a cursed blade hunts the demons that destroyed his clan, discovering the blade has plans of its own.",
    status: "ongoing",
    coverImage: cover("shadow-blade"),
    bannerImage: banner("shadow-blade"),
    categoryIds: ["cat-action", "cat-fantasy", "cat-adventure"],
    chapterCount: 12,
    chapters: makeChapters("mg-shadow-blade", 12),
    views: 482_300,
    rating: 4.8,
    createdAt: "2025-09-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
  },
  {
    id: "mg-spring-letters",
    title: "Spring Letters",
    description:
      "Two pen pals who have never met realize they attend the same university — and have been quietly falling for each other for years.",
    status: "completed",
    coverImage: cover("spring-letters"),
    bannerImage: banner("spring-letters"),
    categoryIds: ["cat-romance", "cat-slice-of-life", "cat-drama"],
    chapterCount: 30,
    chapters: makeChapters("mg-spring-letters", 30, 10),
    views: 731_900,
    rating: 4.9,
    createdAt: "2024-03-12T00:00:00.000Z",
    updatedAt: "2025-12-20T00:00:00.000Z",
  },
  {
    id: "mg-neon-circuit",
    title: "Neon Circuit",
    description:
      "In a flooded megacity, a teenage netrunner stumbles on an AI that remembers a world before the rain — and the corporations that want it erased.",
    status: "ongoing",
    coverImage: cover("neon-circuit"),
    bannerImage: banner("neon-circuit"),
    categoryIds: ["cat-sci-fi", "cat-action", "cat-mystery"],
    chapterCount: 18,
    chapters: makeChapters("mg-neon-circuit", 18),
    views: 305_400,
    rating: 4.6,
    createdAt: "2025-06-05T00:00:00.000Z",
    updatedAt: "2026-05-28T00:00:00.000Z",
  },
  {
    id: "mg-cafe-on-the-hill",
    title: "Café on the Hill",
    description:
      "A burnt-out office worker inherits her grandmother's mountain café and slowly rebuilds her life one regular customer at a time.",
    status: "ongoing",
    coverImage: cover("cafe-hill"),
    bannerImage: banner("cafe-hill"),
    categoryIds: ["cat-slice-of-life", "cat-comedy", "cat-romance"],
    chapterCount: 24,
    chapters: makeChapters("mg-cafe-on-the-hill", 24, 12),
    views: 198_700,
    rating: 4.7,
    createdAt: "2025-01-20T00:00:00.000Z",
    updatedAt: "2026-06-03T00:00:00.000Z",
  },
  {
    id: "mg-hollow-house",
    title: "The Hollow House",
    description:
      "Five strangers wake inside a house that rearranges itself every night. To leave, they must solve what each room remembers about them.",
    status: "ongoing",
    coverImage: cover("hollow-house"),
    bannerImage: banner("hollow-house"),
    categoryIds: ["cat-horror", "cat-mystery", "cat-drama"],
    chapterCount: 9,
    chapters: makeChapters("mg-hollow-house", 9, 9),
    views: 256_100,
    rating: 4.5,
    createdAt: "2025-10-31T00:00:00.000Z",
    updatedAt: "2026-05-30T00:00:00.000Z",
  },
  {
    id: "mg-dragon-tax",
    title: "The Dragon's Accountant",
    description:
      "After a dragon razes the kingdom's treasury, a meek bookkeeper is conscripted to balance its hoard — and accidentally becomes its closest advisor.",
    status: "completed",
    coverImage: cover("dragon-tax"),
    bannerImage: banner("dragon-tax"),
    categoryIds: ["cat-comedy", "cat-fantasy", "cat-adventure"],
    chapterCount: 40,
    chapters: makeChapters("mg-dragon-tax", 40, 11),
    views: 612_800,
    rating: 4.8,
    createdAt: "2023-11-02T00:00:00.000Z",
    updatedAt: "2025-08-14T00:00:00.000Z",
  },
  {
    id: "mg-last-signal",
    title: "Last Signal",
    description:
      "The lone operator of a deep-space relay station receives a transmission from a ship that vanished a century ago — and it's asking for her by name.",
    status: "ended",
    coverImage: cover("last-signal"),
    bannerImage: banner("last-signal"),
    categoryIds: ["cat-sci-fi", "cat-horror", "cat-mystery"],
    chapterCount: 15,
    chapters: makeChapters("mg-last-signal", 15),
    views: 143_200,
    rating: 4.4,
    createdAt: "2024-07-19T00:00:00.000Z",
    updatedAt: "2025-02-09T00:00:00.000Z",
  },
  {
    id: "mg-iron-petal",
    title: "Iron Petal",
    description:
      "A disgraced knight and the rebel princess she once hunted forge an uneasy alliance to overthrow the empire that betrayed them both.",
    status: "ongoing",
    coverImage: cover("iron-petal"),
    bannerImage: banner("iron-petal"),
    categoryIds: ["cat-action", "cat-drama", "cat-romance", "cat-fantasy"],
    chapterCount: 21,
    chapters: makeChapters("mg-iron-petal", 21, 10),
    views: 421_600,
    rating: 4.7,
    createdAt: "2025-04-08T00:00:00.000Z",
    updatedAt: "2026-06-04T00:00:00.000Z",
  },
];

/** Quick lookup by id. */
export const mangaById: Record<string, Manga> = Object.fromEntries(
  mangas.map((m) => [m.id, m]),
);
