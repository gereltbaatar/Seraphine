import { cookies } from "next/headers";

import { createServerClient } from "@supabase/ssr";

import type { Database } from "./types";

// Server-side Supabase client for Server Components, Server Actions, and Route
// Handlers. In Next.js 16 `cookies()` is async, so this helper is async too.
//
// Server Components can read cookies but cannot write them; the `setAll` here
// is wrapped in try/catch so it no-ops in that context. Token refresh actually
// happens in middleware.ts (see `updateSession`), which CAN write cookies.
export const createClient = async () => {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component — cookies are read-only here.
            // Middleware refreshes the session instead, so this is safe to skip.
          }
        },
      },
    },
  );
};
