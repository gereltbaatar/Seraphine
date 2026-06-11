-- ============================================================================
-- Read tracking: record that the current user opened a chapter, and bump the
-- series view count. Exposed as a SECURITY DEFINER function so a normal (non-
-- admin) reader can increment manga.views — which RLS otherwise restricts to
-- admins. The function only ever inserts the caller's OWN chapter_reads row
-- (auth.uid()), so it can't be abused to write on someone else's behalf.
-- ============================================================================

create or replace function public.record_chapter_read(
  p_manga_id   text,
  p_chapter_id text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_new  boolean;
begin
  -- Anonymous callers: nothing to record.
  if v_user is null then
    return;
  end if;

  -- Record the read; ON CONFLICT tells us whether this is a first-time read.
  insert into public.chapter_reads (user_id, chapter_id)
  values (v_user, p_chapter_id)
  on conflict (user_id, chapter_id) do nothing;

  get diagnostics v_new = row_count;  -- 1 = inserted (new), 0 = already read

  -- Count a view only the first time this user reads this chapter, so reloads
  -- don't inflate it.
  if v_new then
    update public.manga set views = views + 1 where id = p_manga_id;
  end if;
end;
$$;

-- Any authenticated user may call it (the body enforces it only writes their
-- own row). anon is intentionally excluded.
grant execute on function public.record_chapter_read(text, text) to authenticated;
