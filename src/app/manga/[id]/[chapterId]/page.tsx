import { notFound, redirect } from "next/navigation";

import { getAdjacentChapters, getChapter, getMangaBySlug } from "@/data";
import { getCurrentUser } from "@/lib/supabase/auth";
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

  // Reading a chapter requires sign-in. Unauthenticated visitors are bounced to
  // the series detail page, which opens the login dialog and remembers this
  // chapter as `next` so they land back here after signing in. The chapter
  // content is never fetched for a signed-out visitor.
  const user = await getCurrentUser();
  if (!user) {
    const next = encodeURIComponent(`/manga/${slug}/${chapterId}`);
    redirect(`/manga/${slug}?login=1&next=${next}`);
  }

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
