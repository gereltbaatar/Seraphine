import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    // Serve images straight from their origin instead of routing them through
    // Next's image optimizer.
    //
    // Everything the app displays is already optimized at upload time:
    // `src/lib/admin/upload.ts` re-encodes every admin upload to WebP at
    // quality 90 and slices over-tall webtoon strips, so the optimizer would
    // only re-compress an already-compressed file. On Vercel that re-work is
    // also metered — a single chapter can be dozens of sliced pages, which
    // exhausted the Image Optimization quota and made the reader return
    // 402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED for every page. Supabase
    // Storage fronts these files with its own CDN, so going direct is both
    // free and one hop shorter.
    //
    // Trade-off: no automatic per-breakpoint resizing, so `sizes`/`width` hints
    // no longer shrink what's downloaded. Keep uploads reasonably sized.
    unoptimized: true,
    remotePatterns: [
      // Mock catalog images come from picsum.photos placeholders (see
      // src/data/manga.ts).
      new URL("https://picsum.photos/**"),
      // Real admin-uploaded art lives in Supabase Storage. Match any Supabase
      // project's public storage objects so this works across environments.
      new URL("https://*.supabase.co/storage/v1/object/public/**"),
    ],
  },
  experimental: {
    serverActions: {
      // Series cover+banner still post through a Server Action, so the default
      // 1MB body limit isn't enough. Chapter pages no longer count here — they
      // go straight to Storage from the browser, because a serverless request
      // body is capped at 4.5MB by the platform and this setting can't lift it.
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
