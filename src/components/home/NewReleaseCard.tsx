import Image from "next/image";
import Link from "next/link";

import type { Manga } from "@/types/manga";

// A "New releases" card: portrait cover with a chapter-count badge, and the
// title beneath. Sized for a horizontal scroll row.
export const NewReleaseCard = ({ manga }: { manga: Manga }) => (
  <Link
    href={`/manga/${manga.slug}`}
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

      {/* Chapter count, top-right over the cover. */}
      <span className="absolute right-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
        {manga.chapterCount} бүлэг
      </span>
    </div>

    <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-neutral-900 group-hover:text-brand">
      {manga.title}
    </h3>
  </Link>
);
