import { notFound } from "next/navigation";

import { getAdjacentChapters, getChapter, getMangaBySlug } from "@/data";
import ChapterReaderPage from "@/screens/ChapterReaderPage";

// [id] is the manga slug; [chapterId] is the chapter uuid. Rendered on demand
// from the DB so newly added chapters are readable without a rebuild.
export default async function ChapterReader({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const { id: slug, chapterId } = await params;

  const manga = await getMangaBySlug(slug);
  if (!manga) notFound();

  const [chapter, adjacent] = await Promise.all([
    getChapter(manga.id, chapterId),
    getAdjacentChapters(manga.id, chapterId),
  ]);
  if (!chapter) notFound();

  return (
    <ChapterReaderPage
      manga={manga}
      chapter={chapter}
      prev={adjacent.prev}
      next={adjacent.next}
    />
  );
}
