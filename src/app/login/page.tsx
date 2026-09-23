import { redirect } from "next/navigation";

import { AuthPanel } from "@/components/auth";
import { getCurrentUser } from "@/lib/supabase/auth";

// Standalone login / register page. The header "Нэвтрэх" button links here.
// Already-signed-in users are bounced to `next` (default home). The same
// AuthPanel is reused inside the chapter gate modal.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const dest = next && next.startsWith("/") ? next : "/";

  const user = await getCurrentUser();
  if (user) redirect(dest);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm sm:p-10">
        <AuthPanel redirectTo={dest} />
      </div>
    </main>
  );
}
