"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  MultiImageUpload,
  pagesFromUrls,
  type PageImage,
} from "@/components/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createChapter, updateChapter } from "@/lib/admin/actions";
import { uploadChapterPages } from "@/lib/admin/client-upload";

export type ChapterInitial = {
  chapterId: string;
  number: number;
  title: string;
  pages: string[];
};

// Shared create/edit form for a chapter. The number auto-fills with the next
// number but stays editable. In edit mode existing page images are preloaded.
// On submit new images go straight to Storage from here, then the action
// receives the finished url list in display order.
export const ChapterForm = ({
  mangaId,
  mangaTitle,
  nextNumber,
  initial,
}: {
  mangaId: string;
  mangaTitle: string;
  /** For create mode: the auto-suggested next chapter number. */
  nextNumber?: number;
  initial?: ChapterInitial;
}) => {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [saving, setSaving] = useState(false);
  const [uploaded, setUploaded] = useState<{ done: number; total: number } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const [number, setNumber] = useState(
    String(initial?.number ?? nextNumber ?? 1),
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [pages, setPages] = useState<PageImage[]>(
    initial ? pagesFromUrls(initial.pages) : [],
  );

  const submit = async () => {
    setError(null);
    if (pages.length === 0) {
      setError("Дор хаяж нэг хуудасны зураг нэмнэ үү.");
      return;
    }

    setSaving(true);
    try {
      // The chapter id doubles as the storage folder, so it has to exist before
      // the pages are uploaded. In edit mode the chapter already has one.
      const chapterId = initial?.chapterId ?? crypto.randomUUID();

      const newFiles = pages.filter((p) => p.file).map((p) => p.file!);
      setUploaded(newFiles.length > 0 ? { done: 0, total: newFiles.length } : null);

      const groups = await uploadChapterPages(
        mangaId,
        chapterId,
        newFiles,
        pages.filter((p) => !p.file).length,
        setUploaded,
      );

      // Rebuild the list in display order, swapping each newly added page for
      // the urls it produced — a tall strip yields several, which stay together
      // in the slot the tile occupied.
      let g = 0;
      const ordered = pages.flatMap((p) => (p.file ? groups[g++] : [p.url]));

      const fd = new FormData();
      fd.set("mangaId", mangaId);
      fd.set("chapterId", chapterId);
      fd.set("number", number);
      // Default the title to "Бүлэг N" when left blank.
      fd.set("title", title.trim() || `Бүлэг ${number}`);
      for (const url of ordered) fd.append("pages", url);

      const result = isEdit ? await updateChapter(fd) : await createChapter(fd);
      if (result.ok) {
        router.push(`/admin/series/${mangaId}`);
        router.refresh();
        return;
      }
      setError(result.error);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Хадгалахад алдаа гарлаа.");
    } finally {
      setSaving(false);
      setUploaded(null);
    }
  };

  const field = "w-full rounded-lg border-neutral-300";

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center gap-1 text-sm text-neutral-500">
        <Link
          href={`/admin/series/${mangaId}`}
          className="flex items-center hover:text-neutral-800"
        >
          <ChevronLeft size={16} aria-hidden /> Цуврал
        </Link>
        <span>/</span>
        <span className="font-medium text-neutral-800">
          {mangaTitle} — {isEdit ? "Бүлэг засах" : "Бүлэг үүсгэх"}
        </span>
      </div>

      <div className="space-y-6 rounded-2xl border border-neutral-200 p-4 sm:p-6">
        {/* Chapter number — auto-filled, editable. */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
          <Label className="font-bold">Бүлгийн дугаар</Label>
          <Input
            type="number"
            min={1}
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="1"
            className={`${field} sm:max-w-32`}
          />
        </div>

        {/* Chapter name — optional, defaults to "Бүлэг N". */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
          <Label className="font-bold">Бүлгийн нэр</Label>
          <Input
            value={title}
            maxLength={80}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Бүлэг ${number || "?"} (заавал биш)`}
            className={field}
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-start sm:gap-4">
          <Label className="font-bold sm:pt-2">Хуудас</Label>
          <div>
            <MultiImageUpload value={pages} onChange={setPages} />
            <p className="mt-2 text-sm text-neutral-400">
              · Хуудаснууд харагдсан дарааллаар дээрээс доош харагдана. · Зөвхөн
              JPG, JPEG, PNG.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={`/admin/series/${mangaId}`}
          className="rounded-full border border-neutral-300 px-5 py-2.5 text-center text-sm font-semibold text-neutral-700 hover:border-neutral-400"
        >
          Болих
        </Link>
        <Button
          onClick={submit}
          disabled={saving || pages.length === 0}
          size="lg"
        >
          {!saving
            ? isEdit
              ? "Хадгалах"
              : "Бүлэг үүсгэх"
            : uploaded
              ? `Байршуулж байна… ${uploaded.done}/${uploaded.total}`
              : "Хадгалж байна…"}
        </Button>
      </div>
    </main>
  );
};
