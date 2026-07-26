"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Copies a public reader URL to the clipboard. Pass `slug` alone for the series
// page (/manga/<slug>), or `slug` + `chapterId` for a chapter reader
// (/manga/<slug>/<chapterId>). The full origin is resolved on the client so the
// URL is correct in every environment (localhost in dev, the real domain in
// prod). Shows a tooltip describing the action and a brief check + toast.
//
// `variant`: "full" (default) is a bordered pill with a label — used in the
// series header; "icon" is a compact icon-only button matching the edit/delete
// controls in the chapter list rows.
export const CopyLinkButton = ({
  slug,
  chapterId,
  variant = "full",
}: {
  slug: string;
  chapterId?: string;
  variant?: "full" | "icon";
}) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const path = chapterId
      ? `/manga/${slug}/${chapterId}`
      : `/manga/${slug}`;
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Холбоос хуулагдлаа", { description: url });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Хуулж чадсангүй");
    }
  };

  const label = chapterId
    ? "Бүлгийн нийтийн холбоосыг хуулах"
    : "Нийтийн холбоосыг хуулах";

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          type="button"
          onClick={copy}
          aria-label={label}
          className={
            variant === "icon"
              ? "flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
              : "inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:border-neutral-400"
          }
        >
          {copied ? (
            <Check
              size={variant === "icon" ? 17 : 16}
              className="text-green-600"
              aria-hidden
            />
          ) : (
            <Link2 size={variant === "icon" ? 17 : 16} aria-hidden />
          )}
          {variant === "full" && (copied ? "Хуулсан" : "Холбоос")}
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
