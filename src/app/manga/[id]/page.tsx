import { notFound } from "next/navigation";

import { getMangaBySlug } from "@/data";
import MangaDetailPage from "@/screens/MangaDetailPage";

// The [id] route segment now carries the manga slug (e.g. /manga/shadow-blade).
// Rendered on demand from the DB so new series appear without a rebuild.
export default async function MangaDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: slug } = await params;
  const manga = await getMangaBySlug(slug);
  if (!manga) notFound();

  return <MangaDetailPage manga={manga} />;
}
