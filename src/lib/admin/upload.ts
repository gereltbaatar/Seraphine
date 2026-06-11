import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/types";

const ACCEPTED = ["image/jpeg", "image/jpg", "image/png"];

const extFor = (file: File) =>
  file.type === "image/png" ? "png" : "jpg";

// Server-side re-validation. The client checks too, but never trust that — a
// crafted request could skip it. Throws on bad format / oversize.
const validate = (file: File, maxKb: number) => {
  if (!ACCEPTED.includes(file.type)) {
    throw new Error("Only JPG, JPEG, and PNG images are allowed.");
  }
  if (file.size > maxKb * 1024) {
    const limit = maxKb >= 1024 ? `${maxKb / 1024}MB` : `${maxKb}KB`;
    throw new Error(`Зураг ${limit}-аас бага байх ёстой.`);
  }
};

// Upload one image to a bucket and return its public URL. Runs through the
// caller's (admin) session, so Storage RLS applies.
export const uploadImage = async (
  supabase: SupabaseClient<Database>,
  bucket: "thumbnails" | "chapters",
  path: string,
  file: File,
  maxKb: number,
): Promise<string> => {
  validate(file, maxKb);

  const fullPath = `${path}.${extFor(file)}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(fullPath, file, { contentType: file.type, upsert: true });
  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data } = supabase.storage.from(bucket).getPublicUrl(fullPath);
  return data.publicUrl;
};

// Upload many chapter pages in order; returns their public URLs in the same
// order. Page filenames are zero-padded so storage listing stays ordered too.
// `startIndex` lets callers append to an existing chapter without clobbering
// page numbers when editing.
export const uploadPages = async (
  supabase: SupabaseClient<Database>,
  mangaId: string,
  chapterId: string,
  files: File[],
  startIndex = 0,
): Promise<string[]> => {
  const urls: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const n = String(startIndex + i + 1).padStart(3, "0");
    const url = await uploadImage(
      supabase,
      "chapters",
      `${mangaId}/${chapterId}/p${n}-${crypto.randomUUID().slice(0, 8)}`,
      files[i],
      5120,
    );
    urls.push(url);
  }
  return urls;
};

// Recursively delete every object under `prefix` in a bucket. Storage has no
// real folders, so we list entries and recurse into anything without a file
// extension (sub-prefixes). Best-effort: used during delete cleanup, callers
// log failures rather than aborting the DB delete.
export const deleteFolder = async (
  supabase: SupabaseClient<Database>,
  bucket: "thumbnails" | "chapters",
  prefix: string,
): Promise<void> => {
  const { data: entries } = await supabase.storage.from(bucket).list(prefix, {
    limit: 1000,
  });
  if (!entries || entries.length === 0) return;

  const files: string[] = [];
  for (const entry of entries) {
    const path = `${prefix}/${entry.name}`;
    // Entries with an id are objects; folders (sub-prefixes) come back id-less.
    if (entry.id) {
      files.push(path);
    } else {
      await deleteFolder(supabase, bucket, path);
    }
  }
  if (files.length > 0) {
    await supabase.storage.from(bucket).remove(files);
  }
};
