import Link from "next/link";

import { getThisSeason } from "@/data";

import { ArrowRight } from "../svg";
import { NewReleaseCard } from "./NewReleaseCard";

// "This season" highlights, shown as a horizontal scroll row. Reads from the
// DB on the server, so it's an async server component.
export const ThisSeason = async () => {
  const titles = await getThisSeason(12);
  if (titles.length === 0) return null;

  return (
    <section
      aria-labelledby="this-season-heading"
      className="w-full pb-8 md:pb-[120px]"
    >
      <div className="mx-auto mb-4 flex w-full max-w-[1540px] items-center justify-between px-4 md:px-[80px]">
        <h2
          id="this-season-heading"
          className="text-xl font-bold tracking-tight text-brand"
        >
          Энэ улирал
        </h2>
        <Link
          href="/list"
          className="group flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-brand"
        >
          Бүгдийг харах
          <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
      <div className="no-scrollbar flex gap-4 overflow-x-auto px-4 pb-2 md:px-[max(80px,calc((100vw-1540px)/2+80px))]">
        {titles.map((manga) => (
          <div key={manga.id} className="snap-start">
            <NewReleaseCard manga={manga} />
          </div>
        ))}
      </div>
    </section>
  );
};
