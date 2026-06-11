"use client";

import { useState } from "react";

// Collapsible synopsis: clamps to two lines until expanded.
export const ExpandableDescription = ({ text }: { text: string }) => {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <p
        className={`text-sm leading-relaxed text-neutral-600 md:text-base ${
          open ? "" : "line-clamp-2"
        }`}
      >
        {text}
      </p>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="mt-1 text-xs font-semibold text-brand transition-opacity hover:opacity-70"
        aria-expanded={open}
      >
        {open ? "Хураах" : "Дэлгэрэнгүй"}
      </button>
    </div>
  );
};
