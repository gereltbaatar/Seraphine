import { ArrowRight } from "../svg";
import Link from "next/link";

import { getNewReleases } from "@/data";

import { NewReleaseCard } from "./NewReleaseCard";

// Newly added manga & webtoons, shown as a horizontal scroll row. Reads from
// the DB on the server, so it's an async server component.
export const NewReleases = async () => {
  const releases = await getNewReleases(12);
  if (releases.length === 0) return null;

  return (
    <section
      aria-labelledby="new-releases-heading"
      className="w-full pb-8 md:pb-[120px]"
    >
      <div className="mx-auto mb-4 flex w-full max-w-[1540px] items-center justify-between px-4 md:px-[80px]">
        <h2
          id="new-releases-heading"
          className="text-xl font-bold tracking-tight text-brand"
        >
          Шинээр нэмэгдсэн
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
        {releases.map((manga) => (
          <div key={manga.id} className="snap-start">
            <NewReleaseCard manga={manga} />
          </div>
        ))}
      </div>
    </section>
  );
};
