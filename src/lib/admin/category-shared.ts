// Constants and pure helpers shared by the category server action and the
// admin form. Kept out of `categories.ts` because that file is a "use server"
// module, which may only export async functions — a plain const or a regex
// exported from there is a build error.

/** Card art lives beside series art in the thumbnails bucket. */
export const CATEGORY_IMAGE_PREFIX = "categories";

/** Max upload size for card art, in KB (5MB — display tiles, not chapter pages). */
export const CATEGORY_MAX_IMAGE_KB = 5120;

/** Longest allowed category name. */
export const CATEGORY_NAME_MAX = 40;

/**
 * Accept CSS hex colours only. The admin picks from a native colour input, so
 * this is the exact format the UI produces; anything else is a crafted request.
 */
export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/** Build a URL-safe slug from a display name; empty for non-latin names. */
export const slugFromName = (name: string): string =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
