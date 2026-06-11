-- ============================================================================
-- Switch catalog primary keys from text to uuid, and add URL slug columns.
--
-- DB-d zovhon turshiltyn data baisan tul catalog + tuund holbogdson hereglegchiin
-- huснэgtuudiig цэвэрээс дахин үүсгэнэ (drop + recreate). uuid PK ni standart,
-- manga.slug ni URL-d (e.g. /manga/shadow-blade) hereglegdene.
--
-- Catalog: categories, manga, manga_categories, chapters  -> uuid PK
-- User FK tables that point at manga/chapter ids are recreated with uuid FKs:
--   manga_status, reading_progress, chapter_reactions, chapter_reads, comments
-- (users table is untouched.)
-- ============================================================================

-- Drop dependents first (FKs cascade). Order: user tables -> chapters/joins -> manga -> categories.
drop table if exists public.comments           cascade;
drop table if exists public.chapter_reads      cascade;
drop table if exists public.chapter_reactions  cascade;
drop table if exists public.reading_progress   cascade;
drop table if exists public.manga_status       cascade;
drop table if exists public.chapters           cascade;
drop table if exists public.manga_categories   cascade;
drop table if exists public.manga              cascade;
drop table if exists public.categories         cascade;

-- ============================================================================
-- CATALOG (uuid PKs)
-- ============================================================================
create table public.categories (
  id   uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null
);

create table public.manga (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,              -- URL identifier
  title         text not null,
  description   text not null default '',
  status        manga_publication_status not null default 'ongoing',
  cover_image   text not null,
  banner_image  text not null,
  chapter_count int  not null default 0,
  views         int  not null default 0,
  rating        numeric(2,1) not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.manga_categories (
  manga_id    uuid not null references public.manga (id)      on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (manga_id, category_id)
);

create table public.chapters (
  id         uuid primary key default gen_random_uuid(),
  manga_id   uuid not null references public.manga (id) on delete cascade,
  number     int  not null,
  title      text not null,
  pages      text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (manga_id, number)
);

create index manga_views_idx          on public.manga (views desc);
create index manga_rating_idx         on public.manga (rating desc);
create index manga_updated_at_idx     on public.manga (updated_at desc);
create index manga_created_at_idx     on public.manga (created_at desc);
create index manga_status_idx         on public.manga (status);
create index manga_slug_idx           on public.manga (slug);
create index manga_categories_cat_idx on public.manga_categories (category_id);
create index chapters_manga_idx       on public.chapters (manga_id, number);

-- ============================================================================
-- USER DATA (uuid FKs to manga/chapter)
-- ============================================================================
create table public.manga_status (
  user_id    uuid not null references public.users (id) on delete cascade,
  manga_id   uuid not null references public.manga (id) on delete cascade,
  reaction   text check (reaction in ('like', 'dislike')),
  saved      boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, manga_id)
);
create index manga_status_saved_idx on public.manga_status (user_id) where saved;

create table public.reading_progress (
  user_id    uuid not null references public.users (id)    on delete cascade,
  manga_id   uuid not null references public.manga (id)    on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  page_index int  not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, manga_id)
);
create index reading_progress_user_idx on public.reading_progress (user_id, updated_at desc);

create table public.chapter_reactions (
  user_id    uuid not null references public.users (id)    on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  reaction   reaction_type not null,
  created_at timestamptz not null default now(),
  primary key (user_id, chapter_id)
);
create index chapter_reactions_chapter_idx on public.chapter_reactions (chapter_id, reaction);

create table public.chapter_reads (
  user_id    uuid not null references public.users (id)    on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  read_at    timestamptz not null default now(),
  primary key (user_id, chapter_id)
);

create table public.comments (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.users (id)    on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  text       text not null check (length(trim(text)) > 0),
  created_at timestamptz not null default now()
);
create index comments_chapter_idx on public.comments (chapter_id, created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY (same policies as before, new tables)
-- ============================================================================
alter table public.categories        enable row level security;
alter table public.manga             enable row level security;
alter table public.manga_categories  enable row level security;
alter table public.chapters          enable row level security;
alter table public.manga_status      enable row level security;
alter table public.reading_progress  enable row level security;
alter table public.chapter_reactions enable row level security;
alter table public.chapter_reads     enable row level security;
alter table public.comments          enable row level security;

create policy "categories: read"  on public.categories for select using (true);
create policy "categories: admin" on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

create policy "manga: read"  on public.manga for select using (true);
create policy "manga: admin" on public.manga for all
  using (public.is_admin()) with check (public.is_admin());

create policy "manga_categories: read"  on public.manga_categories for select using (true);
create policy "manga_categories: admin" on public.manga_categories for all
  using (public.is_admin()) with check (public.is_admin());

create policy "chapters: read"  on public.chapters for select using (true);
create policy "chapters: admin" on public.chapters for all
  using (public.is_admin()) with check (public.is_admin());

create policy "manga_status: own" on public.manga_status for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "reading_progress: own" on public.reading_progress for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "chapter_reactions: own" on public.chapter_reactions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "chapter_reads: own" on public.chapter_reads for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "comments: read all" on public.comments for select using (true);
create policy "comments: insert own" on public.comments for insert
  with check (auth.uid() = user_id);
create policy "comments: update own" on public.comments for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "comments: delete own or admin" on public.comments for delete
  using (auth.uid() = user_id or public.is_admin());

-- ============================================================================
-- Functions that referenced the old text ids — recreate with uuid signatures.
-- ============================================================================

-- Read tracking: now takes uuid ids.
drop function if exists public.record_chapter_read(text, text);
create or replace function public.record_chapter_read(
  p_manga_id   uuid,
  p_chapter_id uuid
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
  if v_user is null then
    return;
  end if;

  insert into public.chapter_reads (user_id, chapter_id)
  values (v_user, p_chapter_id)
  on conflict (user_id, chapter_id) do nothing;

  get diagnostics v_new = row_count;

  if v_new then
    update public.manga set views = views + 1 where id = p_manga_id;
  end if;
end;
$$;
grant execute on function public.record_chapter_read(uuid, uuid) to authenticated;

-- Admin stats: manga_id is now uuid in the returned tables. Drop first because
-- the return type changed (text -> uuid), which create-or-replace can't do.
drop function if exists public.admin_series_stats();
create or replace function public.admin_series_stats()
returns table (
  manga_id        uuid,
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
  where public.is_admin();
$$;
grant execute on function public.admin_series_stats() to authenticated;

-- admin_overview_stats returns only counts, no ids — unchanged signature, but
-- recreate so it binds to the new tables.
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
grant execute on function public.admin_overview_stats() to authenticated;
