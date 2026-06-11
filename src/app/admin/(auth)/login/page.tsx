import AdminLoginScreen from "@/screens/admin/AdminLoginScreen";

// /admin/login — outside the protected group so the gate never redirects here.
// If an admin is already signed in they can still reach the rest of /admin.
export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return <AdminLoginScreen error={error} />;
}
