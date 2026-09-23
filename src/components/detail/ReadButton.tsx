"use client";

import { BookOpen } from "lucide-react";
import Link from "next/link";

import { chapterHref, useAuth } from "@/hooks/use-auth";

// The primary "Унших" CTA. Points into the reader when signed in, or to the
// detail page's login dialog (with the chapter as `next`) when not — so a
// signed-out reader never briefly loads the chapter URL before being bounced.
export const ReadButton = ({
  mangaSlug,
  chapterId,
}: {
  mangaSlug: string;
  chapterId: string;
}) => {
  const { signedIn } = useAuth();

  return (
    <Link
      href={chapterHref(signedIn, mangaSlug, chapterId)}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-base font-bold text-white transition-opacity hover:opacity-90"
    >
      <BookOpen size={18} aria-hidden />
      Унших
    </Link>
  );
};
