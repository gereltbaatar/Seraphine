import Image from "next/image";
import Link from "next/link";

import type { Manga } from "@/types/manga";

import { SlideOverlay } from "./SlideOverlay";
import { detailHref } from "./_shared";

// One slide in the peek carousel: a full-width frame that fills the track cell.
export const PeekSlide = ({
  manga,
  active,
  ariaLabel,
  ariaHidden,
  eager,
}: {
  manga: Manga;
  active: boolean;
  ariaLabel: string;
  ariaHidden: boolean;
  eager: boolean;
}) => (
  <div className="h-full w-(--slide-w) shrink-0" aria-hidden={ariaHidden}>
    <Link
      href={detailHref(manga)}
      aria-roledescription="slide"
      aria-label={ariaLabel}
      tabIndex={active ? 0 : -1}
      className="relative block h-full w-full overflow-hidden rounded-3xl"
    >
      <Image
        src={manga.bannerImage}
        alt={`${manga.title}-ийн баннер зураг`}
        fill
        loading={eager ? "eager" : "lazy"}
        sizes="(max-width: 768px) 84vw, 60vw"
        className="object-cover"
      />
      <SlideOverlay manga={manga} />
    </Link>
  </div>
);
