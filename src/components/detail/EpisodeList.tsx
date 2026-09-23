"use client";

import { ArrowDownUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { chapterHref, useAuth } from "@/hooks/use-auth";
import type { Chapter } from "@/types/manga";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

// The chapter list with a sort toggle. Each row links into the reader.
export const EpisodeList = ({
  mangaSlug,
  chapters,
}: {
  mangaSlug: string;
  chapters: Chapter[];
}) => {
  const [ascending, setAscending] = useState(true);
  const { signedIn } = useAuth();

  const sorted = [...chapters].sort((a, b) =>
    ascending ? a.number - b.number : b.number - a.number,
  );

  return (
    <section aria-labelledby="episodes-heading">
      <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3">
        <h2
          id="episodes-heading"
          className="text-lg font-bold tracking-tight text-neutral-900"
        >
          Анги <span className="text-brand">{chapters.length}</span>
        </h2>
        <button
          type="button"
          onClick={() => setAscending((a) => !a)}
          className="flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition-colors hover:text-brand"
        >
          <ArrowDownUp size={16} aria-hidden />
          {ascending ? "Хуучин" : "Шинэ"}
        </button>
      </div>

      <ul className="flex flex-col">
        {sorted.map((chapter) => (
          <li key={chapter.id}>
            <Link
              href={chapterHref(signedIn, mangaSlug, chapter.id)}
              className="group flex items-center gap-4 rounded-xl py-2.5 transition-colors hover:bg-neutral-50"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-200">
                <Image
                  src={chapter.pages[0]}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-900 group-hover:text-brand">
                  Анги {chapter.number}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  {formatDate(chapter.createdAt)}
                </p>
              </div>
              <span className="text-xs font-bold uppercase tracking-wide text-brand">
                Үнэгүй
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
