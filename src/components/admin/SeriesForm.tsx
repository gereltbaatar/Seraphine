"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { CharCounter, ImageUpload } from "@/components/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createSeries, updateSeries } from "@/lib/admin/actions";
import type { MangaStatusEnum } from "@/lib/supabase/types";

type Category = { id: string; name: string };

export type SeriesInitial = {
  id: string;
  title: string;
  summary: string;
  status: MangaStatusEnum;
  categoryIds: string[];
  coverImage: string;
  bannerImage: string;
};

const LANGUAGES = ["Англи", "Солонгос", "Япон", "Монгол", "Хятад"];

const STATUSES: { value: MangaStatusEnum; label: string }[] = [
  { value: "ongoing", label: "Үргэлжилж буй" },
  { value: "completed", label: "Дууссан" },
  { value: "ended", label: "Төгссөн" },
];

// Shared create/edit form for a series. In edit mode it prefills from `initial`,
// previews existing images, and only re-uploads images the admin re-selects.
export const SeriesForm = ({
  categories,
  initial,
}: {
  categories: Category[];
  initial?: SeriesInitial;
}) => {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [language, setLanguage] = useState("Англи");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [status, setStatus] = useState<MangaStatusEnum>(
    initial?.status ?? "ongoing",
  );
  const [category, setCategory] = useState(initial?.categoryIds[0] ?? "");
  const [category2, setCategory2] = useState(initial?.categoryIds[1] ?? "");
  const [square, setSquare] = useState<File | null>(null);
  const [vertical, setVertical] = useState<File | null>(null);

  const nameById = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? "";
  const statusLabel = (v: string) =>
    STATUSES.find((s) => s.value === v)?.label ?? "";

  const submit = () => {
    setError(null);
    const fd = new FormData();
    fd.set("language", language);
    fd.set("title", title);
    fd.set("summary", summary);
    fd.set("status", status);
    fd.set("category", category);
    fd.set("category2", category2);
    if (square) fd.set("square", square);
    if (vertical) fd.set("vertical", vertical);
    if (initial) fd.set("id", initial.id);

    startTransition(async () => {
      const result = isEdit ? await updateSeries(fd) : await createSeries(fd);
      if (result.ok) {
        router.push(
          isEdit
            ? `/admin/series/${result.id}`
            : `/admin/series/${result.id}/chapters/new`,
        );
      } else {
        setError(result.error);
      }
    });
  };

  const field = "w-full rounded-lg border-neutral-300";
  const backHref = isEdit ? `/admin/series/${initial!.id}` : "/admin";

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center gap-1 text-sm text-neutral-500">
        <Link href={backHref} className="flex items-center hover:text-neutral-800">
          <ChevronLeft size={16} aria-hidden /> Цуврал
        </Link>
        <span>/</span>
        <span className="font-medium text-neutral-800">
          {isEdit ? "Цуврал засах" : "Цуврал үүсгэх"}
        </span>
      </div>

      <div className="space-y-6 rounded-2xl border border-neutral-200 p-4 sm:p-6">
        {/* Source Language */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
          <Label className="font-bold">Эх хэл</Label>
          <Select value={language} onValueChange={(v) => setLanguage(v ?? "")}>
            <SelectTrigger className={field}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Title */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
          <Label className="font-bold">Цувралын нэр</Label>
          <div className="relative">
            <Input
              value={title}
              maxLength={50}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Цувралын нэрийг оруулна уу"
              className={`${field} pr-14`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              <CharCounter value={title.length} max={50} />
            </span>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-start sm:gap-4">
          <Label className="font-bold sm:pt-2">Товч агуулга</Label>
          <div className="relative">
            <Textarea
              value={summary}
              maxLength={500}
              rows={6}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Цувралын товч агуулгыг оруулна уу"
              className={field}
            />
            <span className="absolute bottom-3 right-3">
              <CharCounter value={summary.length} max={500} />
            </span>
          </div>
        </div>

        {/* Status */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
          <Label className="font-bold">Төлөв</Label>
          <Select
            value={status}
            onValueChange={(v) => setStatus((v as MangaStatusEnum) ?? "ongoing")}
          >
            <SelectTrigger className={field}>
              <SelectValue>{(v) => statusLabel(String(v))}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Category */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
          <Label className="font-bold">Ангилал</Label>
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
            <Select value={category} onValueChange={(v) => setCategory(v ?? "")}>
              <SelectTrigger className={field}>
                <SelectValue placeholder="Сонгох">
                  {(id) => (id ? nameById(id) : "Сонгох")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={category2}
              onValueChange={(v) => setCategory2(v ?? "")}
            >
              <SelectTrigger className={field}>
                <SelectValue placeholder="Сонгох (заавал биш)">
                  {(id) => (id ? nameById(id) : "Сонгох (заавал биш)")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Thumbnails */}
      <div className="mt-6 space-y-4 rounded-2xl border border-neutral-200 p-4 sm:p-6">
        <Label className="font-bold">Зураг</Label>
        <div className="flex flex-wrap justify-center gap-6 sm:justify-start sm:gap-8">
          <ImageUpload
            label="Дөрвөлжин"
            dimensions="1080 x 1080"
            maxKb={15360}
            onChange={setSquare}
            aspect="square"
            initialUrl={initial?.coverImage}
          />
          <ImageUpload
            label="Босоо"
            dimensions="1080 x 1920"
            maxKb={15360}
            onChange={setVertical}
            aspect="vertical"
            initialUrl={initial?.bannerImage}
          />
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={backHref}
          className="rounded-full border border-neutral-300 px-5 py-2.5 text-center text-sm font-semibold text-neutral-700 hover:border-neutral-400"
        >
          Болих
        </Link>
        <Button onClick={submit} disabled={pending} size="lg">
          {pending
            ? isEdit
              ? "Хадгалж байна…"
              : "Үүсгэж байна…"
            : isEdit
              ? "Хадгалах"
              : "Цуврал үүсгэх"}
        </Button>
      </div>
    </main>
  );
};
