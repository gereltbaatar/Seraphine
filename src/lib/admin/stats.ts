import { createClient } from "@/lib/supabase/server";

// Admin analytics fetchers. Call from admin Server Components; they run as the
// signed-in admin, so the SECURITY DEFINER functions' is_admin() check passes.

export type OverviewStats = {
  total_series: number;
  total_chapters: number;
  total_views: number;
  unique_readers: number;
  total_reactions: number;
  total_comments: number;
};

export type SeriesStats = {
  manga_id: string;
  unique_readers: number;
  total_reads: number;
  reaction_count: number;
  comment_count: number;
};

export const getOverviewStats = async (): Promise<OverviewStats> => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("admin_overview_stats").single();
  return (
    data ?? {
      total_series: 0,
      total_chapters: 0,
      total_views: 0,
      unique_readers: 0,
      total_reactions: 0,
      total_comments: 0,
    }
  );
};

// Returns a map of manga_id -> stats for easy lookup when rendering cards.
export const getSeriesStatsMap = async (): Promise<
  Record<string, SeriesStats>
> => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("admin_series_stats");
  const map: Record<string, SeriesStats> = {};
  for (const row of data ?? []) map[row.manga_id] = row;
  return map;
};
