# Admin UI — Create Series / Create Chapter (design)

Date: 2026-06-11

## Goal

An admin-only area where an authenticated admin can create manga series and
chapters, matching the reference "Create Series" form (source language, title,
summary, category, square + vertical thumbnails). Login via Google through
Supabase Auth; access gated on `role = 'admin'`.

## Decisions (from brainstorming)

- **Auth**: Supabase Auth + Google OAuth (not Auth0).
- **Admin gate**: check `public.users.role = 'admin'`. First admin set via SQL.
- **Scope (this pass)**: Google login + admin gate + Create Series + Create
  Chapter. Images to Supabase Storage. No list/edit/delete yet (later).
- **Image storage**: Supabase Storage, public-read buckets, admin-only write.
- **Chapter pages**: multi-image upload at once, ordered.

## 1. Structure & auth flow

Routes:

```
src/app/
  auth/callback/route.ts              # Google OAuth return: code -> session
  admin/
    layout.tsx                        # server gate: not admin -> /admin/login
    page.tsx                          # admin home (link to create series)
    login/page.tsx                    # "Sign in with Google"
    series/new/page.tsx               # Create Series form
    series/[id]/chapters/new/page.tsx # Create Chapter form
```

Flow:
1. `/admin/login` -> `signInWithOAuth({ provider: 'google' })`.
2. Google -> `/auth/callback` exchanges code for session cookie -> `/admin`.
3. `/admin/layout.tsx` (server) runs on every `/admin/*` load:
   `getUser()`; if not logged in OR `role != 'admin'` -> redirect `/admin/login`.
4. Server-side gate is the real protection (not just hidden UI). RLS in the DB
   is the second layer.

## 2. OAuth setup (dashboard, done by user)

1. Google Cloud Console -> OAuth client -> Client ID + Secret.
2. Supabase -> Authentication -> Providers -> Google -> enable + paste creds.
3. Google authorized redirect: `https://<ref>.supabase.co/auth/v1/callback`.
4. Supabase -> URL Configuration -> Site URL `http://localhost:3000`.

## 3. Data flow

**Create Series** (Server Action):
1. Validate title (1-50), summary (0-500), category (primary required), language.
2. Upload images to Storage `thumbnails` bucket: square -> `cover_image`,
   vertical -> `banner_image`.
3. Insert into `manga` (generated id, `chapter_count=0`, `views=0`, `rating=0`).
4. Insert into `manga_categories` for selected categories.
5. Redirect to `/admin/series/[id]/chapters/new`.

**Create Chapter** (Server Action):
1. Validate chapter title + >=1 page image.
2. Upload pages to `chapters/<mangaId>/<chapterId>/`, keep ordered URL array.
3. Insert into `chapters` (`pages[]`, `number` = current max + 1).
4. Update `manga.chapter_count` and `updated_at`.

All writes run through **Server Actions using the logged-in user's session**
(not service-role), so RLS applies as a second guard.

## 4. Storage & UI

New migration `0002_storage.sql`:
- `thumbnails` bucket (public read), `chapters` bucket (public read).
- Policies: read = anyone; insert/delete = `is_admin()`.

shadcn components to add: `input`, `textarea`, `select`, `label`.

Custom components (`src/components/admin/`):
- `ImageUpload` — single image, preview, size/format check.
- `MultiImageUpload` — many images, preview grid, reorder.
- `CharCounter` — `0/50`, `0/500`.
- `SignInButton` — Google sign-in.

Validation: format JPG/JPEG/PNG; square <500KB, vertical <700KB. Checked on the
client (UX) and re-checked on the server (safety).

Image -> column mapping: **square -> `cover_image`**, **vertical -> `banner_image`**.

## 5. Errors, validation, testing

- Server Action returns `{ ok: true, id } | { ok: false, error }`.
- Upload before insert; if upload fails, no DB write.
- Partial success (series saved, chapter not) is fine — add chapter again later.
- No test runner in repo (per CLAUDE.md). Verify via `npm run build` + manual
  dev run of the full flow. Vitest deferred (YAGNI).

## File list

- SQL: `supabase/migrations/0002_storage.sql`
- Auth: `src/app/auth/callback/route.ts`
- Routes: `src/app/admin/{layout,page}.tsx`, `login/page.tsx`,
  `series/new/page.tsx`, `series/[id]/chapters/new/page.tsx`
- Screens: `src/screens/admin/{AdminLoginScreen,CreateSeriesScreen,CreateChapterScreen}.tsx`
- Components: `src/components/admin/{ImageUpload,MultiImageUpload,CharCounter,SignInButton}.tsx`
- Lib: `src/lib/admin/{actions.ts,upload.ts}`, admin helper in `src/lib/supabase/`
- shadcn ui: `input`, `textarea`, `select`, `label`
