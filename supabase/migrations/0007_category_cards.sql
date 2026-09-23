-- ============================================================================
-- Category cards.
--
-- Categories gain presentation fields so the home page can render each one as
-- a square card: a background image plus a colour overlay laid over it. Both
-- are admin-editable, so they live on the row rather than being hardcoded in
-- the UI.
--
--   image         — public Storage URL of the card background art (nullable:
--                   a category may exist before its art is uploaded; the UI
--                   falls back to a plain overlay-coloured card).
--   overlay_color — CSS colour drawn over the image. Stored as text so the
--                   admin can use any css value (#rrggbb, rgba(), oklch()…).
--   overlay_opacity — 0–1 multiplier applied to the overlay layer, so the same
--                   colour can be a wash or a near-solid tint.
--   sort_order    — manual ordering for the home grid; ties break by name.
--
-- Additive and idempotent: existing rows keep working, the app reads the new
-- columns with defaults.
-- ============================================================================

alter table public.categories
  add column if not exists image           text,
  add column if not exists overlay_color   text not null default '#111827',
  add column if not exists overlay_opacity real not null default 0.45,
  add column if not exists sort_order      int  not null default 0;

-- Keep opacity in a sane range; the UI slider stays within 0–1 too.
alter table public.categories
  drop constraint if exists categories_overlay_opacity_range;
alter table public.categories
  add constraint categories_overlay_opacity_range
  check (overlay_opacity >= 0 and overlay_opacity <= 1);

-- Home page reads every category ordered by sort_order, then name.
create index if not exists categories_sort_idx
  on public.categories (sort_order, name);

-- RLS: public read + admin write policies from 0005_uuid_ids.sql already cover
-- these columns (they are table-wide, not column-scoped), so nothing to add.
