import Image from "next/image";
import Link from "next/link";

import type { Manga } from "@/types/manga";

import { SlideOverlay } from "./SlideOverlay";
import { detailHref } from "./_shared";

// Degenerate hero case: a single featured title, so there's no peek/loop —
// just one static frame.
export const SingleSlide = ({ manga }: { manga: Manga }) => (
  <section
    aria-roledescription="carousel"
    aria-label="Онцлох бүтээлүүд"
    className="relative w-full"
  >
    <Link
      href={detailHref(manga)}
      aria-roledescription="slide"
      aria-label={manga.title}
      className="relative block h-[360px] overflow-hidden rounded-3xl sm:h-[420px] md:h-[500px] lg:h-[560px]"
    >
      <Image
        src={manga.bannerImage}
        alt={`${manga.title}-ийн баннер зураг`}
        fill
        loading="eager"
        sizes="100vw"
        className="object-cover"
      />
      <SlideOverlay manga={manga} />
    </Link>
  </section>
);
