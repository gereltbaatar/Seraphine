import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

// OAuth return handler (Google). Supabase redirects here with a `code` query
// param after the user signs in; we exchange it for a session (sets cookies) and
// forward to `next`. `next` is used by both the admin login (→ /admin) and the
// reader login (→ the chapter/series). Only same-origin relative paths are
// honoured so this can't be turned into an open redirect.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");
  const next =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // No code, or the exchange failed — send back to login with an error flag.
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
