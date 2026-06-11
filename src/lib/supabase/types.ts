// Re-exports the authoritative, generated Database type plus a few friendly
// aliases the app code uses. Regenerate the underlying schema types with:
//
//   pnpm db:types          # writes types.generated.ts from the live schema
//
// (types.generated.ts is the source of truth; edit nothing there by hand.)

import type { Database } from "./types.generated";

export type { Database } from "./types.generated";

// Convenience aliases over the generated enums / column unions.
export type UserRole = Database["public"]["Enums"]["user_role"];
export type MangaStatusEnum =
  Database["public"]["Enums"]["manga_publication_status"];
export type ReactionTypeEnum = Database["public"]["Enums"]["reaction_type"];

// manga_status.reaction is a plain text column constrained to like/dislike.
export type MangaUserReaction = "like" | "dislike";
