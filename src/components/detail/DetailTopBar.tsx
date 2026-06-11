"use client";

import { ArrowLeft, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";

// Back + share controls overlaid on the hero banner. Share uses the Web Share
// sheet where available and falls back to copying the link.
export const DetailTopBar = ({ title }: { title: string }) => {
  const router = useRouter();

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // user cancelled the share sheet — nothing to do
    }
  };

  const btn =
    "flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60";

  return (
    <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Буцах"
        className={btn}
      >
        <ArrowLeft size={20} aria-hidden />
      </button>
      <button type="button" onClick={share} aria-label="Хуваалцах" className={btn}>
        <Share2 size={18} aria-hidden />
      </button>
    </div>
  );
};
