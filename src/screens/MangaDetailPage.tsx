import { BookOpen, Eye, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import {
  DetailActions,
  DetailTopBar,
  EpisodeList,
  ExpandableDescription,
} from "@/components/detail";
import { getCategoriesForManga } from "@/data";
import type { Manga } from "@/types/manga";

const STATUS_LABEL: Record<Manga["status"], string> = {
  ongoing: "Үргэлжилж буй",
  completed: "Дууссан",
  ended: "Төгссөн",
};

const formatViews = (views: number) =>
  views >= 1_000_000
    ? `${(views / 1_000_000).toFixed(1)}M`
    : views >= 1_000
      ? `${(views / 1_000).toFixed(1)}K`
      : `${views}`;

const MangaDetailPage = async ({ manga }: { manga: Manga }) => {
  const categories = await getCategoriesForManga(manga);
  const genres = categories.map((c) => c.name).join(" · ");
  const firstChapter = [...manga.chapters].sort(
    (a, b) => a.number - b.number,
  )[0];

  return (
    <main className="w-full pb-12">
      {/* Hero banner with a scrim that fades into the page below. */}
      <div className="relative h-[44vh] min-h-[300px] w-full sm:h-[50vh] md:h-[460px]">
        <Image
          src={manga.bannerImage}
          alt={`${manga.title} -ийн баннер зураг`}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-black/30 via-transparent to-white" />
        <DetailTopBar title={manga.title} />
      </div>

      {/* Content column, pulled up to overlap the fading banner. */}
      <div className="mx-auto -mt-16 w-full max-w-[860px] px-4 md:px-6">
        <span className="inline-flex items-center rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
          {STATUS_LABEL[manga.status]}
        </span>
        {genres && (
          <p className="mt-2 text-sm font-medium text-neutral-500">{genres}</p>
        )}

        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-neutral-900 md:text-4xl">
          {manga.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-600">
          <span className="flex items-center gap-1">
            <Star size={15} aria-hidden className="fill-brand text-brand" />
            <span className="font-semibold text-neutral-900">
              {manga.rating.toFixed(1)}
            </span>
          </span>
          <span className="flex items-center gap-1">
            <Eye size={15} aria-hidden />
            {formatViews(manga.views)}
          </span>
          <span className="flex items-center gap-1">
            <BookOpen size={15} aria-hidden />
            {manga.chapterCount} бүлэг
          </span>
        </div>

        <div className="mt-5">
          <ExpandableDescription text={manga.description} />
        </div>

        {/* Primary CTA + secondary actions. */}
        <div className="mt-6 flex flex-col gap-4">
          {firstChapter && (
            <Link
              href={`/manga/${manga.slug}/${firstChapter.id}`}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-base font-bold text-white transition-opacity hover:opacity-90"
            >
              <BookOpen size={18} aria-hidden />
              Унших
            </Link>
          )}
          <DetailActions mangaId={manga.id} />
        </div>

        {/* Episode list. */}
        <div className="mt-10">
          <EpisodeList mangaSlug={manga.slug} chapters={manga.chapters} />
        </div>
      </div>
    </main>
  );
};

export default MangaDetailPage;
