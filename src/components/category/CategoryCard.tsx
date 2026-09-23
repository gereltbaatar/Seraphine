import Image from "next/image";
import Link from "next/link";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/manga";

/**
 * The look of a category card, independent of where it's rendered. The home
 * grid and the admin form's live preview both use this, so what an admin sees
 * while editing overlay colour/opacity is exactly what readers get.
 *
 * Layering, bottom to top: background image → colour overlay (the admin's
 * colour at their opacity) → a subtle bottom gradient that keeps the label
 * readable over a busy image → text.
 */
export const CategoryCard = ({
  category,
  count,
  href,
  priority = false,
  className,
}: {
  category: Pick<Category, "name" | "image" | "overlayColor" | "overlayOpacity">;
  /** Optional "N series" line under the name. */
  count?: number;
  /** Wraps the card in a link when given; a bare tile otherwise (preview). */
  href?: string;
  /** Eager-load above-the-fold cards. */
  priority?: boolean;
  className?: string;
}) => {
  const card = (
    <Card
      className={cn(
        // Reset the Card defaults (vertical padding + ring) — this card is a
        // full-bleed image tile, not a padded content surface.
        "group relative aspect-square w-full gap-0 overflow-hidden rounded-2xl py-0 ring-0 shadow-sm transition-shadow duration-300 hover:shadow-lg",
        className,
      )}
    >
      {category.image ? (
        <Image
          src={category.image}
          alt=""
          fill
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 260px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          priority={priority}
        />
      ) : (
        // No art yet — the overlay colour alone carries the tile.
        <div className="absolute inset-0 bg-neutral-200" />
      )}

      {/* Admin-configured colour wash. */}
      <div
        aria-hidden
        className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-90"
        style={{
          backgroundColor: category.overlayColor,
          opacity: category.overlayOpacity,
        }}
      />

      {/* Legibility gradient, independent of the admin's colour choice. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/60 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
        <h3 className="text-balance text-base font-bold leading-tight text-white drop-shadow-sm sm:text-lg">
          {category.name}
        </h3>
        {count !== undefined && (
          <p className="mt-0.5 text-xs font-medium text-white/75">
            {count} цуврал
          </p>
        )}
      </div>
    </Card>
  );

  if (!href) return card;

  return (
    <Link
      href={href}
      className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
    >
      {card}
    </Link>
  );
};
