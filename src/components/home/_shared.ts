import type { Manga, MangaStatus } from "@/types/manga";

// Shared helpers for the hero carousel slide components (PeekSlide,
// SlideOverlay, SingleSlide).

export const STATUS_LABEL: Record<MangaStatus, string> = {
  ongoing: "Ongoing",
  completed: "Completed",
  ended: "Ended",
};

// The detail route is not built yet — each slide links to its planned URL so
// it needs no rework once the manga detail page exists.
export const detailHref = (manga: Manga) => `/manga/${manga.id}`;
