"use client";

import { createClient } from "@/lib/supabase/client";

// Browser-side chapter page upload.
//
// Pages go straight from the browser to Supabase Storage instead of through a
// Server Action. A chapter is routinely 20MB+ across a dozen pages, and Vercel
// caps a serverless request body at 4.5MB — `serverActions.bodySizeLimit` can't
// lift that, so the whole submit came back 413. Going direct also skips a hop
// and lets the form report real progress.
//
// Encoding moves to the browser with it: canvas re-encodes each page to WebP,
// mirroring what sharp did server-side (quality 0.9, no downscale, tall strips
// sliced). Storage RLS still gates the write to admins, so the trust boundary
// is unchanged.

const WEBP_QUALITY = 0.9;

// WebP can't encode past 16383px tall, and canvas itself gets unreliable well
// before that on mobile Safari. Slice a bit under the hard limit for headroom.
const MAX_SLICE_HEIGHT = 16000;

export type UploadProgress = { done: number; total: number };

const loadBitmap = async (file: File): Promise<ImageBitmap> => {
  // createImageBitmap applies EXIF orientation, matching sharp's .rotate().
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return await createImageBitmap(file);
  }
};

const canvasToWebp = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Зураг хөрвүүлэхэд алдаа гарлаа.")),
      "image/webp",
      WEBP_QUALITY,
    );
  });

// Re-encode one file to WebP, slicing anything too tall into ordered segments.
const toWebpBlobs = async (file: File): Promise<Blob[]> => {
  const bitmap = await loadBitmap(file);
  const { width, height } = bitmap;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas дэмжигдэхгүй байна.");

  const blobs: Blob[] = [];
  for (let top = 0; top < height; top += MAX_SLICE_HEIGHT) {
    const sliceHeight = Math.min(MAX_SLICE_HEIGHT, height - top);
    canvas.width = width;
    canvas.height = sliceHeight;
    ctx.clearRect(0, 0, width, sliceHeight);
    ctx.drawImage(bitmap, 0, top, width, sliceHeight, 0, 0, width, sliceHeight);
    blobs.push(await canvasToWebp(canvas));
  }

  bitmap.close();
  return blobs;
};

// Upload chapter pages in order. Returns one url group per input file, since a
// tall strip is sliced into several pages and the caller has to keep those
// together when it rebuilds the page order.
// `startIndex` keeps filenames sequential when appending to an existing chapter.
export const uploadChapterPages = async (
  mangaId: string,
  chapterId: string,
  files: File[],
  startIndex = 0,
  onProgress?: (p: UploadProgress) => void,
): Promise<string[][]> => {
  const supabase = createClient();
  const groups: string[][] = [];
  let uploadedCount = 0;

  for (let i = 0; i < files.length; i++) {
    const blobs = await toWebpBlobs(files[i]);
    const group: string[] = [];

    // One file can become several pages, so the page number tracks the running
    // url count rather than the file index.
    for (const blob of blobs) {
      const n = String(startIndex + uploadedCount + 1).padStart(3, "0");
      const path = `${mangaId}/${chapterId}/p${n}-${crypto
        .randomUUID()
        .slice(0, 8)}.webp`;

      const { error } = await supabase.storage
        .from("chapters")
        .upload(path, blob, { contentType: "image/webp", upsert: true });
      if (error) throw new Error(`Хуудас ${i + 1}: ${error.message}`);

      const { data } = supabase.storage.from("chapters").getPublicUrl(path);
      group.push(data.publicUrl);
      uploadedCount++;
    }

    groups.push(group);
    onProgress?.({ done: i + 1, total: files.length });
  }

  return groups;
};
