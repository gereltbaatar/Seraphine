import { notFound } from "next/navigation";

import { CategoryForm, type CategoryInitial } from "@/components/admin";
import { getCategoryById } from "@/data";

// Edit a category: prefill the shared CategoryForm from the DB. The form posts
// to the same `saveCategory` action the create route uses.
export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await getCategoryById(id);
  if (!category) notFound();

  const initial: CategoryInitial = {
    id: category.id,
    name: category.name,
    image: category.image,
    overlayColor: category.overlayColor,
    overlayOpacity: category.overlayOpacity,
    sortOrder: category.sortOrder,
  };

  return <CategoryForm initial={initial} />;
}
