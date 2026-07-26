import type { SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";

import type { Database } from "@/lib/supabase/types";

const ACCEPTED = ["image/jpeg", "image/jpg", "image/png"];

// Images are kept at their original dimensions — no downscaling — so chapter
// pages stay crisp. Compression comes purely from the WebP encode below.
const WEBP_QUALITY = 90;

// WebP can't encode an image taller than 16383px. Long webtoon strips routinely
// exceed this, so anything taller is sliced into vertical segments of at most
// this height. We slice a bit under the hard limit for headroom. Each segment
// becomes its own page, in top-to-bottom order.
const WEBP_MAX_HEIGHT = 16000;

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

// Compress an image to one or more WebP buffers at full resolution (no resize),
// so fine line-art and screentones stay sharp.
//
// Tall webtoon strips that exceed WebP's 16383px height limit are sliced into
// top-to-bottom segments, each its own WebP — so a single long upload becomes
// several ordered pages instead of failing. Short images return one buffer.
const toWebp = async (file: File): Promise<Buffer[]> => {
  const input = Buffer.from(await file.arrayBuffer());

  // Normalise once: honour EXIF rotation before stripping it. Re-read the
  // dimensions so slicing math matches the actual pixels.
  const normalised = await sharp(input).rotate().toBuffer();
  const { height = 0 } = await sharp(normalised).metadata();

  const encode = (img: sharp.Sharp) =>
    img.webp({ quality: WEBP_QUALITY }).toBuffer();

  // Fits in one WebP — the common case.
  if (height <= WEBP_MAX_HEIGHT) {
    return [await encode(sharp(normalised))];
  }

  // Too tall: slice into vertical segments. extract() needs a fresh sharp
  // instance per crop, so re-wrap `normalised` each time.
  const segments: Buffer[] = [];
  for (let top = 0; top < height; top += WEBP_MAX_HEIGHT) {
    const segHeight = Math.min(WEBP_MAX_HEIGHT, height - top);
    const { width = 0 } = await sharp(normalised).metadata();
    const slice = sharp(normalised).extract({
      left: 0,
      top,
      width,
      height: segHeight,
    });
    segments.push(await encode(slice));
  }
  return segments;
};

// Upload one image to a bucket and return its public URL(s). The original
// JPG/PNG is compressed to WebP server-side first (smaller files, less Storage
// cost) but kept at full resolution, so stored objects are always `.webp`.
// Runs through the caller's (admin) session, so Storage RLS applies.
//
// Returns an array because a tall webtoon strip may be sliced into several
// WebP pages. Single-file uploads (thumbnails) get a one-element array; when a
// slice happens the extra parts are suffixed `-2`, `-3`, … on the given path.
export const uploadImage = async (
  supabase: SupabaseClient<Database>,
  bucket: "thumbnails" | "chapters",
  path: string,
  file: File,
  maxKb: number,
): Promise<string[]> => {
  validate(file, maxKb);

  const parts = await toWebp(file);

  const urls: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const suffix = i === 0 ? "" : `-${i + 1}`;
    const fullPath = `${path}${suffix}.webp`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(fullPath, parts[i], { contentType: "image/webp", upsert: true });
    if (error) throw new Error(`Upload failed: ${error.message}`);

    const { data } = supabase.storage.from(bucket).getPublicUrl(fullPath);
    urls.push(data.publicUrl);
  }
  return urls;
};

// Upload a single thumbnail (series cover/banner) and return its one URL.
// Thumbnails are small display art, never tall enough to slice, so uploadImage
// always yields exactly one part here.
export const uploadThumbnail = async (
  supabase: SupabaseClient<Database>,
  path: string,
  file: File,
  maxKb: number,
): Promise<string> => {
  const [url] = await uploadImage(supabase, "thumbnails", path, file, maxKb);
  return url;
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
  // One file can yield several pages when a tall strip is sliced, so the page
  // number tracks the running url count — not the file index — to keep the
  // zero-padded filenames sequential and clash-free.
  for (const file of files) {
    const n = String(startIndex + urls.length + 1).padStart(3, "0");
    const partUrls = await uploadImage(
      supabase,
      "chapters",
      `${mangaId}/${chapterId}/p${n}-${crypto.randomUUID().slice(0, 8)}`,
      file,
      15360, // 15MB per page
    );
    urls.push(...partUrls);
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
