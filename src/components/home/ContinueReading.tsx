"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { toChapter, toManga } from "@/data/mappers";
import { getAllProgress } from "@/lib/reading-progress";
import type { Chapter, Manga } from "@/types/manga";

import { ArrowRight } from "../svg";
import { ContinueReadingCard } from "./ContinueReadingCard";

type InProgressEntry = {
  manga: Manga;
  chapter: Chapter;
  pageIndex: number;
};

// Reading progress lives in localStorage (client-only). We read the stored
// positions, then fetch just the manga + chapters they point at from Supabase
// via the browser client, dropping any that no longer exist.
export const ContinueReading = () => {
  const [entries, setEntries] = useState<InProgressEntry[]>([]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const progress = getAllProgress();
      if (progress.length === 0) {
        setEntries([]);
        return;
      }

      const supabase = createClient();
      const mangaIds = [...new Set(progress.map((p) => p.mangaId))];
      const chapterIds = progress.map((p) => p.chapterId);

      const [{ data: mangaRows }, { data: chapterRows }] = await Promise.all([
        supabase
          .from("manga")
          .select(
            "id, slug, title, description, status, cover_image, banner_image, chapter_count, views, rating, created_at, updated_at",
          )
          .in("id", mangaIds),
        supabase
          .from("chapters")
          .select("id, manga_id, number, title, pages, created_at")
          .in("id", chapterIds),
      ]);

      const mangaById = new Map(
        (mangaRows ?? []).map((m) => [m.id, toManga(m)]),
      );
      const chapterById = new Map(
        (chapterRows ?? []).map((c) => [c.id, toChapter(c)]),
      );

      const resolved = progress.flatMap((p) => {
        const manga = mangaById.get(p.mangaId);
        const chapter = chapterById.get(p.chapterId);
        if (!manga || !chapter) return [];
        return [{ manga, chapter, pageIndex: p.pageIndex }];
      });

      if (!cancelled) setEntries(resolved);
    };

    load();
    const onStorage = () => load();
    window.addEventListener("storage", onStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  if (entries.length === 0) return null;

  return (
    <section
      aria-labelledby="continue-reading-heading"
      className="w-full pb-8 md:pb-[120px]"
    >
      <div className="mx-auto mb-4 flex w-full max-w-[1540px] items-center justify-between px-4 md:px-[80px]">
        <h2
          id="continue-reading-heading"
          className="text-xl font-bold tracking-tight text-brand"
        >
          Үргэлжлүүлэн унших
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
        {entries.map((entry) => (
          <div key={entry.manga.id} className="snap-start">
            <ContinueReadingCard
              manga={entry.manga}
              chapter={entry.chapter}
              pageIndex={entry.pageIndex}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
