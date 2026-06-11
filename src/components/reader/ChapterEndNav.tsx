import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { Chapter } from "@/types/manga";

const cardClass =
  "flex items-center justify-between gap-3 rounded-2xl bg-neutral-200 p-3 transition-colors hover:bg-neutral-300";
const thumbClass =
  "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-300";
const labelClass = "text-[11px] font-medium text-neutral-500";
const titleClass = "truncate text-sm font-bold text-neutral-900";

// Previous / next chapter cards (light, with thumbnail + number + name). The
// chapters list lives in the header drawer, so there's no list button here.
export const ChapterEndNav = ({
  mangaSlug,
  prev,
  next,
}: {
  mangaSlug: string;
  prev?: Chapter;
  next?: Chapter;
}) => (
  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
    {prev && (
      <Link href={`/manga/${mangaSlug}/${prev.id}`} className={cardClass}>
        <ChevronLeft
          size={22}
          aria-hidden
          className="shrink-0 text-neutral-500"
        />
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0 text-right">
            <p className={labelClass}>Өмнөх бүлэг</p>
            <p className={titleClass}>{prev.title}</p>
          </div>
          <div className={thumbClass}>
            <Image
              src={prev.pages[0]}
              alt=""
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
        </div>
      </Link>
    )}

    {next ? (
      <Link href={`/manga/${mangaSlug}/${next.id}`} className={cardClass}>
        <div className="flex min-w-0 items-center gap-3">
          <div className={thumbClass}>
            <Image
              src={next.pages[0]}
              alt=""
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className={labelClass}>Дараагийн бүлэг</p>
            <p className={titleClass}>{next.title}</p>
          </div>
        </div>
        <ChevronRight
          size={22}
          aria-hidden
          className="shrink-0 text-neutral-500"
        />
      </Link>
    ) : (
      <div className="rounded-2xl bg-neutral-200 p-4 text-center text-sm font-medium text-neutral-500">
        Сүүлчийн бүлэг
      </div>
    )}
  </div>
);
