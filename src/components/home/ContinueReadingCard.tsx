import Image from "next/image";
import Link from "next/link";

import type { Chapter, Manga } from "@/types/manga";

// A "Continue reading" card: portrait cover, title, the chapter the reader is
// on, and a progress bar for how far through that chapter they are.
export const ContinueReadingCard = ({
  manga,
  chapter,
  pageIndex,
}: {
  manga: Manga;
  chapter: Chapter;
  pageIndex: number;
}) => {
  const pageCount = chapter.pages.length;
  // pageIndex is the last page reached (0-based); show it as 1-based progress.
  const percent =
    pageCount > 0
      ? Math.min(100, Math.round(((pageIndex + 1) / pageCount) * 100))
      : 0;

  return (
    <Link
      href={`/manga/${manga.slug}/${chapter.id}`}
      className="group block w-36 shrink-0 focus:outline-none sm:w-40 md:w-44"
    >
      <div className="relative aspect-2/3 overflow-hidden rounded-xl bg-neutral-200">
        <Image
          src={manga.coverImage}
          alt={`${manga.title}-ийн зураг`}
          fill
          sizes="(max-width: 640px) 9rem, (max-width: 768px) 10rem, 11rem"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Progress bar pinned to the bottom of the cover. */}
        <div
          className="absolute inset-x-0 bottom-0 h-1.5 bg-black/40"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${chapter.number}-р бүлгийн ${percent}%`}
        >
          <div className="h-full bg-brand" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-neutral-900 group-hover:text-brand">
        {manga.title}
      </h3>
      <p className="mt-0.5 text-xs text-neutral-500">
        {chapter.number}-р бүлэг
        <span className="mx-1" aria-hidden>
          ·
        </span>
        {percent}%
      </p>
    </Link>
  );
};
