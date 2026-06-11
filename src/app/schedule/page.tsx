import { getAllManga } from "@/data";
import SchedulePage from "@/screens/SchedulePage";

export default async function Schedule() {
  const allManga = await getAllManga();
  return <SchedulePage allManga={allManga} />;
}
