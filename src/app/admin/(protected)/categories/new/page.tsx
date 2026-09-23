import { CategoryForm } from "@/components/admin";

// Create a category. Same form (and same action) as the edit route, without an
// `initial` — see CategoryForm.
export default function NewCategoryPage() {
  return <CategoryForm />;
}
