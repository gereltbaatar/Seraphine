import { notFound } from "next/navigation";

import { SeriesForm, type SeriesInitial } from "@/components/admin";
import { getAllCategories } from "@/data";
import { createClient } from "@/lib/supabase/server";

// Edit a series: prefill the shared SeriesForm from the DB.
export default async function EditSeriesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: manga }, { data: links }, categories] = await Promise.all([
    supabase
      .from("manga")
      .select("id, title, description, status, cover_image, banner_image")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("manga_categories").select("category_id").eq("manga_id", id),
    getAllCategories(),
  ]);
  if (!manga) notFound();

  const initial: SeriesInitial = {
    id: manga.id,
    title: manga.title,
    summary: manga.description,
    status: manga.status,
    categoryIds: (links ?? []).map((l) => l.category_id),
    coverImage: manga.cover_image,
    bannerImage: manga.banner_image,
  };

  return <SeriesForm categories={categories} initial={initial} />;
}
