"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { SignInButton } from "@/components/admin";

// Maps the `?error=` flag from the gate / OAuth callback to a toast message.
const MESSAGES: Record<string, string> = {
  auth: "Нэвтрэх амжилтгүй боллоо. Дахин оролдоно уу.",
  forbidden: "Энэ бүртгэл админ биш байна. Хандах эрхийг админаас аваарай.",
};

// Admin login. Shown to anyone who isn't a signed-in admin. The actual access
// check lives in the protected layout; this is just the entry point. Any error
// passed via the URL is surfaced as a toast, then cleared from the URL so a
// refresh doesn't re-fire it.
const AdminLoginScreen = ({ error }: { error?: string }) => {
  const router = useRouter();

  useEffect(() => {
    if (!error) return;
    toast.error(MESSAGES[error] ?? "Алдаа гарлаа. Дахин оролдоно уу.");
    router.replace("/admin/login");
  }, [error, router]);

  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 p-8 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">
          Админ
        </h1>
        <p className="mt-2 mb-6 text-sm text-neutral-500">
          Цуврал, бүлгийг удирдахын тулд админ бүртгэлээр нэвтэрнэ үү.
        </p>

        <SignInButton />
      </div>
    </main>
  );
};

export default AdminLoginScreen;
