import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

// Google OAuth return handler. Supabase redirects here with a `code` query param
// after the user signs in; we exchange it for a session (sets cookies) and then
// forward to the admin area. `next` lets callers control the post-login landing.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/admin";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // No code, or the exchange failed — send back to login with an error flag.
  return NextResponse.redirect(`${origin}/admin/login?error=auth`);
}
