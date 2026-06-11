import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

// Next.js 16 renamed `middleware` → `proxy`. Runs on every matched request and
// keeps the Supabase auth session fresh (see updateSession). Defaults to the
// Node.js runtime in Next 16, which Supabase needs.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Run on all paths except static assets and image files, so cookies refresh
  // on real navigations but not on every CSS/JS/image fetch.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
