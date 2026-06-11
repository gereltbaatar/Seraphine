"use client";

import { ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import type { ReactNode } from "react";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  getReadIds,
  getServerSnapshot,
  getSnapshot,
  subscribe,
} from "@/lib/read-chapters";
import type { Chapter } from "@/types/manga";

// Side sheet listing every chapter as a card: thumbnail, number, name, and a
// read tick. Each row navigates into that chapter (and closes the drawer); the
// header links out to the series page.
export const ChapterListDrawer = ({
  mangaId,
  mangaSlug,
  mangaTitle,
  chapters,
  currentChapterId,
  trigger,
}: {
  // mangaId (uuid) keys the localStorage read-state; mangaSlug is for URLs.
  mangaId: string;
  mangaSlug: string;
  mangaTitle: string;
  chapters: Chapter[];
  currentChapterId: string;
  trigger: ReactNode;
}) => {
  const readStore = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const readIds = new Set(getReadIds(readStore, mangaId));
  const sorted = [...chapters].sort((a, b) => a.number - b.number);

  return (
    <Drawer direction="right">
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="border-b border-neutral-200">
          <DrawerTitle className="text-base">{mangaTitle}</DrawerTitle>
          <DrawerDescription className="sr-only">
            {mangaTitle} -ийн бүх бүлэг
          </DrawerDescription>
          <DrawerClose asChild>
            <Link
              href={`/manga/${mangaSlug}`}
              replace
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand hover:opacity-70"
            >
              Цувралын хуудас харах
              <ArrowUpRight size={13} aria-hidden />
            </Link>
          </DrawerClose>
        </DrawerHeader>

        <nav aria-label="Бүлгүүд" className="flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-2">
            {sorted.map((chapter) => {
              const active = chapter.id === currentChapterId;
              const isRead = readIds.has(chapter.id);
              return (
                <li key={chapter.id}>
                  <DrawerClose asChild>
                    <Link
                      href={`/manga/${mangaSlug}/${chapter.id}`}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl p-2 transition-colors ${
                        active ? "bg-brand-soft" : "hover:bg-neutral-100"
                      }`}
                    >
                      <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-lg bg-neutral-200">
                        <Image
                          src={chapter.pages[0]}
                          alt=""
                          fill
                          sizes="72px"
                          className="object-cover"
                        />
                        {isRead && (
                          <div
                            aria-label="Уншсан"
                            className="absolute inset-0 flex items-center justify-center bg-black/35"
                          >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white">
                              <Check size={16} aria-hidden />
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                          Бүлэг {chapter.number}
                        </p>
                        <p className="truncate text-sm font-semibold text-neutral-900">
                          {chapter.title}
                        </p>
                      </div>
                    </Link>
                  </DrawerClose>
                </li>
              );
            })}
          </ul>
        </nav>
      </DrawerContent>
    </Drawer>
  );
};
