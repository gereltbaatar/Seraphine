# Admin series/chapter CRUD (design)

Date: 2026-06-11

## Goal

Extend `/admin/series` so an admin can: view a series' chapters, edit and delete
the series, and edit/delete each chapter. Deletes also clean up Storage.

## Decisions

- **Chapter list** lives on a new series detail page `/admin/series/[id]`.
- **Series edit**: everything, including images (unchanged images stay).
- **Chapter edit**: title + pages (add/remove/reorder; existing pages preview).
- **Delete**: removes Storage images too (no orphans).
- Routes use uuid (admin-only, no pretty URL needed).
- Forms are shared between create and edit via `SeriesForm` / `ChapterForm`.

## 1. Routes

```
src/app/admin/(protected)/series/
  page.tsx                              # card grid (exists)
  new/page.tsx                          # create series (exists)
  [id]/
    page.tsx                            # NEW: detail = info + chapter list
    edit/page.tsx                       # NEW: edit series
    chapters/
      new/page.tsx                      # create chapter (exists)
      [chapterId]/edit/page.tsx         # NEW: edit chapter
```

SeriesCard link changes from `chapters/new` to `/admin/series/[id]` (detail).

## 2. Server Actions (src/lib/admin/actions.ts)

- `deleteSeries(id)` — delete `thumbnails/{id}/` + `chapters/{id}/` in Storage,
  then delete the manga row (cascades chapters/reactions/comments). Redirect to
  `/admin/series`.
- `updateSeries(formData)` — validate; if new images provided, upload + replace,
  else keep old urls. Update manga row + reset manga_categories.
- `deleteChapter(mangaId, chapterId)` — delete `chapters/{mangaId}/{chapterId}/`
  in Storage, delete chapter row, recount manga.chapter_count.
- `updateChapter(formData)` — validate title + pages. Pages mix kept old urls
  and newly uploaded files; final `pages[]` is rebuilt in order. Removed pages
  are deleted from Storage.

Helper in upload.ts: `deleteFolder(bucket, prefix)` — list + remove all files.

All return `{ ok: true } | { ok: false, error }`. Storage failures during delete
are logged but don't block the DB delete (DB cleanliness > orphan files).

## 3. UI

New shadcn: `alert-dialog` (confirm before delete).

Shared forms (src/components/admin/):
- `SeriesForm` — `mode: "create" | "edit"`, optional `initial`. Edit prefills
  fields and previews existing images.
- `ChapterForm` — same idea for chapters.

Detail page components:
- `SeriesDetailHeader` — cover, title, stats, Edit/Delete buttons.
- `ChapterRow` — number, title, thumb + Edit/Delete.
- `DeleteButton` — opens alert-dialog, calls the action.

Component changes:
- `ImageUpload` gains `initialUrl?` (show existing image, replaceable).
- `MultiImageUpload` gains `initialUrls?` (mix existing urls + new files; submit
  distinguishes which to keep vs upload). This is the trickiest piece.
- `CreateSeriesScreen` / `CreateChapterScreen` switch to the shared forms.

## 4. Errors / testing

- Delete: alert-dialog confirm -> action -> toast (Sonner) on success/failure.
- New image upload failure on update leaves the old data intact.
- RLS is the second guard (admin-only actions).
- No test runner (per CLAUDE.md). Verify via browser: view detail, edit series,
  edit chapter, delete series + chapter. Keep build/typecheck/lint clean.

## File list

- Routes: `series/[id]/page.tsx`, `series/[id]/edit/page.tsx`,
  `series/[id]/chapters/[chapterId]/edit/page.tsx`
- Actions: deleteSeries, updateSeries, deleteChapter, updateChapter
- upload.ts: deleteFolder
- Components: SeriesForm, ChapterForm, SeriesDetailHeader, ChapterRow,
  DeleteButton; ImageUpload (+initialUrl), MultiImageUpload (+initialUrls),
  SeriesCard (link)
- shadcn: alert-dialog
