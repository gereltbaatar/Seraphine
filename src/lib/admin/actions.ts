"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import type { MangaStatusEnum } from "@/lib/supabase/types";

import { deleteFolder, uploadImage, uploadPages } from "./upload";

export type ActionResult = { ok: true; id: string } | { ok: false; error: string };
export type SimpleResult = { ok: true } | { ok: false; error: string };

// Build a URL-safe slug from a title, e.g. "Shadow Blade" -> "shadow-blade".
// Non-latin titles (e.g. Mongolian Cyrillic) strip to empty; the caller then
// falls back to the uuid prefix so the slug is never blank.
const slugFromTitle = (title: string): string =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);

// --- Create Series ----------------------------------------------------------
export async function createSeries(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const title = String(formData.get("title") ?? "").trim();
    const summary = String(formData.get("summary") ?? "").trim();
    const status = String(formData.get("status") ?? "ongoing") as MangaStatusEnum;
    const category = String(formData.get("category") ?? "");
    const category2 = String(formData.get("category2") ?? "");
    const square = formData.get("square") as File | null;
    const vertical = formData.get("vertical") as File | null;

    if (!title || title.length > 50) {
      return { ok: false, error: "Нэр оруулах шаардлагатай (хамгийн ихдээ 50 тэмдэгт)." };
    }
    if (summary.length > 500) {
      return { ok: false, error: "Товч агуулга 500 тэмдэгтээс хэтрэхгүй байх ёстой." };
    }
    if (!category) {
      return { ok: false, error: "Ангилал сонгоно уу." };
    }
    if (!square || !vertical || square.size === 0 || vertical.size === 0) {
      return { ok: false, error: "Хоёр зураг хоёулаа шаардлагатай." };
    }

    // Generate the uuid up front so we can name the storage paths after it.
    const id = crypto.randomUUID();

    // Slug from the title; fall back to the uuid prefix for non-latin titles,
    // then disambiguate against existing slugs.
    let slug = slugFromTitle(title) || id.slice(0, 8);
    const { data: existing } = await supabase
      .from("manga")
      .select("slug")
      .like("slug", `${slug}%`);
    if (existing && existing.length > 0) slug = `${slug}-${existing.length + 1}`;

    // Upload art first; if either fails we never touch the DB.
    const coverImage = await uploadImage(
      supabase,
      "thumbnails",
      `${id}/cover`,
      square,
      5120,
    );
    const bannerImage = await uploadImage(
      supabase,
      "thumbnails",
      `${id}/banner`,
      vertical,
      5120,
    );

    const { error: insertError } = await supabase.from("manga").insert({
      id,
      slug,
      title,
      description: summary,
      status,
      cover_image: coverImage,
      banner_image: bannerImage,
    });
    if (insertError) return { ok: false, error: insertError.message };

    const categoryRows = [category, category2]
      .filter(Boolean)
      .filter((c, i, arr) => arr.indexOf(c) === i)
      .map((category_id) => ({ manga_id: id, category_id }));
    if (categoryRows.length) {
      await supabase.from("manga_categories").insert(categoryRows);
    }

    return { ok: true, id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Тодорхойгүй алдаа" };
  }
}

// --- Create Chapter ---------------------------------------------------------
export async function createChapter(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const mangaId = String(formData.get("mangaId") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const numberInput = Number(formData.get("number"));
    const pages = formData.getAll("pages").filter(
      (p): p is File => p instanceof File && p.size > 0,
    );

    if (!mangaId) return { ok: false, error: "Цуврал олдсонгүй." };
    if (pages.length === 0) {
      return { ok: false, error: "Дор хаяж нэг хуудасны зураг нэмнэ үү." };
    }

    // Use the submitted number; fall back to current max + 1 if missing/invalid.
    let number = numberInput;
    if (!Number.isInteger(number) || number < 1) {
      const { data: last } = await supabase
        .from("chapters")
        .select("number")
        .eq("manga_id", mangaId)
        .order("number", { ascending: false })
        .limit(1)
        .maybeSingle();
      number = (last?.number ?? 0) + 1;
    }

    // Reject a duplicate chapter number for this series.
    const { data: clash } = await supabase
      .from("chapters")
      .select("id")
      .eq("manga_id", mangaId)
      .eq("number", number)
      .maybeSingle();
    if (clash) {
      return { ok: false, error: `${number}-р бүлэг аль хэдийн байна.` };
    }

    const chapterId = crypto.randomUUID();

    const pageUrls = await uploadPages(supabase, mangaId, chapterId, pages);

    const { error: insertError } = await supabase.from("chapters").insert({
      id: chapterId,
      manga_id: mangaId,
      number,
      title,
      pages: pageUrls,
    });
    if (insertError) return { ok: false, error: insertError.message };

    // Keep the denormalized count + freshness in sync.
    const { count } = await supabase
      .from("chapters")
      .select("id", { count: "exact", head: true })
      .eq("manga_id", mangaId);
    await supabase
      .from("manga")
      .update({ chapter_count: count ?? number, updated_at: new Date().toISOString() })
      .eq("id", mangaId);

    return { ok: true, id: chapterId };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Тодорхойгүй алдаа" };
  }
}

// --- Delete Series ----------------------------------------------------------
export async function deleteSeries(id: string): Promise<SimpleResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    // Clean up Storage first (best-effort), then the DB row. The manga delete
    // cascades to chapters/reactions/comments via FK.
    await deleteFolder(supabase, "thumbnails", id).catch(() => {});
    await deleteFolder(supabase, "chapters", id).catch(() => {});

    const { error } = await supabase.from("manga").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    revalidatePath("/admin/series");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Тодорхойгүй алдаа" };
  }
}

// --- Delete Chapter ---------------------------------------------------------
export async function deleteChapter(
  mangaId: string,
  chapterId: string,
): Promise<SimpleResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    await deleteFolder(supabase, "chapters", `${mangaId}/${chapterId}`).catch(
      () => {},
    );

    const { error } = await supabase
      .from("chapters")
      .delete()
      .eq("id", chapterId);
    if (error) return { ok: false, error: error.message };

    // Recount and refresh the series.
    const { count } = await supabase
      .from("chapters")
      .select("id", { count: "exact", head: true })
      .eq("manga_id", mangaId);
    await supabase
      .from("manga")
      .update({ chapter_count: count ?? 0, updated_at: new Date().toISOString() })
      .eq("id", mangaId);

    revalidatePath(`/admin/series/${mangaId}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Тодорхойгүй алдаа" };
  }
}

// --- Update Series ----------------------------------------------------------
export async function updateSeries(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const id = String(formData.get("id") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const summary = String(formData.get("summary") ?? "").trim();
    const status = String(formData.get("status") ?? "ongoing") as MangaStatusEnum;
    const category = String(formData.get("category") ?? "");
    const category2 = String(formData.get("category2") ?? "");
    const square = formData.get("square") as File | null;
    const vertical = formData.get("vertical") as File | null;

    if (!id) return { ok: false, error: "Цуврал олдсонгүй." };
    if (!title || title.length > 50) {
      return { ok: false, error: "Нэр оруулах шаардлагатай (хамгийн ихдээ 50 тэмдэгт)." };
    }
    if (summary.length > 500) {
      return { ok: false, error: "Товч агуулга 500 тэмдэгтээс хэтрэхгүй байх ёстой." };
    }
    if (!category) return { ok: false, error: "Ангилал сонгоно уу." };

    // Only replace images the admin actually re-selected.
    const coverImage =
      square && square.size > 0
        ? await uploadImage(supabase, "thumbnails", `${id}/cover`, square, 5120)
        : undefined;
    const bannerImage =
      vertical && vertical.size > 0
        ? await uploadImage(supabase, "thumbnails", `${id}/banner`, vertical, 5120)
        : undefined;

    const { error } = await supabase
      .from("manga")
      .update({
        title,
        description: summary,
        status,
        updated_at: new Date().toISOString(),
        ...(coverImage ? { cover_image: coverImage } : {}),
        ...(bannerImage ? { banner_image: bannerImage } : {}),
      })
      .eq("id", id);
    if (error) return { ok: false, error: error.message };

    // Reset categories to the current selection.
    await supabase.from("manga_categories").delete().eq("manga_id", id);
    const categoryRows = [category, category2]
      .filter(Boolean)
      .filter((c, i, arr) => arr.indexOf(c) === i)
      .map((category_id) => ({ manga_id: id, category_id }));
    if (categoryRows.length) {
      await supabase.from("manga_categories").insert(categoryRows);
    }

    revalidatePath(`/admin/series/${id}`);
    return { ok: true, id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Тодорхойгүй алдаа" };
  }
}

// --- Update Chapter ---------------------------------------------------------
// The form sends two things: `keepUrls` (existing page urls to retain, in order)
// and `pages` (newly uploaded files, appended after the kept ones). The final
// page order is keepUrls followed by the new uploads — the client arranges this.
export async function updateChapter(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const mangaId = String(formData.get("mangaId") ?? "");
    const chapterId = String(formData.get("chapterId") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const number = Number(formData.get("number"));
    const keepUrls = formData.getAll("keepUrls").map(String).filter(Boolean);
    const newFiles = formData
      .getAll("pages")
      .filter((p): p is File => p instanceof File && p.size > 0);

    if (!mangaId || !chapterId) return { ok: false, error: "Бүлэг олдсонгүй." };
    if (!Number.isInteger(number) || number < 1) {
      return { ok: false, error: "Бүлгийн дугаар буруу байна." };
    }
    if (keepUrls.length === 0 && newFiles.length === 0) {
      return { ok: false, error: "Дор хаяж нэг хуудасны зураг нэмнэ үү." };
    }

    // Reject a duplicate number on a *different* chapter of this series.
    const { data: clash } = await supabase
      .from("chapters")
      .select("id")
      .eq("manga_id", mangaId)
      .eq("number", number)
      .neq("id", chapterId)
      .maybeSingle();
    if (clash) {
      return { ok: false, error: `${number}-р бүлэг аль хэдийн байна.` };
    }

    // Upload the new files; keep them numbered after the retained pages.
    const newUrls = await uploadPages(
      supabase,
      mangaId,
      chapterId,
      newFiles,
      keepUrls.length,
    );
    const pages = [...keepUrls, ...newUrls];

    const { error } = await supabase
      .from("chapters")
      .update({ title, number, pages })
      .eq("id", chapterId);
    if (error) return { ok: false, error: error.message };

    revalidatePath(`/admin/series/${mangaId}`);
    return { ok: true, id: chapterId };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Тодорхойгүй алдаа" };
  }
}
