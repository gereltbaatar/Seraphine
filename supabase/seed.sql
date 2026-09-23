-- ============================================================================
-- Seed: mirrors the mock catalog in src/data (8 manga, 10 categories) so the
-- real DB starts with the same content the app shipped with.
--
-- Image URLs reproduce the picsum.photos seed helpers from src/data/manga.ts:
--   cover : picsum.photos/seed/<seed>/400/600
--   banner: picsum.photos/seed/<seed>-banner/1200/500
--   page  : picsum.photos/seed/<seed>-<chapterNumber>-p<n>/800/1200
--
-- Chapters + pages are generated procedurally, exactly like makeChapters().
-- Reaction counts are NOT seeded — they derive from real chapter_reactions rows.
--
-- Idempotent: re-running upserts catalog rows and regenerates chapters.
-- ============================================================================

-- --- categories -------------------------------------------------------------
-- Card art + overlay colours mirror what an admin would set in
-- /admin/categories, so the home page category grid has something to show on a
-- fresh reset. Images are picsum placeholders like the rest of this seed;
-- real deployments replace them via the admin upload.
insert into public.categories
  (id, name, slug, image, overlay_color, overlay_opacity, sort_order) values
  ('cat-action',        'Action',        'action',        'https://picsum.photos/seed/cat-action/800/800',        '#dc2626', 0.45, 1),
  ('cat-adventure',     'Adventure',     'adventure',     'https://picsum.photos/seed/cat-adventure/800/800',     '#ea580c', 0.45, 2),
  ('cat-romance',       'Romance',       'romance',       'https://picsum.photos/seed/cat-romance/800/800',       '#db2777', 0.45, 3),
  ('cat-fantasy',       'Fantasy',       'fantasy',       'https://picsum.photos/seed/cat-fantasy/800/800',       '#7c3aed', 0.45, 4),
  ('cat-comedy',        'Comedy',        'comedy',        'https://picsum.photos/seed/cat-comedy/800/800',        '#ca8a04', 0.45, 5),
  ('cat-drama',         'Drama',         'drama',         'https://picsum.photos/seed/cat-drama/800/800',         '#0891b2', 0.45, 6),
  ('cat-horror',        'Horror',        'horror',        'https://picsum.photos/seed/cat-horror/800/800',        '#111827', 0.55, 7),
  ('cat-sci-fi',        'Sci-Fi',        'sci-fi',        'https://picsum.photos/seed/cat-sci-fi/800/800',        '#2563eb', 0.45, 8),
  ('cat-slice-of-life', 'Slice of Life', 'slice-of-life', 'https://picsum.photos/seed/cat-slice-of-life/800/800', '#16a34a', 0.45, 9),
  ('cat-mystery',       'Mystery',       'mystery',       'https://picsum.photos/seed/cat-mystery/800/800',       '#4338ca', 0.45, 10)
on conflict (id) do update
  set name            = excluded.name,
      slug            = excluded.slug,
      image           = excluded.image,
      overlay_color   = excluded.overlay_color,
      overlay_opacity = excluded.overlay_opacity,
      sort_order      = excluded.sort_order;

-- --- manga ------------------------------------------------------------------
-- seed = manga id minus the 'mg-' prefix in the original data; we just store the
-- full picsum URLs directly here. (cafe-on-the-hill used seed 'cafe-hill',
-- dragon-tax / hollow-house / last-signal / iron-petal used short seeds.)
insert into public.manga
  (id, title, description, status, cover_image, banner_image, chapter_count, views, rating, created_at, updated_at)
values
  ('mg-shadow-blade', 'Shadow Blade',
   'A wandering swordsman bound to a cursed blade hunts the demons that destroyed his clan, discovering the blade has plans of its own.',
   'ongoing',
   'https://picsum.photos/seed/shadow-blade/400/600',
   'https://picsum.photos/seed/shadow-blade-banner/1200/500',
   12, 482300, 4.8, '2025-09-01T00:00:00Z', '2026-06-01T00:00:00Z'),

  ('mg-spring-letters', 'Spring Letters',
   'Two pen pals who have never met realize they attend the same university — and have been quietly falling for each other for years.',
   'completed',
   'https://picsum.photos/seed/spring-letters/400/600',
   'https://picsum.photos/seed/spring-letters-banner/1200/500',
   30, 731900, 4.9, '2024-03-12T00:00:00Z', '2025-12-20T00:00:00Z'),

  ('mg-neon-circuit', 'Neon Circuit',
   'In a flooded megacity, a teenage netrunner stumbles on an AI that remembers a world before the rain — and the corporations that want it erased.',
   'ongoing',
   'https://picsum.photos/seed/neon-circuit/400/600',
   'https://picsum.photos/seed/neon-circuit-banner/1200/500',
   18, 305400, 4.6, '2025-06-05T00:00:00Z', '2026-05-28T00:00:00Z'),

  ('mg-cafe-on-the-hill', 'Café on the Hill',
   'A burnt-out office worker inherits her grandmother''s mountain café and slowly rebuilds her life one regular customer at a time.',
   'ongoing',
   'https://picsum.photos/seed/cafe-hill/400/600',
   'https://picsum.photos/seed/cafe-hill-banner/1200/500',
   24, 198700, 4.7, '2025-01-20T00:00:00Z', '2026-06-03T00:00:00Z'),

  ('mg-hollow-house', 'The Hollow House',
   'Five strangers wake inside a house that rearranges itself every night. To leave, they must solve what each room remembers about them.',
   'ongoing',
   'https://picsum.photos/seed/hollow-house/400/600',
   'https://picsum.photos/seed/hollow-house-banner/1200/500',
   9, 256100, 4.5, '2025-10-31T00:00:00Z', '2026-05-30T00:00:00Z'),

  ('mg-dragon-tax', 'The Dragon''s Accountant',
   'After a dragon razes the kingdom''s treasury, a meek bookkeeper is conscripted to balance its hoard — and accidentally becomes its closest advisor.',
   'completed',
   'https://picsum.photos/seed/dragon-tax/400/600',
   'https://picsum.photos/seed/dragon-tax-banner/1200/500',
   40, 612800, 4.8, '2023-11-02T00:00:00Z', '2025-08-14T00:00:00Z'),

  ('mg-last-signal', 'Last Signal',
   'The lone operator of a deep-space relay station receives a transmission from a ship that vanished a century ago — and it''s asking for her by name.',
   'ended',
   'https://picsum.photos/seed/last-signal/400/600',
   'https://picsum.photos/seed/last-signal-banner/1200/500',
   15, 143200, 4.4, '2024-07-19T00:00:00Z', '2025-02-09T00:00:00Z'),

  ('mg-iron-petal', 'Iron Petal',
   'A disgraced knight and the rebel princess she once hunted forge an uneasy alliance to overthrow the empire that betrayed them both.',
   'ongoing',
   'https://picsum.photos/seed/iron-petal/400/600',
   'https://picsum.photos/seed/iron-petal-banner/1200/500',
   21, 421600, 4.7, '2025-04-08T00:00:00Z', '2026-06-04T00:00:00Z')
on conflict (id) do update set
  title = excluded.title, description = excluded.description, status = excluded.status,
  cover_image = excluded.cover_image, banner_image = excluded.banner_image,
  chapter_count = excluded.chapter_count, views = excluded.views, rating = excluded.rating,
  created_at = excluded.created_at, updated_at = excluded.updated_at;

-- --- manga ↔ categories -----------------------------------------------------
insert into public.manga_categories (manga_id, category_id) values
  ('mg-shadow-blade',     'cat-action'),
  ('mg-shadow-blade',     'cat-fantasy'),
  ('mg-shadow-blade',     'cat-adventure'),
  ('mg-spring-letters',   'cat-romance'),
  ('mg-spring-letters',   'cat-slice-of-life'),
  ('mg-spring-letters',   'cat-drama'),
  ('mg-neon-circuit',     'cat-sci-fi'),
  ('mg-neon-circuit',     'cat-action'),
  ('mg-neon-circuit',     'cat-mystery'),
  ('mg-cafe-on-the-hill', 'cat-slice-of-life'),
  ('mg-cafe-on-the-hill', 'cat-comedy'),
  ('mg-cafe-on-the-hill', 'cat-romance'),
  ('mg-hollow-house',     'cat-horror'),
  ('mg-hollow-house',     'cat-mystery'),
  ('mg-hollow-house',     'cat-drama'),
  ('mg-dragon-tax',       'cat-comedy'),
  ('mg-dragon-tax',       'cat-fantasy'),
  ('mg-dragon-tax',       'cat-adventure'),
  ('mg-last-signal',      'cat-sci-fi'),
  ('mg-last-signal',      'cat-horror'),
  ('mg-last-signal',      'cat-mystery'),
  ('mg-iron-petal',       'cat-action'),
  ('mg-iron-petal',       'cat-drama'),
  ('mg-iron-petal',       'cat-romance'),
  ('mg-iron-petal',       'cat-fantasy')
on conflict (manga_id, category_id) do nothing;

-- --- chapters + pages (procedural, mirrors makeChapters) --------------------
-- For each manga, generate `chapter_count` chapters. Page count per manga
-- matches the second arg passed to makeChapters() in src/data/manga.ts:
--   shadow-blade 8, spring-letters 10, neon-circuit 8, cafe-on-the-hill 12,
--   hollow-house 9, dragon-tax 11, last-signal 8, iron-petal 10.
with seeds (manga_id, page_seed, page_count) as (
  values
    ('mg-shadow-blade',     'mg-shadow-blade',     8),
    ('mg-spring-letters',   'mg-spring-letters',   10),
    ('mg-neon-circuit',     'mg-neon-circuit',     8),
    ('mg-cafe-on-the-hill', 'mg-cafe-on-the-hill', 12),
    ('mg-hollow-house',     'mg-hollow-house',     9),
    ('mg-dragon-tax',       'mg-dragon-tax',       11),
    ('mg-last-signal',      'mg-last-signal',      8),
    ('mg-iron-petal',       'mg-iron-petal',       10)
)
insert into public.chapters (id, manga_id, number, title, pages, created_at)
select
  m.id || '-ch-' || n               as id,
  m.id                              as manga_id,
  n                                 as number,
  'Chapter ' || n                   as title,
  (
    select array_agg(
      'https://picsum.photos/seed/' || s.page_seed || '-' || n || '-p' || p || '/800/1200'
      order by p
    )
    from generate_series(1, s.page_count) as p
  )                                 as pages,
  -- createdAt in the mock cycles months 01–09 by chapter index (i % 9)+1.
  make_timestamptz(2026, ((n - 1) % 9) + 1, 15, 0, 0, 0, 'UTC') as created_at
from public.manga m
join seeds s on s.manga_id = m.id
cross join generate_series(1, m.chapter_count) as n
on conflict (id) do update set
  title = excluded.title, pages = excluded.pages, created_at = excluded.created_at;
