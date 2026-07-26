# MVP Step 2 — Reader/Team Roles, Required Auth & Creator Upload

**Date:** 2026-06-18
**Status:** Plan / development-ready roadmap
**Target codebase:** `manga-two` (extend in place — do **not** rebuild in `zuno`)

---

## 0. Context & framing (read this first)

This plan is the **delta** between what `manga-two` already ships and what MVP Step 2 requires. `manga-two` is far more built-out than a blank slate — it already has:

- **Auth** — Supabase Auth (Google OAuth), three-tier client (`browser` / `server` / `admin` service-role), session refresh in `src/proxy.ts`, an auto-create-profile trigger, and a `user_role` enum (`user` | `admin`).
- **Admin content management** — full series + chapter CRUD under `src/app/admin/(protected)/`, shared `SeriesForm` / `ChapterForm`, `MultiImageUpload` with **dnd-kit drag-to-reorder**, and a robust `src/lib/admin/upload.ts` (JPG/PNG → WebP, EXIF rotate, 1600px downscale, tall-strip slicing, `{mangaId}/{chapterId}/pNNN-uuid.webp` paths).
- **Reader** — polished vertical-scroll reader (`src/components/reader/*`) with `next/image` lazy loading (`priority` on first 2 pages), IntersectionObserver progress tracking, auto-hiding chrome, light/dark, and prev/next chapter nav (`ChapterEndNav` + `getAdjacentChapters`).
- **Public screens** — home, list (category rows), search, schedule, loved, detail; reading-progress + read-ticks tracked in localStorage with a remote `record_chapter_read` RPC for signed-in users.
- **Beyond MVP scope already present** — `comments`, `chapter_reactions`, `manga_status` (like/save). These exist; Step 2 does not build them and need not surface them, but should not break them.

**Therefore Step 2 is not "build the platform." It is six targeted changes:**

1. **Roles** — extend `user_role` to `reader | team | admin`; choose role at registration.
2. **Required login before reading** — gate `/manga/*` (today fully public).
3. **Public auth UI** — email/password register/login + role selection (today only `/admin/login` via Google).
4. **Team ownership + Team dashboard** — add `owner_id` to series; a Team is a `role='team'` user; reuse the admin forms scoped to "my works."
5. **Genre filter** — a multi-select genre filter on the list/search experience (categories exist; filter UI does not).
6. **Admin moderation + age rating** — `pending → approved` gate before content is public; `age_rating` field.

**Locked product decisions (from stakeholder):**

| Decision | Choice |
| --- | --- |
| Build target | Extend `manga-two` in place |
| Public auth | Supabase **email/password** + Reader/Team picker at registration |
| Team model | `owner_id` on series; **a Team = a user with `role='team'`** (defer multi-member teams) |
| Moderation | **Approval gate** — Teams create as `pending`; Admin approves before public |

> ⚠️ **Codebase gotcha (must honor):** This is **Next.js 16.2.7 / React 19.2**. Middleware is renamed `proxy` (`src/proxy.ts`). Before touching routing/data-fetching/caching/server-client boundaries, read `node_modules/next/dist/docs/01-app/`. React Compiler is on — write idiomatic React, no manual `useMemo`/`useCallback`. Tailwind v4 is CSS-only in `globals.css` (no config file). Screens live in `src/screens/` (default export); reusable components in `src/components/<group>/` with a barrel `index.ts` (named export). Match these conventions exactly.

---

## 1. MVP Step 2 objectives

Measurable, demo-able outcomes. Step 2 is "done" when all five pass:

1. **Auth is enforced** — an anonymous visitor hitting any reading surface (`/manga/[id]`, `/manga/[id]/[chapterId]`) is redirected to login; after login they return to where they were headed. *Verify: open an incognito window, hit a chapter URL → land on login → sign in → land back on the chapter.*
2. **Role is chosen at registration** — the register form requires Reader or Team; the choice is persisted to `users.role`; the data model allows an Admin to change it later. *Verify: register two accounts, one each role; confirm `users.role` in DB; confirm Team lands in the Team dashboard, Reader lands on home.*
3. **A Team can publish end-to-end** — a `role='team'` user creates a series (title, cover, banner, genres, age rating) → adds an episode with ordered page images → submits for review, and sees it as **pending**. *Verify: complete the flow; the series exists with `owner_id = team user`, `status_review = 'pending'`.*
4. **Admin approves → Reader reads** — Admin sees the pending series in a review queue, approves it; a logged-in Reader then finds it on home/list, filters by genre, opens it, and scrolls smoothly through the episode and on to the next. *Verify: approve, then read as a Reader; confirm pending content is NOT visible pre-approval.*
5. **Ownership is enforced** — a Team can only see/edit/delete **their own** works; they cannot touch another Team's series via UI or direct server-action call. *Verify: RLS + server-action ownership check both reject a cross-team edit.*

---

## 2. Core features to implement

| # | Feature | One-line description | Priority |
| --- | --- | --- | --- |
| F1 | Role enum expansion | `user_role` → `reader \| team \| admin`; map legacy `user` → `reader` | **High** |
| F2 | Email/password registration + role picker | Public `/register` with Reader/Team choice, written to `users.role` | **High** |
| F3 | Email/password login + public account UI | Public `/login`; account menu + sign-out in nav | **High** |
| F4 | Required-auth gate on reading | Redirect anonymous users from `/manga/*` to `/login?next=…` | **High** |
| F5 | Series ownership | `manga.owner_id` (→ `users.id`); set on Team-created series | **High** |
| F6 | Team dashboard | `/studio` — list "my works," create series, add/reorder episodes, submit for review | **High** |
| F7 | Moderation review state | `status_review` (`pending \| approved \| rejected`); public queries show approved only | **High** |
| F8 | Admin review queue | Admin approves/rejects pending series; sets/edits age rating | **High** |
| F9 | Age rating | `manga.age_rating` (`all \| teen \| mature`); shown on detail, set by Team, overridable by Admin | **Medium** |
| F10 | Genre multi-select filter | Filter the catalog by one or more categories on list/search | **Medium** |
| F11 | Cloud reading-progress sync | Use existing `reading_progress` table now that readers are always authed | **Low** |
| F12 | Role-change in account settings | Reader↔Team self-service later; schema must not block it (build UI = Low) | **Low** |

---

## 3. New UI/UX improvements & additions

Design principle throughout (per product brief): **function over decoration, fast images, smooth vertical scroll.** Reuse existing `src/components/ui/*` (shadcn: button, input, label, select, card, etc.) and Mongolian-language copy conventions (`docs/i18n-mn-glossary.md`).

### 3.1 Register + role-select screen — **High**
- Route: `src/app/(auth)/register/page.tsx` → `src/screens/auth/RegisterScreen.tsx`.
- Fields: email, password, display name, **role selector (Reader / Team)** rendered as two large tappable cards (not a tiny radio) — Reader = "Унших" / Team = "Бүтээл нийтлэх". Each card carries a one-line description.
- Submit → Supabase `signUp` with `options.data` carrying `display_name` and the chosen `role`; the DB trigger reads it (see §4). On success, redirect by role (Team → `/studio`, Reader → `/` or `next`).
- Mirror the visual simplicity of the existing `AdminLoginScreen`.

### 3.2 Login screen + account UI in nav — **High**
- Route: `src/app/(auth)/login/page.tsx` → `src/screens/auth/LoginScreen.tsx`. Email/password form; link to `/register`; honors `?next=`.
- **Navigation:** add an account control to `src/components/navigation/Header.tsx` (desktop) and `BottomNav.tsx` (mobile). Logged-out → "Нэвтрэх" link. Logged-in → avatar/menu with: (Team only) "Студи" → `/studio`, "Гарах" (sign-out via a `signOut` server action like `src/lib/admin/session.ts`). The header already hides itself on `/manga/*` and `/admin/*` — keep that.

### 3.3 Home / series list — **Medium**
- Keep `HomePage` and `ListPage` largely as-is, but **the genre filter** (F10) is the headline addition. Add a `GenreFilter` chip/multi-select bar to `ListPage` (and reuse on `SearchPage`). Selecting genres filters the catalog server-side (see §5). Empty state: a friendly "no titles yet in these genres" — important because the platform launches near-empty (see §8).
- All catalog queries must now return **approved-only** content (F7).

### 3.4 Series detail — **Medium**
- Add **age-rating badge** next to the status/genre badges (`MangaDetailPage`). Mature titles get a visible label.
- The episode list already exists (`EpisodeList`). No structural change; just ensure it only renders for approved series, and the reader entry points respect the auth gate.

### 3.5 Vertical-scroll reader — **Low (preserve, don't rebuild)**
- The reader is already strong. **Do not redesign it.** Two small touches:
  - Now that reading is always authenticated, wire **cloud progress** (F11) by calling a `saveProgressRemote` alongside the existing localStorage `saveProgress` in `ReaderPages` (fire-and-forget, mirrors `recordChapterReadRemote`).
  - Confirm `priority={i < 2}` + `next/image` lazy loading remains; no change needed for smoothness.

### 3.6 Team "Studio" dashboard — **High**
- New route group `src/app/(studio)/studio/*` mirroring the admin structure, but **scoped to `owner_id = current user`** and gated to `role='team'`.
- Reuse `SeriesForm`, `ChapterForm`, `MultiImageUpload`, `ImageUpload`, `DeleteButton`, `CharCounter` **as-is** — they are already mode-aware (create/edit via `initial?`). The only additions to the forms: an **age-rating** select and (read-only) a **review-status** badge so the Team can see `pending/approved/rejected`.
- Studio dashboard shows "my works" cards with their review status + a "Шинэ цуврал" (new series) CTA. After creating a series → add chapter → **"Хянуулахаар илгээх" (Submit for review)** sets `status_review='pending'`.

---

## 4. Backend & database changes

> The stakeholder will finalize the schema. This is the **entity list + key fields + relationships** as a starting point, expressed as a new migration `supabase/migrations/0007_roles_ownership_moderation.sql`. After applying, regenerate types: `npm run db:types`.

### 4.1 Role enum — extend `user_role` (F1)
- Current: `enum ('user','admin')`. Target: `reader | team | admin`.
- Postgres can't drop enum values; **add** `'reader'` and `'team'` (`alter type user_role add value 'reader'`; `… add value 'team'`), keep `'user'` as a legacy alias, and migrate existing `user` rows → `reader`. New default becomes `'reader'`.
- Update `public.handle_new_user()` to read the requested role from `raw_user_meta_data ->> 'role'`, **whitelisting only `reader`/`team`** (never let signup metadata grant `admin`). Keep `protect_user_role` (non-admins can't change their own role) and `admin_set_role()` (the only sanctioned role-change path) intact.

### 4.2 Series ownership (F5)
- Add `manga.owner_id uuid references public.users(id)`. Nullable for legacy/admin-seeded rows; set to the creating Team for new Team series. Index `owner_id`.

### 4.3 Moderation state (F7) + age rating (F9)
- Add enum `manga_review_status as enum ('pending','approved','rejected')`; column `manga.status_review … default 'approved'` (existing seeded/admin content stays visible; Team-created content starts `pending` — set explicitly in the create action).
- Optional `manga.review_note text` (admin's rejection reason) and `manga.reviewed_at timestamptz`.
- Add enum `age_rating as enum ('all','teen','mature')`; column `manga.age_rating … default 'all'`.

### 4.4 RLS — the critical security work
Current catalog RLS is `read: using(true)` + `write: is_admin()`. Step 2 rewrites these:

- **manga / chapters read:** `using ( status_review = 'approved' OR public.is_admin() OR owner_id = auth.uid() )` — public sees approved; owners see their own pending; admins see all. (Note: app-layer queries should still scope to authenticated readers per F4; RLS is defense-in-depth, not the gate.)
- **manga / chapters write (insert/update/delete):** `is_admin() OR owner_id = auth.uid()` — a Team writes only its own works. (For chapters, derive ownership via the parent `manga.owner_id`.)
- Add a DB helper `public.owns_manga(p_manga_id uuid)` (SECURITY DEFINER, `stable`) to keep chapter policies readable.
- Keep storage buckets public-read; **widen storage write** from `is_admin()` to "admin OR the owner of the target manga" by encoding `{mangaId}/…` in the path and checking ownership — or, simpler for MVP, keep uploads flowing through **server actions using the existing per-request server client** so RLS evaluates the Team's own JWT (no service-role bypass needed for Team uploads).

### 4.5 Entities at a glance (post-Step-2)

| Entity | New/Changed | Key fields | Relationships |
| --- | --- | --- | --- |
| `users` | changed | `role` (`reader\|team\|admin`) | 1:1 `auth.users` |
| `manga` | changed | `+ owner_id`, `+ status_review`, `+ age_rating`, `+ review_note`, `+ reviewed_at` | `owner_id → users`; N:M `categories`; 1:N `chapters` |
| `chapters` | unchanged | `pages text[]` (ordered URLs) | `manga_id → manga` |
| `categories`, `manga_categories` | unchanged | genre tags + join | — |
| `reading_progress` | now used (F11) | `user_id, manga_id, chapter_id, page_index` | own-row RLS already exists |
| `chapter_reads`, `manga_status`, `chapter_reactions`, `comments` | unchanged | (out of MVP scope; leave intact) | — |

---

## 5. API design & data flow

`manga-two` uses **Server Actions + Server Components**, not REST routes (only auth callback is a route handler). Keep that pattern. "Endpoints" below are server actions / server queries with their caller/role.

### 5.1 Auth
| Action / route | Where | Purpose | Caller |
| --- | --- | --- | --- |
| `registerWithRole(formData)` | `src/lib/auth/actions.ts` (new) | `supabase.auth.signUp` with `data:{display_name, role}` | anon |
| `signInWithPassword(formData)` | same | email/password login | anon |
| `signOut()` | reuse pattern from `src/lib/admin/session.ts` | end session | any authed |
| `/auth/callback` | existing route | OAuth/email-confirm exchange | system |

### 5.2 Catalog reads (now approval- & auth-aware)
- Extend `src/data/queries.ts`: every public fetch (`getAllManga`, `getTrending`, `getNewReleases`, `getMangaBySlug`, `getMangaByCategory`, `searchManga`, …) filters `status_review = 'approved'`. Add `getMangaByGenres(categoryIds: string[])` (multi-select, AND/OR semantics — default OR) for F10. Add `getMyManga(ownerId)` and `getPendingManga()` for Studio/Admin.
- Mappers (`src/data/mappers.ts`) gain `ownerId`, `statusReview`, `ageRating` on the `Manga` domain type (`src/types/manga.ts`).

### 5.3 Team content (Studio) — reuse admin actions, re-scoped
- New `src/lib/studio/actions.ts` modeled on `src/lib/admin/actions.ts`, but each action begins with `requireTeam()` (new helper, mirrors `requireAdmin`) **and** verifies `owner_id === currentUser.id` on update/delete. `createSeries` sets `owner_id = user.id` and `status_review = 'pending'`. Image upload reuses `src/lib/admin/upload.ts` unchanged.
- `submitForReview(mangaId)` → sets `status_review='pending'` (idempotent; used after edits too).

### 5.4 Admin moderation
- Extend `src/lib/admin/actions.ts`: `approveSeries(id)`, `rejectSeries(id, note)`, `setAgeRating(id, rating)`. All behind `requireAdmin()`.

### 5.5 Auth helpers (extend `src/lib/supabase/auth.ts`)
- `CurrentUser.role` widened to `reader | team | admin`. Add `isTeam()`, `requireTeam()`, `requireReader()` (any authed reader). Keep `requireAdmin()`.

### 5.6 Data flow — Reader reads an episode
1. Reader requests `/manga/[slug]/[chapterId]`. **Proxy/layout gate** (§6) checks `getCurrentUser()`; if null → `redirect('/login?next=<path>')`.
2. Server component fetches chapter via `getChapter` (RLS: approved-only for readers). `ChapterReaderPage` renders.
3. `ReaderPages` lazy-loads images (`next/image`, `priority` first 2), IntersectionObserver saves progress → localStorage **and** `saveProgressRemote` (F11) → `reading_progress`; `recordChapterReadRemote` increments views.
4. `ChapterEndNav` (server-fetched prev/next) links to the next chapter.

### 5.7 Data flow — Team uploads an episode
1. `role='team'` user opens `/studio` (gate: `requireTeam`). Creates series via `SeriesForm` → `createSeries` (studio) → `owner_id=user.id`, `status_review='pending'`, cover/banner uploaded to `thumbnails`.
2. Adds chapter via `ChapterForm` + `MultiImageUpload` (drag-to-order) → `createChapter` (studio) → `uploadPages` writes ordered WebP to `chapters/{mangaId}/{chapterId}/pNNN-uuid.webp`; row inserted; `manga.chapter_count` bumped.
3. Team clicks **Submit for review** → `status_review='pending'`. Not visible to readers.
4. Admin opens review queue (`getPendingManga`) → `approveSeries` → `status_review='approved'`. Now visible in reader-facing catalog.

---

## 6. Implementation plan (phased build order)

Build auth → enforce → ownership → studio → moderation → polish. Each phase is independently shippable/testable.

- **Phase 0 — Schema & types (foundation).** Write `0007_*.sql` (roles, owner_id, review status, age rating, RLS rewrite, `handle_new_user` update, `owns_manga`). `db:reset` locally, `db:types`. Extend `auth.ts` (`requireTeam`, widened role) and domain types/mappers. *Nothing user-visible; unblocks everything.*
- **Phase 1 — Public auth (F2/F3).** `(auth)/login` + `(auth)/register` routes & screens, `registerWithRole`/`signInWithPassword`/`signOut` actions, account UI in `Header`/`BottomNav`. Role-based post-login redirect.
- **Phase 2 — Required-auth gate (F4).** Extend `src/lib/supabase/proxy.ts` (or add a reading-route layout) to redirect anonymous users from `/manga/*` to `/login?next=`. Verify the gate end-to-end.
- **Phase 3 — Ownership + moderation reads (F5/F7).** Apply approved-only filtering across `queries.ts`; surface owner's own pending content. Confirm seeded content still shows (it's `approved` by default).
- **Phase 4 — Team Studio (F6).** `(studio)/studio/*` routes reusing admin forms; `src/lib/studio/actions.ts` with `requireTeam` + ownership checks; submit-for-review.
- **Phase 5 — Admin moderation queue (F8/F9).** Review queue page, approve/reject actions, age-rating override; add a "Pending" nav item to `AdminSidebar`.
- **Phase 6 — Genre filter (F10) + cloud progress (F11) + polish.** `GenreFilter` on list/search; `getMangaByGenres`; wire `saveProgressRemote`; empty states; QA pass.

---

## 7. Detailed task checklist

### Auth & roles
- [ ] **[High]** Migration: extend `user_role` (`+reader`, `+team`), migrate `user`→`reader`, default `reader`.
- [ ] **[High]** Migration: update `handle_new_user()` to read+whitelist `role` from signup metadata.
- [ ] **[High]** `src/lib/auth/actions.ts`: `registerWithRole`, `signInWithPassword`, `signOut`.
- [ ] **[High]** `(auth)/register` page + `RegisterScreen` (email/pw/displayName + Reader/Team cards).
- [ ] **[High]** `(auth)/login` page + `LoginScreen` (honors `?next=`).
- [ ] **[High]** Extend `src/lib/supabase/auth.ts`: widen role type; add `isTeam`/`requireTeam`/`requireReader`.
- [ ] **[Medium]** Role-based post-login redirect (Team→`/studio`, Reader→`/`/`next`).
- [ ] **[Low]** Account-settings stub allowing future Reader↔Team change (schema-ready only).

### Frontend
- [ ] **[High]** Account control in `Header.tsx` (logged-out "Нэвтрэх"; logged-in menu + Studio link for teams + sign-out).
- [ ] **[High]** Account entry in `BottomNav.tsx` (mobile).
- [ ] **[Medium]** `GenreFilter` component in `src/components/list/`; wire into `ListPage` + `SearchPage`; barrel export.
- [ ] **[Medium]** Age-rating badge on `MangaDetailPage`.
- [ ] **[Medium]** Empty states for filtered catalog / empty platform.
- [ ] **[Low]** Wire `saveProgressRemote` into `ReaderPages` alongside localStorage save.

### Backend / data
- [ ] **[High]** Migration: `manga.owner_id` (+index), `manga_review_status` enum + `status_review`, `age_rating` enum + column, `review_note`, `reviewed_at`.
- [ ] **[High]** Migration: rewrite manga/chapters RLS (approved-OR-owner-OR-admin read; admin-OR-owner write) + `owns_manga()` helper.
- [ ] **[High]** `queries.ts`: approved-only filter on all public reads; `getMyManga`, `getPendingManga`, `getMangaByGenres`.
- [ ] **[High]** `mappers.ts` + `types/manga.ts`: add `ownerId`, `statusReview`, `ageRating`.
- [ ] **[High]** `src/lib/studio/actions.ts`: `createSeries`/`updateSeries`/`deleteSeries`/`createChapter`/`updateChapter` (requireTeam + ownership), `submitForReview`.
- [ ] **[High]** `src/lib/admin/actions.ts`: `approveSeries`, `rejectSeries`, `setAgeRating`.
- [ ] **[High]** `npm run db:types` after every migration; commit generated types.

### Routing / gating
- [ ] **[High]** Reading-auth gate in `src/lib/supabase/proxy.ts` (or `/manga` layout): redirect anon → `/login?next=`.
- [ ] **[High]** `(studio)/studio` layout gate: `requireTeam` (redirect non-teams).
- [ ] **[Medium]** Confirm Header/BottomNav auto-hide still correct on new routes.

### Storage / upload
- [ ] **[High]** Verify Team uploads work via per-request server client under new storage/RLS (no service-role).
- [ ] **[Medium]** Confirm tall-strip slicing + WebP path scheme unchanged for Team-owned series.

### Admin
- [ ] **[High]** `/admin/(protected)/review` queue page (lists `pending`, approve/reject with note).
- [ ] **[High]** "Pending review" item + count in `AdminSidebar`.
- [ ] **[Medium]** Age-rating override control on admin series detail/edit.

### Studio (Team dashboard)
- [ ] **[High]** `(studio)/studio` dashboard: "my works" cards w/ review-status badges + new-series CTA.
- [ ] **[High]** Studio series new/edit + chapter new/edit routes reusing `SeriesForm`/`ChapterForm`.
- [ ] **[Medium]** Add age-rating select + read-only review-status badge to the shared forms.
- [ ] **[Medium]** Studio sidebar/nav (clone `AdminSidebar` pattern).

### QA / verification
- [ ] **[High]** E2E: anon→gate→login→read (incognito).
- [ ] **[High]** E2E: register Team → create+upload → submit → Admin approve → Reader reads.
- [ ] **[High]** Cross-team isolation: Team B cannot edit Team A's series (UI + direct action call).
- [ ] **[Medium]** `npm run build` (= type check) + `npm run lint` clean.

---

## 8. Risks, dependencies & important considerations

- **Legal boundary (highest-order constraint).** The "original content only" model is what keeps the platform legal and monetizable later. The **approval gate (F7/F8) is the enforcement mechanism** — nothing reaches readers without Admin review. Add a checkbox on the Team submit step affirming the Team owns/has license to the work, and store that affirmation. Keep `review_note` for documented rejections.
- **Empty-platform cold start.** A reader-facing catalog filtered to approved content is **empty until real Mongolian creators onboard.** Mitigations: keep the existing seeded/demo titles `approved` for dev/demo; plan a small creator-onboarding push (out of code scope but a launch dependency); strong empty states so the product doesn't look broken on day one.
- **Image storage/CDN cost & performance.** Uploads already become WebP, downscale to 1600px, and slice tall strips — good. Supabase Storage public URLs are CDN-served. Watch: per-Team storage growth (consider a soft quota later), and ensure `next/image` continues lazy-loading. No new perf risk if the reader is left intact.
- **Moderation load.** A single Admin reviewing every series is a throughput bottleneck as creators grow. MVP is fine with manual review; design the queue so it could later support multiple moderators / per-series (not per-chapter) approval to limit clicks. Decide explicitly: does **each new chapter** of an approved series need re-approval? **Recommendation for MVP: approve at the series level; new chapters of an already-approved series publish immediately** (lower friction, acceptable risk once a Team is trusted). Revisit if abuse appears.
- **Role-change flexibility.** Modeling a Team as a `role='team'` user (not a separate `teams` table) keeps MVP simple but means "multi-member teams" is a future migration. The `owner_id` FK and `admin_set_role` already leave room; just don't hard-code assumptions that one user = one team forever.
- **RLS correctness is the security crux.** The read policy must not leak `pending` content to readers, and the write policy must block cross-team edits. **Test RLS directly in SQL (as different JWTs), not just via the UI** — the UI gate and RLS are independent layers and both must hold.
- **Enum migration caveat.** Adding enum values is straightforward; you cannot remove `'user'`. Treat it as a deprecated alias and migrate data, rather than attempting a drop.
- **Next.js 16 specifics.** Middleware = `proxy`; read the bundled docs before changing the gate. Auth-gating in `proxy.ts` runs on every matched request — keep it cheap (a single `getUser()` already happens for session refresh; reuse it).
- **Don't regress existing features.** Comments/reactions/loved/schedule exist and are out of scope — verify they still work after the RLS rewrite (they're own-row policies, unaffected, but confirm).

---

## 9. Expected outcomes after Step 2

**Reader can:** register (or log in) as a Reader; nothing is readable until logged in; browse home/list, filter by genre, open an approved series, read its episodes in a smooth vertical scroll, jump to the next episode, and have reading progress remembered across devices (cloud-synced).

**Team can:** register as a Team and land in a Studio dashboard; create a series (title, cover, banner, genres, age rating) they own; add episodes by uploading and drag-reordering page images (auto-converted to WebP, tall strips sliced); submit a work for review; see each work's review status (pending/approved/rejected); edit only their own works.

**Admin (me) can:** see a queue of pending series; approve or reject (with a note) before anything is public; set/override age ratings; continue to manage all content as before. The approval gate keeps the platform within its original-content-only legal model.

**Net state:** the Step 2 thesis is proven — *a logged-in reader can find a work and read it smoothly, and a Team can take original content from upload to (post-approval) publication end-to-end* — all built on the existing `manga-two` architecture with no rebuild.

---

## Appendix — key existing files to extend (not recreate)

| Concern | File(s) |
| --- | --- |
| Auth helpers / role checks | `src/lib/supabase/auth.ts` |
| Server/browser/admin clients | `src/lib/supabase/{server,client,admin}.ts` |
| Session refresh / gate point | `src/proxy.ts`, `src/lib/supabase/proxy.ts` |
| Admin actions (template for studio) | `src/lib/admin/actions.ts` |
| Image upload pipeline (reuse as-is) | `src/lib/admin/upload.ts` |
| Shared content forms (reuse as-is) | `src/components/admin/{SeriesForm,ChapterForm,MultiImageUpload,ImageUpload,DeleteButton,CharCounter}.tsx` |
| Reader (preserve) | `src/components/reader/*`, `src/screens/ChapterReaderPage.tsx` |
| Catalog queries / mappers / types | `src/data/queries.ts`, `src/data/mappers.ts`, `src/types/manga.ts` |
| Public screens | `src/screens/{HomePage,ListPage,SearchPage,MangaDetailPage}.tsx` |
| Navigation (add account UI) | `src/components/navigation/{Header,BottomNav}.tsx` |
| Migrations dir (add `0007_…`) | `supabase/migrations/` |
| MN copy glossary | `docs/i18n-mn-glossary.md` |
