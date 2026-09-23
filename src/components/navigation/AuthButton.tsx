"use client";

import { LogOut, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { signOut } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/client";

// Header auth control. Shows "Нэвтрэх" (linking to /login with the current path
// as `next`) when signed out, or the user's email + a sign-out button when
// signed in. Session is read on the client and kept live via onAuthStateChange.
export const AuthButton = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [email, setEmail] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Avoid a flash before the session resolves.
  if (email === undefined) {
    return <div className="h-[45px] w-[45px] rounded-full bg-neutral-100" />;
  }

  if (!email) {
    const next = encodeURIComponent(pathname);
    return (
      <Link
        href={`/login?next=${next}`}
        className="flex h-[45px] items-center gap-2 rounded-full border border-[#D5D7DA] px-4 text-[15px] font-medium text-[#252B37] transition-colors hover:border-neutral-400"
      >
        <UserIcon size={17} aria-hidden />
        Нэвтрэх
      </Link>
    );
  }

  const doSignOut = async () => {
    const result = await signOut();
    if (result.ok) {
      toast.success("Гарлаа.");
      router.refresh();
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-[160px] truncate text-sm text-neutral-600 sm:block">
        {email}
      </span>
      <button
        type="button"
        onClick={doSignOut}
        aria-label="Гарах"
        title="Гарах"
        className="flex h-[45px] w-[45px] items-center justify-center rounded-full border border-[#D5D7DA] text-[#535862] transition-colors hover:text-[#252B37]"
      >
        <LogOut size={18} aria-hidden />
      </button>
    </div>
  );
};
