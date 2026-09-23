"use client";

import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";

// Client-side auth state. `signedIn` is undefined until the session resolves,
// then true/false. Kept live via onAuthStateChange so links react to login /
// logout without a reload.
export const useAuth = () => {
  const [signedIn, setSignedIn] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setSignedIn(!!data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setSignedIn(!!session?.user);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return { signedIn };
};

// Build the href for opening a chapter: the reader itself when signed in, or a
// redirect to the series detail page with the login dialog + `next` when not.
// While the session is still resolving we optimistically point at the reader —
// the server-side gate still protects it, so the worst case is the old flash,
// not an unguarded page.
export const chapterHref = (
  signedIn: boolean | undefined,
  slug: string,
  chapterId: string,
): string => {
  const reader = `/manga/${slug}/${chapterId}`;
  if (signedIn === false) {
    return `/manga/${slug}?login=1&next=${encodeURIComponent(reader)}`;
  }
  return reader;
};
