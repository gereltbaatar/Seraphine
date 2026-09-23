"use server";

import { createClient } from "@/lib/supabase/server";

// Reader-facing auth actions (email + password). Google OAuth is kicked off on
// the client via signInWithOAuth (see AuthPanel), so it isn't here. Each action
// returns a plain result the client turns into a toast / redirect.
export type AuthResult = { ok: true } | { ok: false; error: string };

// Map Supabase's English auth errors to Mongolian messages.
const friendly = (message: string): string => {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) {
    return "Имэйл эсвэл нууц үг буруу байна.";
  }
  if (m.includes("already registered") || m.includes("already been registered")) {
    return "Энэ имэйл аль хэдийн бүртгэлтэй байна.";
  }
  if (m.includes("email not confirmed")) {
    return "Имэйлээ баталгаажуулаагүй байна. Ирсэн холбоосыг дарна уу.";
  }
  if (m.includes("password")) {
    return "Нууц үг дор хаяж 6 тэмдэгт байх ёстой.";
  }
  return "Алдаа гарлаа. Дахин оролдоно уу.";
};

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: friendly(error.message) };
  return { ok: true };
}

export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<AuthResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) return { ok: false, error: friendly(error.message) };
  return { ok: true };
}

export async function signOut(): Promise<AuthResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { ok: false, error: "Гарах үед алдаа гарлаа." };
  return { ok: true };
}
