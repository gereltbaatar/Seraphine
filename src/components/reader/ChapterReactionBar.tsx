"use client";

import { useSyncExternalStore } from "react";

import { getMyReaction, subscribeReactions, toggleReaction } from "@/lib/reactions";
import { REACTION_META } from "@/types/manga";
import type { ChapterReactions, ReactionType } from "@/types/manga";

const TYPES: ReactionType[] = ["like", "love", "funny", "wow", "sad"];

// End-of-chapter reactions. The base counts come from the catalog; the reader's
// own pick (read from localStorage via an external store) is highlighted and
// counted optimistically.
export const ChapterReactionBar = ({
  chapterId,
  counts,
}: {
  chapterId: string;
  counts: ChapterReactions;
}) => {
  const mine = useSyncExternalStore(
    subscribeReactions,
    () => getMyReaction(chapterId),
    () => undefined,
  );

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {TYPES.map((type) => {
        const active = mine === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() => toggleReaction(chapterId, type)}
            aria-pressed={active}
            aria-label={REACTION_META[type].label}
            className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition-colors ${
              active
                ? "border-brand bg-brand-soft text-neutral-900"
                : "border-neutral-300 text-neutral-600 hover:border-brand dark:border-neutral-700 dark:text-neutral-300"
            }`}
          >
            <span aria-hidden>{REACTION_META[type].emoji}</span>
            <span className="font-medium tabular-nums">
              {counts[type] + (active ? 1 : 0)}
            </span>
          </button>
        );
      })}
    </div>
  );
};
