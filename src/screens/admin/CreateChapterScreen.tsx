import { ChapterForm } from "@/components/admin";

// Create-mode wrapper around the shared ChapterForm.
const CreateChapterScreen = ({
  mangaId,
  mangaTitle,
  nextNumber,
}: {
  mangaId: string;
  mangaTitle: string;
  nextNumber: number;
}) => (
  <ChapterForm
    mangaId={mangaId}
    mangaTitle={mangaTitle}
    nextNumber={nextNumber}
  />
);

export default CreateChapterScreen;
