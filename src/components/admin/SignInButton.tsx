"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

// Google sign-in button. Kicks off Supabase OAuth; Supabase redirects to Google
// and back to /auth/callback, which finishes the session and lands on /admin.
export const SignInButton = () => {
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/admin`,
      },
    });
    // On success the browser navigates away; we only get here if starting OAuth
    // failed (e.g. provider misconfigured or network down).
    if (error) {
      toast.error("Google-ээр нэвтрэхийг эхлүүлж чадсангүй. Дахин оролдоно уу.");
      setLoading(false);
    }
  };

  return (
    <Button onClick={signIn} disabled={loading} size="lg" className="w-full">
      {loading ? "Чиглүүлж байна…" : "Google-ээр нэвтрэх"}
    </Button>
  );
};
