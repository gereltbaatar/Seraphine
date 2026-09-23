import { notFound } from "next/navigation";

import { ChapterAuthGate } from "@/components/auth";
import { getMangaBySlug } from "@/data";
import { getCurrentUser } from "@/lib/supabase/auth";
import MangaDetailPage from "@/screens/MangaDetailPage";

// The [id] route segment now carries the manga slug (e.g. /manga/shadow-blade).
// Rendered on demand from the DB so new series appear without a rebuild.
//
// `?login=1&next=<path>` opens the sign-in dialog over the detail page — the
// chapter reader redirects signed-out visitors here so they log in with the
// series in view, then return to the chapter (`next`) once signed in.
export default async function MangaDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ login?: string; next?: string }>;
}) {
  const { id: slug } = await params;
  const { login, next } = await searchParams;

  const manga = await getMangaBySlug(slug);
  if (!manga) notFound();

  // Only show the gate if asked (login=1) AND the visitor isn't already signed
  // in (e.g. a stale link after logging in elsewhere).
  const showGate = login === "1" && !(await getCurrentUser());
  const dest = next && next.startsWith("/") ? next : `/manga/${slug}`;

  return (
    <>
      <MangaDetailPage manga={manga} />
      {showGate && (
        <ChapterAuthGate redirectTo={dest} backHref={`/manga/${slug}`} />
      )}
    </>
  );
}
