import {
  ChapterComments,
  ChapterEndNav,
  ChapterReactionBar,
  ReaderFrame,
  ReaderPages,
  ReaderTopBar,
} from "@/components/reader";
import type { Chapter, Manga } from "@/types/manga";

const ChapterReaderPage = ({
  manga,
  chapter,
  prev,
  next,
}: {
  manga: Manga;
  chapter: Chapter;
  prev?: Chapter;
  next?: Chapter;
}) => (
  <ReaderFrame>
    <ReaderTopBar
      mangaId={manga.id}
      mangaSlug={manga.slug}
      mangaTitle={manga.title}
      chapterNumber={chapter.number}
      chapters={manga.chapters}
      currentChapterId={chapter.id}
    />

    <ReaderPages
      mangaId={manga.id}
      chapterId={chapter.id}
      pages={chapter.pages}
    />

    <div className="mx-auto w-full max-w-[760px] px-4 pt-12 pb-28">
      <ChapterEndNav mangaSlug={manga.slug} prev={prev} next={next} />

      <p className="mt-12 mb-5 text-center text-sm font-semibold text-neutral-500 dark:text-neutral-400">
        Бүлэг {chapter.number} ямар байв?
      </p>
      <ChapterReactionBar chapterId={chapter.id} counts={chapter.reactions} />

      <ChapterComments chapterId={chapter.id} />
    </div>
  </ReaderFrame>
);

export default ChapterReaderPage;
