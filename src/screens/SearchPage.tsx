"use client";

import { Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import type { Manga } from "@/types/manga";

const STATUS_LABEL: Record<Manga["status"], string> = {
  ongoing: "Үргэлжилж буй",
  completed: "Дууссан",
  ended: "Төгссөн",
};

// The full catalog is fetched on the server and filtered client-side as the
// user types (the catalog is small, so no round-trip per keystroke).
const SearchPage = ({ allManga }: { allManga: Manga[] }) => {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();
  const results = trimmed
    ? allManga.filter(
        (m) =>
          m.title.toLowerCase().includes(trimmed) ||
          m.description.toLowerCase().includes(trimmed),
      )
    : allManga;

  return (
    <main className="mx-auto w-full max-w-[1540px] px-4 py-6 md:px-[80px] md:py-10">
      <div className="flex max-w-[680px] items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-3 transition-colors focus-within:border-brand">
        <Search size={20} aria-hidden className="shrink-0 text-neutral-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          placeholder="Манга хайх"
          aria-label="Хайх"
          className="w-full bg-transparent text-base text-neutral-900 outline-none placeholder:text-neutral-400 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Хайлтыг арилгах"
            className="shrink-0 text-neutral-400 transition-colors hover:text-neutral-700"
          >
            <X size={18} aria-hidden />
          </button>
        )}
      </div>

      <div className="mt-6">
        {trimmed && results.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-500">
            Илэрц олдсонгүй.
          </p>
        ) : (
          <>
            <p className="mb-3 text-xs font-medium text-neutral-500">
              {trimmed
                ? `${results.length} илэрц`
                : "Бүх бүтээл"}
            </p>
            <ul className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
              {results.map((manga) => (
                <li key={manga.id}>
                  <Link href={`/manga/${manga.slug}`} className="group block">
                    <div className="relative aspect-2/3 overflow-hidden rounded-xl bg-neutral-200">
                      <Image
                        src={manga.coverImage}
                        alt={`${manga.title}-ийн зураг`}
                        fill
                        sizes="(max-width: 640px) 33vw, (max-width: 1024px) 20vw, (max-width: 1280px) 16vw, 14vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute top-2 right-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                        {manga.chapterCount} бүлэг
                      </span>
                    </div>
                    <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-neutral-900 group-hover:text-brand">
                      {manga.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {STATUS_LABEL[manga.status]}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
};

export default SearchPage;
