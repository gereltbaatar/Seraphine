"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_OVERLAY_COLOR,
  DEFAULT_OVERLAY_OPACITY,
} from "@/types/manga";

import type { ActionResult, SimpleResult } from "./actions";
import {
  CATEGORY_IMAGE_PREFIX,
  CATEGORY_MAX_IMAGE_KB,
  CATEGORY_NAME_MAX,
  HEX_COLOR,
  slugFromName,
} from "./category-shared";
import { deleteFolder, uploadThumbnail } from "./upload";

// Category admin. Create and edit share one action (`saveCategory`) because the
// two differ only in whether an id already exists: create generates one and
// requires art, edit reuses the row and keeps the existing art unless the admin
// picks a new file. Everything else — validation, slug handling, upload, the
// revalidate set — is identical, so keeping it in one place means the two paths
// can't drift apart.

// Refresh every surface that renders categories: the home grid, the browse
// page, and the admin screens.
function revalidateCategories(id?: string) {
  revalidatePath("/");
  revalidatePath("/list");
  revalidatePath("/admin/categories");
  if (id) revalidatePath(`/admin/categories/${id}`);
}

/**
 * Create or update a category, depending on whether `id` is present in the form.
 *
 * Fields: id?, name, overlayColor, overlayOpacity, sortOrder, image?
 */
export async function saveCategory(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const existingId = String(formData.get("id") ?? "").trim();
    const isEdit = existingId !== "";

    const name = String(formData.get("name") ?? "").trim();
    const overlayColor = String(
      formData.get("overlayColor") ?? DEFAULT_OVERLAY_COLOR,
    ).trim();
    const overlayOpacity = Number(
      formData.get("overlayOpacity") ?? DEFAULT_OVERLAY_OPACITY,
    );
    const sortOrderRaw = Number(formData.get("sortOrder") ?? 0);
    const image = formData.get("image") as File | null;
    const hasNewImage = image instanceof File && image.size > 0;

    if (!name || name.length > CATEGORY_NAME_MAX) {
      return {
        ok: false,
        error: `Нэр оруулах шаардлагатай (хамгийн ихдээ ${CATEGORY_NAME_MAX} тэмдэгт).`,
      };
    }
    if (!HEX_COLOR.test(overlayColor)) {
      return { ok: false, error: "Өнгө буруу форматтай байна." };
    }
    if (!Number.isFinite(overlayOpacity) || overlayOpacity < 0 || overlayOpacity > 1) {
      return { ok: false, error: "Тунгалаг байдал 0–1 хооронд байх ёстой." };
    }
    // A new category has nothing to fall back on, so art is required up front.
    if (!isEdit && !hasNewImage) {
      return { ok: false, error: "Ангиллын зураг шаардлагатай." };
    }

    const sortOrder = Number.isInteger(sortOrderRaw) ? sortOrderRaw : 0;
    const id = isEdit ? existingId : crypto.randomUUID();

    // Slug: derived from the name, falling back to the uuid prefix for
    // non-latin names, then disambiguated against other rows. `slug` is unique,
    // so a clash would otherwise fail the write.
    const slug = await uniqueSlug(supabase, name, id);

    // Upload art before touching the DB, so a failed upload leaves no row
    // pointing at a missing image. On edit, skip when no new file was picked.
    const imageUrl = hasNewImage
      ? await uploadThumbnail(
          supabase,
          `${CATEGORY_IMAGE_PREFIX}/${id}`,
          image,
          CATEGORY_MAX_IMAGE_KB,
        )
      : undefined;

    const fields = {
      name,
      slug,
      overlay_color: overlayColor,
      overlay_opacity: overlayOpacity,
      sort_order: sortOrder,
      ...(imageUrl ? { image: imageUrl } : {}),
    };

    const { error } = isEdit
      ? await supabase.from("categories").update(fields).eq("id", id)
      : await supabase.from("categories").insert({ id, ...fields });
    if (error) return { ok: false, error: error.message };

    revalidateCategories(id);
    return { ok: true, id };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Тодорхойгүй алдаа",
    };
  }
}

// Build a unique slug for `name`, ignoring the row being edited so re-saving a
// category without renaming it doesn't keep appending suffixes.
//
// Declared as a function (not an exported const) because this is a "use server"
// module: only async function exports are allowed, and helpers must stay local.
async function uniqueSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  name: string,
  id: string,
): Promise<string> {
  const base = slugFromName(name) || id.slice(0, 8);
  const { data } = await supabase
    .from("categories")
    .select("id, slug")
    .like("slug", `${base}%`);

  const taken = new Set(
    (data ?? []).filter((c) => c.id !== id).map((c) => c.slug),
  );
  if (!taken.has(base)) return base;

  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/**
 * Delete a category. `manga_categories` rows cascade, so the series themselves
 * survive — they just lose this tag.
 */
export async function deleteCategory(id: string): Promise<SimpleResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    // Storage cleanup is best-effort; a leftover object is harmless, a blocked
    // delete is not.
    await deleteFolder(supabase, "thumbnails", `${CATEGORY_IMAGE_PREFIX}/${id}`).catch(
      () => {},
    );
    // The art is stored as `categories/<id>.webp`, a single object rather than
    // a folder, so remove it directly too.
    await supabase.storage
      .from("thumbnails")
      .remove([`${CATEGORY_IMAGE_PREFIX}/${id}.webp`])
      .catch(() => {});

    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    revalidateCategories();
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Тодорхойгүй алдаа",
    };
  }
}
