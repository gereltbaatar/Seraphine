import { SeriesForm } from "@/components/admin";

type Category = { id: string; name: string };

// Create-mode wrapper around the shared SeriesForm.
const CreateSeriesScreen = ({ categories }: { categories: Category[] }) => (
  <SeriesForm categories={categories} />
);

export default CreateSeriesScreen;
