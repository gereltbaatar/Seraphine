import { notFound } from "next/navigation";

import { ChapterForm, type ChapterInitial } from "@/components/admin";
import { createClient } from "@/lib/supabase/server";

// Edit a chapter: prefill the shared ChapterForm with its title + existing pages.
export default async function EditChapterPage({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const { id, chapterId } = await params;
  const supabase = await createClient();

  const [{ data: manga }, { data: chapter }] = await Promise.all([
    supabase.from("manga").select("title").eq("id", id).maybeSingle(),
    supabase
      .from("chapters")
      .select("id, number, title, pages")
      .eq("id", chapterId)
      .eq("manga_id", id)
      .maybeSingle(),
  ]);
  if (!manga || !chapter) notFound();

  const initial: ChapterInitial = {
    chapterId: chapter.id,
    number: chapter.number,
    title: chapter.title,
    pages: chapter.pages,
  };

  return (
    <ChapterForm
      mangaId={id}
      mangaTitle={manga.title}
      initial={initial}
    />
  );
}
