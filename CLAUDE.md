# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Critical: Next.js version

This project runs **Next.js 16.2.7 with React 19.2**. As `AGENTS.md` warns, this version has breaking changes from older Next.js that you likely know. **Before writing any Next.js code (routing, data fetching, caching, server/client components, config), read the relevant guide in `node_modules/next/dist/docs/`** — start at `01-app/` for the App Router. Do not rely on training-data assumptions about Next.js APIs.

## Commands

```bash
npm run dev      # start dev server at http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint     # eslint (flat config, next core-web-vitals + typescript)
```

There is no test runner configured yet.

## Architecture

- **App Router** under `src/app/`. `layout.tsx` is the root layout (loads Geist fonts as CSS variables, sets up the html/body shell); route files live alongside it.
- **Screen pattern**: route entry points in `src/app/**/page.tsx` are thin wrappers that delegate to a component in `src/screens/`. Example: `src/app/page.tsx` renders `<HomePage />` imported from `@/screens/HomePage`; `src/app/list/page.tsx` renders `<ListPage />`. Put page-level UI and logic in `src/screens/`, not directly in `page.tsx`.
- **Component layout**: reusable UI lives in `src/components/<group>/` (current groups: `home/`, `list/`, `navigation/`). Each group has a barrel `index.ts` that re-exports its components (`export * from "./Header"`), so import via the group (`@/components/navigation`). Some groups also carry a shared `type.ts` (e.g. `home/type.ts`).
- **Export conventions**: components in `src/components/` use **named exports** (`export const Header = () => …`); screens in `src/screens/` use **default exports** (`export default HomePage`). Match the convention of the directory you're adding to.
- **Path alias**: `@/*` maps to `./src/*` (see `tsconfig.json`).
- **React Compiler is enabled** (`reactCompiler: true` in `next.config.ts`, `babel-plugin-react-compiler` installed). Don't hand-add `useMemo`/`useCallback` for optimization the compiler already handles; write idiomatic React.
- **Styling**: Tailwind CSS v4 via PostCSS. Configuration is CSS-based in `src/app/globals.css` (`@import "tailwindcss"` + `@theme inline`) — there is no `tailwind.config` file. Theme tokens (colors, fonts) are defined there.

## Package manager

Both `package-lock.json` (committed) and `pnpm-lock.yaml` (untracked) are present. Confirm which the project standardizes on before running installs; don't add a second lockfile.
