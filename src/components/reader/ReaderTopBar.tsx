"use client";

import { ArrowLeft, List } from "lucide-react";
import Link from "next/link";

import type { Chapter } from "@/types/manga";

import { ChapterListDrawer } from "./ChapterListDrawer";
import { useReaderUi } from "./ReaderFrame";

// Slim reader header. Visibility is driven by the shared reader chrome state
// (hidden while scrolling down, shown on scroll up or on tapping the page).
// The chapters button opens a side drawer instead of leaving the reader.
export const ReaderTopBar = ({
  mangaId,
  mangaSlug,
  mangaTitle,
  chapterNumber,
  chapters,
  currentChapterId,
}: {
  mangaId: string;
  mangaSlug: string;
  mangaTitle: string;
  chapterNumber: number;
  chapters: Chapter[];
  currentChapterId: string;
}) => {
  const { controlsVisible } = useReaderUi();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-neutral-200 bg-white/90 backdrop-blur transition-transform duration-300 ${
        controlsVisible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="mx-auto flex h-14 w-full max-w-[860px] items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/manga/${mangaSlug}`}
            replace
            aria-label="Цуврал руу буцах"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100"
          >
            <ArrowLeft size={20} aria-hidden />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-neutral-900">
              {mangaTitle}
            </p>
            <p className="text-xs text-neutral-500">Бүлэг {chapterNumber}</p>
          </div>
        </div>

        <ChapterListDrawer
          mangaId={mangaId}
          mangaSlug={mangaSlug}
          mangaTitle={mangaTitle}
          chapters={chapters}
          currentChapterId={currentChapterId}
          trigger={
            <button
              type="button"
              aria-label="Бүх бүлэг"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100"
            >
              <List size={20} aria-hidden />
            </button>
          }
        />
      </div>
    </header>
  );
};
