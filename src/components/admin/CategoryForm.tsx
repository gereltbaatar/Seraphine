"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { CharCounter, ImageUpload } from "@/components/admin";
import { CategoryCard } from "@/components/category";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  CATEGORY_MAX_IMAGE_KB,
  CATEGORY_NAME_MAX,
} from "@/lib/admin/category-shared";
import { saveCategory } from "@/lib/admin/categories";
import {
  DEFAULT_OVERLAY_COLOR,
  DEFAULT_OVERLAY_OPACITY,
} from "@/types/manga";

export type CategoryInitial = {
  id: string;
  name: string;
  image: string;
  overlayColor: string;
  overlayOpacity: number;
  sortOrder: number;
};

// A few ready-made overlay colours so admins don't have to reach for the colour
// picker to get a decent-looking card.
const PRESETS = [
  "#111827",
  "#7c3aed",
  "#db2777",
  "#dc2626",
  "#ea580c",
  "#ca8a04",
  "#16a34a",
  "#0891b2",
  "#2563eb",
];

/**
 * Shared create/edit form for a category. Both modes post to the same
 * `saveCategory` action — edit just carries an `id` — so the two paths validate
 * and persist identically.
 *
 * The right-hand pane previews with the very same `CategoryCard` the home page
 * renders, so overlay colour and opacity are judged against the real result.
 */
export const CategoryForm = ({ initial }: { initial?: CategoryInitial }) => {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(initial?.name ?? "");
  const [overlayColor, setOverlayColor] = useState(
    initial?.overlayColor ?? DEFAULT_OVERLAY_COLOR,
  );
  const [overlayOpacity, setOverlayOpacity] = useState(
    initial?.overlayOpacity ?? DEFAULT_OVERLAY_OPACITY,
  );
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [image, setImage] = useState<File | null>(null);

  // Preview the freshly picked file before it's uploaded; otherwise the stored
  // art (edit) or a bare colour tile (create).
  const [previewUrl, setPreviewUrl] = useState(initial?.image ?? "");
  const pickImage = (file: File | null) => {
    setImage(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : (initial?.image ?? ""));
  };

  const submit = () => {
    setError(null);
    const fd = new FormData();
    if (initial) fd.set("id", initial.id);
    fd.set("name", name);
    fd.set("overlayColor", overlayColor);
    fd.set("overlayOpacity", String(overlayOpacity));
    fd.set("sortOrder", sortOrder);
    if (image) fd.set("image", image);

    startTransition(async () => {
      const result = await saveCategory(fd);
      if (result.ok) router.push("/admin/categories");
      else setError(result.error);
    });
  };

  const field = "w-full rounded-lg border-neutral-300";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center gap-1 text-sm text-neutral-500">
        <Link
          href="/admin/categories"
          className="flex items-center hover:text-neutral-800"
        >
          <ChevronLeft size={16} aria-hidden /> Ангилал
        </Link>
        <span>/</span>
        <span className="font-medium text-neutral-800">
          {isEdit ? "Ангилал засах" : "Ангилал үүсгэх"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
        {/* --- Fields --- */}
        <div className="space-y-6 rounded-2xl border border-neutral-200 p-4 sm:p-6">
          {/* Name */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
            <Label className="font-bold">Ангиллын нэр</Label>
            <div className="relative">
              <Input
                value={name}
                maxLength={CATEGORY_NAME_MAX}
                onChange={(e) => setName(e.target.value)}
                placeholder="Жишээ нь: Адал явдалт"
                className={`${field} pr-14`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2">
                <CharCounter value={name.length} max={CATEGORY_NAME_MAX} />
              </span>
            </div>
          </div>

          {/* Overlay colour */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-start sm:gap-4">
            <Label className="font-bold sm:pt-2">Давхаргын өнгө</Label>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  aria-label="Давхаргын өнгө сонгох"
                  value={overlayColor}
                  onChange={(e) => setOverlayColor(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-neutral-300 bg-white p-1"
                />
                <Input
                  value={overlayColor}
                  onChange={(e) => setOverlayColor(e.target.value)}
                  aria-label="Өнгөний код"
                  className="w-32 rounded-lg border-neutral-300 font-mono text-sm uppercase"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setOverlayColor(color)}
                    aria-label={`${color} өнгө сонгох`}
                    aria-pressed={
                      color.toLowerCase() === overlayColor.toLowerCase()
                    }
                    style={{ backgroundColor: color }}
                    className={`h-7 w-7 rounded-full ring-offset-2 transition-transform hover:scale-110 ${
                      color.toLowerCase() === overlayColor.toLowerCase()
                        ? "ring-2 ring-neutral-900"
                        : "ring-1 ring-neutral-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Overlay opacity */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
            <Label className="font-bold">Тунгалаг байдал</Label>
            <div className="flex items-center gap-4">
              <Slider
                value={[overlayOpacity]}
                min={0}
                max={1}
                step={0.05}
                onValueChange={(v) => {
                  const next = Array.isArray(v) ? v[0] : v;
                  if (typeof next === "number") setOverlayOpacity(next);
                }}
                className="flex-1"
                aria-label="Давхаргын тунгалаг байдал"
              />
              <span className="w-12 text-right font-mono text-sm text-neutral-600">
                {Math.round(overlayOpacity * 100)}%
              </span>
            </div>
          </div>

          {/* Sort order */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
            <Label className="font-bold">Эрэмбэ</Label>
            <div>
              <Input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className={`${field} max-w-32`}
              />
              <p className="mt-1.5 text-xs text-neutral-500">
                Бага тоо эхэнд харагдана.
              </p>
            </div>
          </div>

          {/* Image */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-start sm:gap-4">
            <Label className="font-bold sm:pt-2">Дэвсгэр зураг</Label>
            <div>
              <ImageUpload
                label="Дөрвөлжин"
                dimensions="1080 x 1080"
                maxKb={CATEGORY_MAX_IMAGE_KB}
                onChange={pickImage}
                aspect="square"
                initialUrl={initial?.image}
              />
            </div>
          </div>
        </div>

        {/* --- Live preview: the exact component the home page renders --- */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <p className="mb-2 text-sm font-bold text-neutral-700">
            Урьдчилан харах
          </p>
          <CategoryCard
            category={{
              name: name || "Ангиллын нэр",
              image: previewUrl,
              overlayColor,
              overlayOpacity,
            }}
            count={0}
          />
          <p className="mt-2 text-xs text-neutral-500">
            Нүүр хуудсан дээр яг ингэж харагдана.
          </p>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/admin/categories"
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
              : "Ангилал үүсгэх"}
        </Button>
      </div>
    </main>
  );
};
