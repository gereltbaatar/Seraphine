-- ============================================================================
-- Storage buckets for admin-uploaded images.
--
--   thumbnails — series square (cover_image) + vertical (banner_image) art.
--   chapters   — chapter page images.
--
-- Both are public-read (readers see the art) and admin-only write, reusing the
-- is_admin() helper from 0001_init.sql. Files live under storage.objects, so
-- the policies target that table filtered by bucket_id.
-- ============================================================================

insert into storage.buckets (id, name, public)
values
  ('thumbnails', 'thumbnails', true),
  ('chapters',   'chapters',   true)
on conflict (id) do nothing;

-- Idempotent: drop policies first so this migration can re-run cleanly.
drop policy if exists "thumbnails: public read"   on storage.objects;
drop policy if exists "chapters: public read"     on storage.objects;
drop policy if exists "thumbnails: admin write"   on storage.objects;
drop policy if exists "thumbnails: admin update"  on storage.objects;
drop policy if exists "thumbnails: admin delete"  on storage.objects;
drop policy if exists "chapters: admin write"     on storage.objects;
drop policy if exists "chapters: admin update"    on storage.objects;
drop policy if exists "chapters: admin delete"    on storage.objects;

-- --- read: anyone (public art) ----------------------------------------------
create policy "thumbnails: public read"
  on storage.objects for select
  using (bucket_id = 'thumbnails');

create policy "chapters: public read"
  on storage.objects for select
  using (bucket_id = 'chapters');

-- --- write/update/delete: admins only ---------------------------------------
create policy "thumbnails: admin write"
  on storage.objects for insert
  with check (bucket_id = 'thumbnails' and public.is_admin());

create policy "thumbnails: admin update"
  on storage.objects for update
  using (bucket_id = 'thumbnails' and public.is_admin())
  with check (bucket_id = 'thumbnails' and public.is_admin());

create policy "thumbnails: admin delete"
  on storage.objects for delete
  using (bucket_id = 'thumbnails' and public.is_admin());

create policy "chapters: admin write"
  on storage.objects for insert
  with check (bucket_id = 'chapters' and public.is_admin());

create policy "chapters: admin update"
  on storage.objects for update
  using (bucket_id = 'chapters' and public.is_admin())
  with check (bucket_id = 'chapters' and public.is_admin());

create policy "chapters: admin delete"
  on storage.objects for delete
  using (bucket_id = 'chapters' and public.is_admin());
