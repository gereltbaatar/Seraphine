import { redirect } from "next/navigation";

import type { ReactNode } from "react";

import { AdminSidebar } from "@/components/admin";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { getCurrentUser } from "@/lib/supabase/auth";

// Gate for every page in the (protected) group. Runs on the server before any
// admin page renders: anyone who isn't a signed-in admin is bounced to login.
// This is the real access control — RLS on the DB is the second layer.
//
// We distinguish two cases so the login screen can toast the right message:
//   - not signed in        -> /admin/login          (just prompt to sign in)
//   - signed in, not admin  -> /admin/login?error=forbidden (no access)
export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (user.role !== "admin") {
    redirect("/admin/login?error=forbidden");
  }

  return (
    <SidebarProvider>
      <AdminSidebar email={user.email} />
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b border-neutral-200 px-4 md:hidden">
          <SidebarTrigger />
          <span className="font-bold">Манга Админ</span>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
