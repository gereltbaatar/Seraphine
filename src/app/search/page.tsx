import { getAllManga } from "@/data";
import SearchPage from "@/screens/SearchPage";

export default async function Search() {
  const allManga = await getAllManga();
  return <SearchPage allManga={allManga} />;
}
