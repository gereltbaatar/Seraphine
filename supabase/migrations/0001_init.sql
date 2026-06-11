-- ============================================================================
-- Manga/Webtoon reader — initial schema
--
-- Mirrors the domain types in src/types/manga.ts and replaces the five
-- localStorage stores in src/lib with auth-backed tables.
--
-- Layers:
--   CATALOG  (categories, manga, manga_categories, chapters) — public read,
--            admin write.
--   USER     (users, manga_status, reading_progress, chapter_reactions,
--            chapter_reads, comments) — each row owned by a user via RLS.
--
-- Conventions: snake_case columns; the app maps to camelCase in the data layer.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Idempotent reset. This is the initial setup migration; dropping first lets it
-- re-run cleanly if a previous attempt half-applied. Safe here because there is
-- no real data yet. (Remove this block once the schema is established.)
-- ----------------------------------------------------------------------------
-- on_auth_user_created lives on auth.users (which always exists); drop it
-- explicitly. protect_user_role_update lives on public.users and is removed by
-- the `drop table public.users cascade` below, so it isn't dropped here.
drop trigger  if exists on_auth_user_created      on auth.users;
drop function if exists public.handle_new_user()   cascade;
drop function if exists public.protect_user_role() cascade;
drop function if exists public.is_admin()          cascade;

drop table if exists public.comments          cascade;
drop table if exists public.chapter_reads      cascade;
drop table if exists public.chapter_reactions  cascade;
drop table if exists public.reading_progress   cascade;
drop table if exists public.manga_status       cascade;
drop table if exists public.chapters           cascade;
drop table if exists public.manga_categories   cascade;
drop table if exists public.manga              cascade;
drop table if exists public.categories         cascade;
drop table if exists public.users              cascade;

drop type if exists reaction_type            cascade;
drop type if exists manga_publication_status cascade;
drop type if exists manga_status             cascade;  -- old name from a prior attempt
drop type if exists user_role                cascade;

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
create type user_role               as enum ('user', 'admin');
create type manga_publication_status as enum ('ongoing', 'completed', 'ended');
create type reaction_type            as enum ('like', 'love', 'funny', 'wow', 'sad');

-- ============================================================================
-- USERS  (1:1 with auth.users; profile + role)
-- ============================================================================
create table public.users (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text unique not null,
  display_name text,
  avatar_url   text,
  role         user_role not null default 'user',
  created_at   timestamptz not null default now()
);

-- SECURITY DEFINER so it can read public.users without tripping the table's own
-- RLS (which would recurse). STABLE: same result within a statement.
create function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-create a public.users row whenever someone signs up via Supabase Auth.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, username, display_name, avatar_url)
  values (
    new.id,
    -- Fall back to a unique username derived from the user id.
    coalesce(new.raw_user_meta_data ->> 'username', 'user_' || left(new.id::text, 8)),
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent non-admins from changing their own `role` (privilege escalation).
-- Admins bypass this; regular users get the old role silently restored.
create function public.protect_user_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

create trigger protect_user_role_update
  before update on public.users
  for each row execute function public.protect_user_role();

-- ============================================================================
-- CATALOG
-- ============================================================================
create table public.categories (
  id   text primary key,          -- e.g. 'cat-action'
  name text not null,
  slug text unique not null
);

create table public.manga (
  id            text primary key,  -- e.g. 'mg-shadow-blade'
  title         text not null,
  description   text not null default '',
  status        manga_publication_status not null default 'ongoing',
  cover_image   text not null,
  banner_image  text not null,
  chapter_count int  not null default 0,   -- denormalized = count(chapters)
  views         int  not null default 0,
  rating        numeric(2,1) not null default 0,  -- 0.0 – 5.0
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Many-to-many: manga ↔ category (replaces Manga.categoryIds[]).
create table public.manga_categories (
  manga_id    text not null references public.manga (id)      on delete cascade,
  category_id text not null references public.categories (id) on delete cascade,
  primary key (manga_id, category_id)
);

create table public.chapters (
  id         text primary key,    -- e.g. 'mg-shadow-blade-ch-1'
  manga_id   text not null references public.manga (id) on delete cascade,
  number     int  not null,
  title      text not null,
  pages      text[] not null default '{}',  -- ordered page image URLs
  created_at timestamptz not null default now(),
  unique (manga_id, number)
);

-- Catalog indexes (back the home-page ordering + category/search queries).
create index manga_views_idx        on public.manga (views desc);
create index manga_rating_idx       on public.manga (rating desc);
create index manga_updated_at_idx   on public.manga (updated_at desc);
create index manga_created_at_idx   on public.manga (created_at desc);
create index manga_status_idx       on public.manga (status);
create index manga_categories_cat_idx on public.manga_categories (category_id);
create index chapters_manga_idx     on public.chapters (manga_id, number);

-- ============================================================================
-- USER DATA
-- ============================================================================

-- Per-manga like/dislike + saved ("My Loved"). Replaces manga:status.
create table public.manga_status (
  user_id    uuid not null references public.users (id) on delete cascade,
  manga_id   text not null references public.manga (id) on delete cascade,
  reaction   text check (reaction in ('like', 'dislike')),
  saved      boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, manga_id)
);
create index manga_status_saved_idx on public.manga_status (user_id) where saved;

-- "Continue reading" — one row per manga, overwritten as you read. (manga:progress)
create table public.reading_progress (
  user_id    uuid not null references public.users (id)    on delete cascade,
  manga_id   text not null references public.manga (id)    on delete cascade,
  chapter_id text not null references public.chapters (id) on delete cascade,
  page_index int  not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, manga_id)
);
create index reading_progress_user_idx on public.reading_progress (user_id, updated_at desc);

-- One emoji reaction per user per chapter. Counts are COUNT(*) GROUP BY reaction.
-- The PK enforces "no double-reacting" (replaces the manga:reactions dedupe).
create table public.chapter_reactions (
  user_id    uuid not null references public.users (id)    on delete cascade,
  chapter_id text not null references public.chapters (id) on delete cascade,
  reaction   reaction_type not null,
  created_at timestamptz not null default now(),
  primary key (user_id, chapter_id)
);
create index chapter_reactions_chapter_idx on public.chapter_reactions (chapter_id, reaction);

-- Read-state ticks in the chapter list. (manga:read)
create table public.chapter_reads (
  user_id    uuid not null references public.users (id)    on delete cascade,
  chapter_id text not null references public.chapters (id) on delete cascade,
  read_at    timestamptz not null default now(),
  primary key (user_id, chapter_id)
);

-- Chapter comments. (manga:comments)
create table public.comments (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.users (id)    on delete cascade,
  chapter_id text not null references public.chapters (id) on delete cascade,
  text       text not null check (length(trim(text)) > 0),
  created_at timestamptz not null default now()
);
create index comments_chapter_idx on public.comments (chapter_id, created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.users             enable row level security;
alter table public.categories        enable row level security;
alter table public.manga             enable row level security;
alter table public.manga_categories  enable row level security;
alter table public.chapters          enable row level security;
alter table public.manga_status      enable row level security;
alter table public.reading_progress  enable row level security;
alter table public.chapter_reactions enable row level security;
alter table public.chapter_reads     enable row level security;
alter table public.comments          enable row level security;

-- --- users ------------------------------------------------------------------
-- Profiles are publicly readable (comment authors, etc.).
create policy "users: read all"        on public.users for select using (true);
-- You may update your own profile. Role escalation is blocked by the
-- `protect_user_role` trigger below, not by RLS (RLS WITH CHECK can't see the
-- pre-update value, and self-referencing the table here would recurse).
create policy "users: update own"      on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
-- Admins can do anything to any profile (e.g. grant roles, ban).
create policy "users: admin all"       on public.users for all
  using (public.is_admin()) with check (public.is_admin());

-- --- catalog (public read, admin write) -------------------------------------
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

-- --- user-owned rows (own row only) -----------------------------------------
create policy "manga_status: own" on public.manga_status for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "reading_progress: own" on public.reading_progress for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "chapter_reactions: own" on public.chapter_reactions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "chapter_reads: own" on public.chapter_reads for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- --- comments ---------------------------------------------------------------
create policy "comments: read all" on public.comments for select using (true);
create policy "comments: insert own" on public.comments for insert
  with check (auth.uid() = user_id);
create policy "comments: update own" on public.comments for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- Author OR admin can delete (moderation).
create policy "comments: delete own or admin" on public.comments for delete
  using (auth.uid() = user_id or public.is_admin());
