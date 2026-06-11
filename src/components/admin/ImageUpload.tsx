"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState } from "react";

const ACCEPTED = ["image/jpeg", "image/jpg", "image/png"];

// Single-image picker with preview and client-side validation (format + size).
// The chosen File is reported to the parent via `onChange`; the parent holds it
// and submits it. Matches the boxed "Select File" thumbnail slot in the design.
export const ImageUpload = ({
  label,
  dimensions,
  maxKb,
  onChange,
  aspect = "square",
  initialUrl,
}: {
  label: string;
  /** e.g. "1080 x 1080" — shown as a hint. */
  dimensions: string;
  /** Max file size in KB. */
  maxKb: number;
  onChange: (file: File | null) => void;
  aspect?: "square" | "vertical";
  /** Existing image to show when editing; replaced once a new file is picked. */
  initialUrl?: string;
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(initialUrl ?? null);

  const pick = (file: File | null) => {
    setError(null);
    if (!file) {
      onChange(null);
      setPreview(null);
      return;
    }
    if (!ACCEPTED.includes(file.type)) {
      setError("Зөвхөн JPG, JPEG, PNG форматыг зөвшөөрнө.");
      return;
    }
    if (file.size > maxKb * 1024) {
      const limit =
        maxKb >= 1024 ? `${maxKb / 1024}MB` : `${maxKb}KB`;
      setError(`Зураг ${limit}-аас бага байх ёстой.`);
      return;
    }
    onChange(file);
    setPreview(URL.createObjectURL(file));
  };

  const clear = () => {
    setError(null);
    onChange(null);
    // Revert to the original image when editing; otherwise empty.
    setPreview(initialUrl ?? null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-col items-center">
      <p className="mb-2 text-sm font-medium text-neutral-600">{label}</p>

      <div
        className={`relative flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 ${
          aspect === "vertical" ? "aspect-9/16 w-40" : "aspect-square w-52"
        }`}
      >
        {preview ? (
          <>
            <Image
              src={preview}
              alt={`${label} урьдчилсан харагдац`}
              fill
              sizes="208px"
              className="rounded-lg object-cover"
              unoptimized
            />
            <button
              type="button"
              onClick={clear}
              aria-label="Зураг устгах"
              className="absolute right-1.5 top-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X size={15} aria-hidden />
            </button>
          </>
        ) : (
          <>
            <span className="text-sm text-neutral-400">{dimensions}</span>
            <label
              htmlFor={inputId}
              className="cursor-pointer rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:border-neutral-400"
            >
              Файл сонгох
            </label>
          </>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED.join(",")}
          className="sr-only"
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
        />
      </div>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
};
