import type { Manga } from "@/types/manga";

import { STATUS_LABEL } from "./_shared";

// The text/badge wash layered over a slide's banner art. Shared by PeekSlide
// and SingleSlide.
export const SlideOverlay = ({ manga }: { manga: Manga }) => (
  <>
    {/* Soft, gently-fading scrim keeps text legible without a hard edge. */}
    <div className="absolute inset-0 bg-linear-to-t from-black/70 from-5% via-black/15 via-50% to-transparent to-80%" />

    <span className="absolute left-4 top-4 rounded-md bg-brand text-white px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">
      {STATUS_LABEL[manga.status]}
    </span>

    <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
      <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl lg:text-4xl">
        {manga.title}
      </h2>
      <p className="mt-2 line-clamp-1 text-sm text-white/85 md:text-base">
        {manga.description}
      </p>
    </div>
  </>
);
