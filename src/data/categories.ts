import type { Category } from "@/types/manga";

/** Mock category list. Manga reference these by id via `categoryIds`. */
export const categories: Category[] = [
  { id: "cat-action", name: "Action", slug: "action" },
  { id: "cat-adventure", name: "Adventure", slug: "adventure" },
  { id: "cat-romance", name: "Romance", slug: "romance" },
  { id: "cat-fantasy", name: "Fantasy", slug: "fantasy" },
  { id: "cat-comedy", name: "Comedy", slug: "comedy" },
  { id: "cat-drama", name: "Drama", slug: "drama" },
  { id: "cat-horror", name: "Horror", slug: "horror" },
  { id: "cat-sci-fi", name: "Sci-Fi", slug: "sci-fi" },
  { id: "cat-slice-of-life", name: "Slice of Life", slug: "slice-of-life" },
  { id: "cat-mystery", name: "Mystery", slug: "mystery" },
];

/** Quick lookup by id. */
export const categoryById: Record<string, Category> = Object.fromEntries(
  categories.map((c) => [c.id, c]),
);
