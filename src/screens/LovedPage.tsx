"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { NewReleaseCard } from "@/components/home/NewReleaseCard";
import { toManga } from "@/data/mappers";
import {
  getServerSnapshot,
  getSnapshot,
  subscribe,
} from "@/lib/manga-status";
import { createClient } from "@/lib/supabase/client";
import type { Manga } from "@/types/manga";

// A NewReleases-style row: heading + horizontal scroll of cards.
const LovedRow = ({
  title,
  titles,
  empty,
}: {
  title: string;
  titles: Manga[];
  empty: string;
}) => (
  <section className="w-full pb-8 md:pb-12">
    <div className="mx-auto mb-4 w-full max-w-[1540px] px-4 md:px-[80px]">
      <h2 className="text-xl font-bold tracking-tight text-brand">{title}</h2>
    </div>
    {titles.length === 0 ? (
      <p className="mx-auto w-full max-w-[1540px] px-4 text-sm text-neutral-500 md:px-[80px]">
        {empty}
      </p>
    ) : (
      <div className="no-scrollbar flex gap-4 overflow-x-auto px-4 pb-2 md:px-[max(80px,calc((100vw-1540px)/2+80px))]">
        {titles.map((manga) => (
          <div key={manga.id} className="snap-start">
            <NewReleaseCard manga={manga} />
          </div>
        ))}
      </div>
    )}
  </section>
);

const LovedPage = () => {
  // Which manga are saved/liked lives in localStorage (client-only). We read
  // the ids, then fetch those manga from Supabase via the browser client.
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [byId, setById] = useState<Record<string, Manga>>({});

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const ids = Object.keys(store);
      if (ids.length === 0) {
        if (!cancelled) setById({});
        return;
      }
      const supabase = createClient();
      const { data } = await supabase
        .from("manga")
        .select(
          "id, slug, title, description, status, cover_image, banner_image, chapter_count, views, rating, created_at, updated_at",
        )
        .in("id", ids);
      if (cancelled) return;
      const map: Record<string, Manga> = {};
      for (const row of data ?? []) map[row.id] = toManga(row);
      setById(map);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [store]);

  const saved: Manga[] = [];
  const liked: Manga[] = [];
  for (const [mangaId, status] of Object.entries(store)) {
    const manga = byId[mangaId];
    if (!manga) continue;
    if (status.saved) saved.push(manga);
    if (status.reaction === "like") liked.push(manga);
  }

  return (
    <main className="flex w-full flex-col pt-6 pb-12 md:pt-10">
      <h1 className="mx-auto mb-6 w-full max-w-[1540px] px-4 text-2xl font-extrabold tracking-tight text-neutral-900 md:px-[80px]">
        Миний дуртай
      </h1>
      <LovedRow
        title="Хадгалсан"
        titles={saved}
        empty="Хадгалсан бүтээл алга байна."
      />
      <LovedRow
        title="Таалагдсан"
        titles={liked}
        empty="Таалагдсан бүтээл алга байна."
      />
    </main>
  );
};

export default LovedPage;
