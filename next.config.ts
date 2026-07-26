import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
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
      // Admin uploads (series cover+banner, chapter pages up to 15MB each) go
      // through Server Actions as FormData. The default 1MB body limit rejects
      // them, so raise it enough to fit a multi-page chapter upload (a whole
      // chapter of high-res pages is sent in one request).
      bodySizeLimit: "150mb",
    },
  },
};

export default nextConfig;
