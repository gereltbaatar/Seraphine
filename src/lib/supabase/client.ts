import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "./types";

// Browser-side Supabase client for Client Components ("use client").
// Reads the session from cookies that the middleware keeps fresh. Safe to call
// on every render — createBrowserClient returns a singleton per browser.
export const createClient = () =>
  createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
