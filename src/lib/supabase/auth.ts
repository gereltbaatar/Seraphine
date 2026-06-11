import { createClient } from "./server";

// Server-side auth helpers shared by the admin gate and Server Actions.
// `getCurrentUser` returns the auth user + their profile row (with role), or
// null if not signed in. `requireAdmin` throws unless the caller is an admin —
// use it at the top of any admin-only Server Action as a defence-in-depth check
// behind the layout gate and RLS.

export type CurrentUser = {
  id: string;
  email: string | null;
  role: "user" | "admin";
};

export const getCurrentUser = async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  return {
    id: user.id,
    email: user.email ?? null,
    role: profile?.role ?? "user",
  };
};

export const isAdmin = async (): Promise<boolean> =>
  (await getCurrentUser())?.role === "admin";

export const requireAdmin = async (): Promise<CurrentUser> => {
  const user = await getCurrentUser();
  if (user?.role !== "admin") {
    throw new Error("Forbidden: admin access required");
  }
  return user;
};
