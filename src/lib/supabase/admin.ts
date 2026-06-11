import { createClient } from "@supabase/supabase-js";

import type { Database } from "./types";

// Service-role client — BYPASSES Row Level Security. Server-only.
//
// Use ONLY in trusted server contexts (seed scripts, admin migrations, webhooks).
// NEVER import this from a Client Component or expose the service-role key to the
// browser. It is gated behind the non-public SUPABASE_SERVICE_ROLE_KEY env var.
export const createAdminClient = () =>
  createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
