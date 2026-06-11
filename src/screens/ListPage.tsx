import { CategoryRow } from "@/components/list";
import { getAllCategories, getMangaByCategory } from "@/data";

// Server component: fetch every category and its manga up front, then hand each
// row its data as a prop (CategoryRow is a client component and can't query the
// DB itself).
const ListPage = async () => {
  const categories = await getAllCategories();
  const rows = await Promise.all(
    categories.map(async (category) => ({
      category,
      titles: await getMangaByCategory(category.id),
    })),
  );

  return (
    <main className="flex w-full flex-col pt-6 pb-12 md:pt-10">
      <h1 className="mx-auto mb-6 w-full max-w-[1540px] px-4 text-2xl font-extrabold tracking-tight text-neutral-900 md:px-[80px]">
        Номын сан
      </h1>
      {rows.map(({ category, titles }) => (
        <CategoryRow key={category.id} category={category} titles={titles} />
      ))}
    </main>
  );
};

export default ListPage;
