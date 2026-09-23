import { Pencil, Plus } from "lucide-react";
import Link from "next/link";

import { DeleteButton } from "@/components/admin";
import { CategoryCard } from "@/components/category";
import { getAllCategories, getCategoryCounts } from "@/data";
import { deleteCategory } from "@/lib/admin/categories";

// Every category as the same square card readers see, each with edit/delete.
export default async function AdminCategoriesPage() {
  const [categories, counts] = await Promise.all([
    getAllCategories(),
    getCategoryCounts(),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">
            Ангилал
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Нийт {categories.length} ангилал. Нүүр хуудсан дээр зурагтай
            ангиллууд харагдана.
          </p>
        </div>
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          <Plus size={16} aria-hidden />
          Ангилал үүсгэх
        </Link>
      </div>

      {categories.length > 0 ? (
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryCard
                category={category}
                count={counts[category.id] ?? 0}
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                {category.image ? (
                  <span className="text-xs text-neutral-400">
                    Эрэмбэ {category.sortOrder}
                  </span>
                ) : (
                  <span className="text-xs font-medium text-amber-600">
                    Зураг дутуу
                  </span>
                )}
                <div className="flex items-center gap-1">
                  <Link
                    href={`/admin/categories/${category.id}`}
                    aria-label={`${category.name} засах`}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                  >
                    <Pencil size={16} aria-hidden />
                  </Link>
                  <DeleteButton
                    action={deleteCategory.bind(null, category.id)}
                    title="Ангилал устгах уу?"
                    description={`"${category.name}" ангиллыг устгана. Цувралууд өөрсдөө устахгүй, зөвхөн энэ ангиллаас сална.`}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-16 text-center text-sm text-neutral-400">
          Одоогоор ангилал алга. Эхнийхээ үүсгээрэй.
        </p>
      )}
    </main>
  );
}
