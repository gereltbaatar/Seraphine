import { createClient } from "@/lib/supabase/server";
import CreateSeriesScreen from "@/screens/admin/CreateSeriesScreen";

// Create Series form. Categories come from the DB so the dropdowns always match
// the catalog.
export default async function NewSeriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  return <CreateSeriesScreen categories={categories ?? []} />;
}
