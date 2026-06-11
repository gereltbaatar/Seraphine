"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

// Signs the current user out and returns them to the admin login screen.
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
