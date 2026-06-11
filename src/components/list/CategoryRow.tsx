"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

import { NewReleaseCard } from "@/components/home/NewReleaseCard";
import type { Category, Manga } from "@/types/manga";

// One horizontal scroll row per category, styled like the home page sections,
// with left/right scroll buttons (desktop) on top of touch/trackpad scrolling.
// The manga are fetched by the parent server component and passed in.
export const CategoryRow = ({
  category,
  titles,
}: {
  category: Category;
  titles: Manga[];
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (titles.length === 0) return null;

  const scroll = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const headingId = `category-${category.slug}`;
  const arrowBtn =
    "flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition-colors hover:border-brand hover:text-neutral-900";

  return (
    <section aria-labelledby={headingId} className="w-full pb-8 md:pb-12">
      <div className="mx-auto mb-4 flex w-full max-w-[1540px] items-center justify-between px-4 md:px-[80px]">
        <h2
          id={headingId}
          className="text-xl font-bold tracking-tight text-brand"
        >
          {category.name}
        </h2>
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            aria-label="Зүүн гүйлгэх"
            onClick={() => scroll(-1)}
            className={arrowBtn}
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Баруун гүйлгэх"
            onClick={() => scroll(1)}
            className={arrowBtn}
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-4 overflow-x-auto px-4 pb-2 md:px-[max(80px,calc((100vw-1540px)/2+80px))]"
      >
        {titles.map((manga) => (
          <div key={manga.id} className="snap-start">
            <NewReleaseCard manga={manga} />
          </div>
        ))}
      </div>
    </section>
  );
};
