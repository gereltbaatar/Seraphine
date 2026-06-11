# Supabase setup

Database schema + auth for the manga reader. Two layers:

- **Catalog** (`categories`, `manga`, `manga_categories`, `chapters`) — public
  read, admin write. Replaces the mock data in `src/data`.
- **User data** (`users`, `manga_status`, `reading_progress`,
  `chapter_reactions`, `chapter_reads`, `comments`) — each row owned by a user,
  enforced by Row Level Security. Replaces the localStorage stores in `src/lib`.

Roles: `user` (default) and `admin`. Admins manage the catalog and moderate
comments. See `migrations/0001_init.sql` for the full schema, RLS, and the
`is_admin()` helper.

## Option A — Local stack (recommended for development)

Needs Docker running.

```bash
pnpm db:start          # boots Postgres + Auth + Studio (supabase start)
pnpm db:reset          # applies migrations/0001_init.sql + seed.sql
pnpm db:types          # regenerates src/lib/supabase/types.ts from the live schema
```

`supabase start` prints local URL + anon key. Put them in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key from `supabase start`>
SUPABASE_SERVICE_ROLE_KEY=<service_role key from `supabase start`>
```

Studio (table viewer): http://127.0.0.1:54323

## Option B — Hosted Supabase project

1. Create a project at https://supabase.com/dashboard.
2. **Project Settings → API** → copy URL + anon key + service_role key into
   `.env.local` (see `.env.example`).
3. Link and push:
   ```bash
   pnpm dlx supabase link --project-ref <your-project-ref>
   pnpm dlx supabase db push          # runs migrations
   pnpm dlx supabase db execute --file supabase/seed.sql   # loads catalog
   pnpm db:types                      # or: --project-id <ref> instead of --local
   ```

## Making yourself an admin

Sign up through the app first (creates a `public.users` row via trigger), then
in Studio SQL editor:

```sql
update public.users set role = 'admin' where username = '<your-username>';
```

(Regular users can't change their own role — the `protect_user_role` trigger
blocks it. Only an existing admin, or a direct SQL/service-role write, can.)

## Using the clients in code

```ts
// Client Component
import { createClient } from "@/lib/supabase/client";
const supabase = createClient();

// Server Component / Server Action / Route Handler
import { createClient } from "@/lib/supabase/server";
const supabase = await createClient();   // note: async in Next 16
```

Session refresh runs in `src/proxy.ts` (Next 16 renamed `middleware` → `proxy`).
