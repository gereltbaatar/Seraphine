import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import type { Database } from "./types";

// Refreshes the Supabase auth session on every matched request and writes the
// rotated tokens back as cookies. This is the ONLY place tokens get refreshed —
// Server Components can read cookies but can't write them, so without this the
// session would silently expire. Called from the root `proxy.ts`.
//
// IMPORTANT: return the SAME `response` object that the Supabase client wrote
// cookies onto. Creating a fresh NextResponse here would drop the refreshed
// cookies and log users out intermittently.
export const updateSession = async (request: NextRequest) => {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Touching the user triggers token refresh when needed. Do not run code
  // between createServerClient and this call, per Supabase's SSR guidance.
  await supabase.auth.getUser();

  return response;
};
