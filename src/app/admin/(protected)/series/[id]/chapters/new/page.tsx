import { notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import CreateChapterScreen from "@/screens/admin/CreateChapterScreen";

// Create Chapter form for a series. `params` is async in Next 16.
export default async function NewChapterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: manga } = await supabase
    .from("manga")
    .select("id, title")
    .eq("id", id)
    .maybeSingle();
  if (!manga) notFound();

  const { data: last } = await supabase
    .from("chapters")
    .select("number")
    .eq("manga_id", id)
    .order("number", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <CreateChapterScreen
      mangaId={manga.id}
      mangaTitle={manga.title}
      nextNumber={(last?.number ?? 0) + 1}
    />
  );
}
