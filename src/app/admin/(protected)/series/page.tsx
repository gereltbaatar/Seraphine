import { Plus } from "lucide-react";
import Link from "next/link";

import { SeriesCard, type SeriesCardData } from "@/components/admin";
import { getSeriesStatsMap } from "@/lib/admin/stats";
import { createClient } from "@/lib/supabase/server";

// All series as a card grid, each with cover art + live readership stats.
export default async function AdminSeriesPage() {
  const supabase = await createClient();
  const [{ data: series }, statsMap] = await Promise.all([
    supabase
      .from("manga")
      .select("id, title, status, cover_image, views, rating, chapter_count")
      .order("updated_at", { ascending: false }),
    getSeriesStatsMap(),
  ]);

  const cards: SeriesCardData[] = (series ?? []).map((s) => {
    const stat = statsMap[s.id];
    return {
      id: s.id,
      title: s.title,
      status: s.status,
      cover_image: s.cover_image,
      views: s.views,
      rating: s.rating,
      chapter_count: s.chapter_count,
      uniqueReaders: stat?.unique_readers ?? 0,
      reactions: stat?.reaction_count ?? 0,
      comments: stat?.comment_count ?? 0,
    };
  });

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">
            Цуврал
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Цуглуулгад {cards.length} цуврал байна.
          </p>
        </div>
        <Link
          href="/admin/series/new"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          <Plus size={16} aria-hidden />
          Цуврал үүсгэх
        </Link>
      </div>

      {cards.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((data) => (
            <SeriesCard key={data.id} data={data} />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-16 text-center text-sm text-neutral-400">
          Одоогоор цуврал алга. Эхнийхээ үүсгээрэй.
        </p>
      )}
    </main>
  );
}
