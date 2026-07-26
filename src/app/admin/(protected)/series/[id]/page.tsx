import { ChevronLeft, Eye, Pencil, Plus, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CopyLinkButton, DeleteButton } from "@/components/admin";
import { deleteChapter, deleteSeries } from "@/lib/admin/actions";
import { createClient } from "@/lib/supabase/server";

const STATUS_LABEL: Record<string, string> = {
  ongoing: "Үргэлжилж буй",
  completed: "Дууссан",
  ended: "Төгссөн",
};

// Admin series detail: info + edit/delete + the chapter list (each editable).
export default async function AdminSeriesDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: manga }, { data: chapters }] = await Promise.all([
    supabase
      .from("manga")
      .select("id, slug, title, status, cover_image, views, rating, chapter_count")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("chapters")
      .select("id, number, title, pages")
      .eq("manga_id", id)
      .order("number"),
  ]);
  if (!manga) notFound();

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-8 sm:py-8">
      <Link
        href="/admin/series"
        className="mb-6 inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-800"
      >
        <ChevronLeft size={16} aria-hidden /> Цуврал
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 p-4 sm:flex-row sm:p-6">
        <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:w-40">
          <Image
            src={manga.cover_image}
            alt={manga.title}
            fill
            sizes="(max-width: 640px) 100vw, 160px"
            className="object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">
            {manga.title}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {STATUS_LABEL[manga.status] ?? manga.status}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-600">
            <span className="flex items-center gap-1">
              <Star size={14} className="fill-amber-400 text-amber-400" aria-hidden />
              {manga.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Eye size={14} aria-hidden />
              {manga.views}
            </span>
            <span>{manga.chapter_count} бүлэг</span>
          </div>

          <div className="mt-auto flex flex-wrap gap-3 pt-4">
            <Link
              href={`/admin/series/${manga.id}/edit`}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:border-neutral-400"
            >
              <Pencil size={16} aria-hidden />
              Засах
            </Link>
            <CopyLinkButton slug={manga.slug} />
            <DeleteButton
              variant="full"
              action={async () => {
                "use server";
                return deleteSeries(manga.id);
              }}
              title="Цувралыг устгах уу?"
              description="Энэ цуврал болон түүний бүх бүлэг, зураг устана. Буцаах боломжгүй."
              redirectTo="/admin/series"
            />
          </div>
        </div>
      </div>

      {/* Chapters */}
      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-bold text-neutral-900">
          Бүлгүүд <span className="text-neutral-400">{chapters?.length ?? 0}</span>
        </h2>
        <Link
          href={`/admin/series/${manga.id}/chapters/new`}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          <Plus size={16} aria-hidden />
          Бүлэг нэмэх
        </Link>
      </div>

      {chapters && chapters.length > 0 ? (
        <ul className="mt-4 divide-y divide-neutral-200 rounded-xl border border-neutral-200">
          {chapters.map((ch) => (
            <li key={ch.id} className="flex items-center gap-3 px-3 py-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                {ch.pages[0] && (
                  <Image
                    src={ch.pages[0]}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-900">
                  {ch.title}
                </p>
                <p className="text-xs text-neutral-500">
                  Бүлэг {ch.number} · {ch.pages.length} хуудас
                </p>
              </div>
              <CopyLinkButton
                slug={manga.slug}
                chapterId={ch.id}
                variant="icon"
              />
              <Link
                href={`/admin/series/${manga.id}/chapters/${ch.id}/edit`}
                aria-label="Засах"
                className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
              >
                <Pencil size={17} aria-hidden />
              </Link>
              <DeleteButton
                action={async () => {
                  "use server";
                  return deleteChapter(manga.id, ch.id);
                }}
                title="Бүлгийг устгах уу?"
                description="Энэ бүлэг болон түүний бүх хуудас устана. Буцаах боломжгүй."
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-neutral-300 px-4 py-12 text-center text-sm text-neutral-400">
          Бүлэг алга. Эхний бүлгээ нэмээрэй.
        </p>
      )}
    </main>
  );
}
