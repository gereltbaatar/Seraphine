-- ============================================================================
-- Admin analytics. The user-owned tables (chapter_reads, chapter_reactions,
-- comments) have "own row only" RLS, so even an admin can't read across users
-- through a normal select. These SECURITY DEFINER functions aggregate across
-- all users and return only counts — never individual rows — and they refuse to
-- run unless the caller is an admin.
-- ============================================================================

-- Per-series stats: unique readers, total reads, reactions, comments. One row
-- per manga. Used by the admin Series card grid.
create or replace function public.admin_series_stats()
returns table (
  manga_id        text,
  unique_readers  bigint,
  total_reads     bigint,
  reaction_count  bigint,
  comment_count   bigint
)
language sql
security definer
set search_path = public
as $$
  select
    m.id,
    coalesce(r.unique_readers, 0),
    coalesce(r.total_reads, 0),
    coalesce(rx.reaction_count, 0),
    coalesce(c.comment_count, 0)
  from public.manga m
  left join (
    select ch.manga_id,
           count(distinct cr.user_id) as unique_readers,
           count(*)                   as total_reads
    from public.chapter_reads cr
    join public.chapters ch on ch.id = cr.chapter_id
    group by ch.manga_id
  ) r on r.manga_id = m.id
  left join (
    select ch.manga_id, count(*) as reaction_count
    from public.chapter_reactions crx
    join public.chapters ch on ch.id = crx.chapter_id
    group by ch.manga_id
  ) rx on rx.manga_id = m.id
  left join (
    select ch.manga_id, count(*) as comment_count
    from public.comments cm
    join public.chapters ch on ch.id = cm.chapter_id
    group by ch.manga_id
  ) c on c.manga_id = m.id
  where public.is_admin();  -- returns no rows unless caller is admin
$$;

-- Site-wide totals for the dashboard cards.
create or replace function public.admin_overview_stats()
returns table (
  total_series    bigint,
  total_chapters  bigint,
  total_views     bigint,
  unique_readers  bigint,
  total_reactions bigint,
  total_comments  bigint
)
language sql
security definer
set search_path = public
as $$
  select
    (select count(*) from public.manga),
    (select count(*) from public.chapters),
    (select coalesce(sum(views), 0) from public.manga),
    (select count(distinct user_id) from public.chapter_reads),
    (select count(*) from public.chapter_reactions),
    (select count(*) from public.comments)
  where public.is_admin();
$$;

grant execute on function public.admin_series_stats()   to authenticated;
grant execute on function public.admin_overview_stats() to authenticated;
