"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { markChapterRead } from "@/lib/read-chapters";
import { recordChapterReadRemote } from "@/lib/reads-remote";
import { saveProgress } from "@/lib/reading-progress";

import { useReaderUi } from "./ReaderFrame";

// Module scope keeps the impure `new Date()` out of render.
const nowIso = () => new Date().toISOString();

// The vertical strip of page images. As pages scroll into view it records the
// furthest page reached so the "Continue reading" row can resume here.
export const ReaderPages = ({
  mangaId,
  chapterId,
  pages,
}: {
  mangaId: string;
  chapterId: string;
  pages: string[];
}) => {
  const { toggleControls } = useReaderUi();
  const containerRef = useRef<HTMLDivElement>(null);
  const furthest = useRef(-1);

  // Opening a chapter marks it read locally (chapter-list ticks) and, for
  // signed-in users, in the DB (admin reader stats).
  useEffect(() => {
    markChapterRead(mangaId, chapterId);
    recordChapterReadRemote(mangaId, chapterId);
  }, [mangaId, chapterId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const items = container.querySelectorAll<HTMLElement>("[data-page]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.page);
          if (index > furthest.current) {
            furthest.current = index;
            saveProgress(mangaId, chapterId, index, nowIso());
          }
        }
      },
      { threshold: 0.5 },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [mangaId, chapterId]);

  return (
    <div
      ref={containerRef}
      onClick={toggleControls}
      role="presentation"
      className="mx-auto flex w-full max-w-[760px] flex-col"
    >
      {pages.map((src, i) => (
        <div key={i} data-page={i} className="relative w-full">
          <Image
            src={src}
            alt={`Хуудас ${i + 1}`}
            width={800}
            height={1200}
            sizes="(max-width: 760px) 100vw, 760px"
            priority={i < 2}
            className="h-auto w-full"
          />
        </div>
      ))}
    </div>
  );
};
