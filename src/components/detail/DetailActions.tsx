"use client";

import { Bookmark, ThumbsDown, ThumbsUp } from "lucide-react";
import { useSyncExternalStore } from "react";

import {
  getServerSnapshot,
  getSnapshot,
  subscribe,
  toggleReaction,
  toggleSaved,
} from "@/lib/manga-status";

// Like / dislike / save row. Reads the per-browser status with a hydration-safe
// external store: the server (and first client paint) sees the empty snapshot,
// then the client swaps in the saved state.
export const DetailActions = ({ mangaId }: { mangaId: string }) => {
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const status = store[mangaId] ?? {};

  const pill = (active: boolean) =>
    `flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
      active
        ? "border-brand bg-brand text-white"
        : "border-neutral-300 text-neutral-600 hover:border-brand hover:text-neutral-900"
    }`;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-label="Таалагдсан"
        aria-pressed={status.reaction === "like"}
        onClick={() => toggleReaction(mangaId, "like")}
        className={pill(status.reaction === "like")}
      >
        <ThumbsUp size={18} aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Таалагдаагүй"
        aria-pressed={status.reaction === "dislike"}
        onClick={() => toggleReaction(mangaId, "dislike")}
        className={pill(status.reaction === "dislike")}
      >
        <ThumbsDown size={18} aria-hidden />
      </button>

      <button
        type="button"
        aria-label={status.saved ? "Дуртайгаас хасах" : "Дуртайд хадгалах"}
        aria-pressed={Boolean(status.saved)}
        onClick={() => toggleSaved(mangaId)}
        className={`ml-auto flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors w-[110px] ${
          status.saved
            ? "border-brand text-neutral-900"
            : "border-neutral-300 text-neutral-700 hover:border-brand hover:text-neutral-900"
        }`}
      >
        <Bookmark
          size={18}
          aria-hidden
          className={status.saved ? "fill-brand text-brand" : ""}
        />
        {status.saved ? "Хадгалсан" : "Хадгалах"}
      </button>
    </div>
  );
};
