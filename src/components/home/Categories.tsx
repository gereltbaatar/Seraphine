import Link from "next/link";

import { CategoryCard } from "@/components/category";
import { getCategoryCards, getCategoryCounts } from "@/data";

import { ArrowRight } from "../svg";

// Category tiles for the home page: a square-card grid, each card an admin-set
// background image under an admin-set colour overlay. Server component — the
// cards are static content straight from the DB.
export const Categories = async () => {
  const [categories, counts] = await Promise.all([
    getCategoryCards(),
    getCategoryCounts(),
  ]);
  if (categories.length === 0) return null;

  return (
    <section
      aria-labelledby="categories-heading"
      className="w-full pb-8 md:pb-[120px]"
    >
      <div className="mx-auto mb-4 flex w-full max-w-[1540px] items-center justify-between px-4 md:px-[80px]">
        <h2
          id="categories-heading"
          className="text-xl font-bold tracking-tight text-brand"
        >
          Ангилал
        </h2>
        <Link
          href="/list"
          className="group flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-brand"
        >
          Бүгдийг харах
          <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="mx-auto w-full max-w-[1540px] px-4 md:px-[80px]">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {categories.map((category, i) => (
            <li key={category.id}>
              <CategoryCard
                category={category}
                count={counts[category.id] ?? 0}
                href={`/list#category-${category.slug}`}
                priority={i < 5}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
