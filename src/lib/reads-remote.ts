import { createClient } from "@/lib/supabase/client";

// Records a chapter read in the DB for signed-in users (feeds the admin reader
// stats). No-ops for anonymous visitors — they still get the localStorage read
// ticks via markChapterRead. Fire-and-forget: failures are swallowed so reading
// is never blocked by a tracking hiccup.
export const recordChapterReadRemote = async (
  mangaId: string,
  chapterId: string,
) => {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.rpc("record_chapter_read", {
      p_manga_id: mangaId,
      p_chapter_id: chapterId,
    });
  } catch {
    // Tracking is best-effort; ignore errors.
  }
};
