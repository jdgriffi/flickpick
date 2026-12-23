@AGENTS.md

# FlickPick

Movie and TV finder: filter TMDB discover results by type, genre, rating, decade, streaming service and score, then open a detail page with credits and where to watch. Live at https://flickpick.projectbrain.dev.

**Architecture and feature behavior live in [project.md](./project.md). Read it before changing a feature, and update it in the same change when behavior changes.** This file covers how to work in the repo and the rules learned the hard way.

## Stack and commands

- Next.js 16 App Router, React 19, TypeScript, Tailwind v4 (base only; the UI is custom CSS in `src/app/globals.css`). Next 16 differs from older versions: see AGENTS.md above.
- `npm run dev`: local server on http://localhost:3000.
- `node node_modules/typescript/bin/tsc --noEmit`: typecheck. Run it before every commit. There is no test suite.
- `npm run lint`: ESLint. `next build` does not run lint in Next 16.
- `.env.local` (copy `.env.example`): `TMDB_API_KEY` is required for live data; `OMDB_API_KEY` is optional (IMDb scores). Without a TMDB key the app runs in demo mode with sample titles. Never commit `.env*`.

## Deploying

- Vercel, Git-connected. **A push to `main` deploys to production.** Other branches get preview deployments, which may lack env vars and so show demo data.
- Watch a deploy: `gh api repos/jdgriffi/flickpick/commits/<sha>/status`. Vercel posts its status there; the dashboard's build log shows times without dates, so confirm by the commit.
- Branch `cursor/flickpick-movie-finder-b4d7` is used by Cursor agents and is kept in step with `main`. Fetch and check it before pushing, in case an agent pushed there.
- Bump the version when shipping something visible: `APP_VERSION` and `APP_BUILD_DATE` (`YYYY_MMDD`) in `src/lib/site.ts`, plus `version` in `package.json` and the two root `version` fields (lines 3 and 9) in `package-lock.json`. The footer shows it, which is how to tell a deploy is live.
- Rollback: Vercel's Instant Rollback, or `git revert` and push.

## Rules that matter

- **Images stay unoptimized.** `images.unoptimized: true` in `next.config.ts`, and every `<Image>` also passes `unoptimized`. TMDB already serves sized files (`w342`, `w1280`, ...); Vercel's optimizer burned through the free tier's 5,000 transformations once a crawler hit the site. Don't turn it back on.
- **Crawlers:** `src/app/robots.ts` disallows `/api/` and `/_next/image`, and `next.config.ts` adds `X-Robots-Tag: noindex` to `/api/*`. Keep both.
- **TMDB/JustWatch attribution is required.** Keep "Powered by TMDB" in the footer and "Data from TMDB and JustWatch." under Where to watch.
- **Endless scroll is capped.** It pauses every `AUTO_LOAD_CAP` (250) titles and shows "Load more" plus the footer, so the footer stays reachable. Tunables are in `src/lib/constants.ts`.

## Where to watch links (`src/lib/watch-links.ts`)

- TMDB gives no per-service deep links and no service ids, and JustWatch's deep-link API is paid. So each row links to the service's **search for the title**, or its homepage when it has no working search URL. Don't spend time chasing deep links.
- Search by **title only**: adding the year made store searches (Google Play) return nothing.
- Disney+ has no search URL that takes a query, so it uses a Google search (`<title> on disney plus`).
- Links are matched by lower-cased display name, then by TMDB provider id. Name comes first because demo mode uses placeholder ids. When a service shows as plain text, check its name and id in `/api/title?mediaType=movie&id=<id>` and add both.
- Subscription brands and their channel aliases are normalized in `constants.ts` (`providerShortName`, `PROVIDER_ID_ALIASES`).

## Conventions

- CSS: block__element class names (`detail__watch-list`, `movie__meta`) in `globals.css`, colors from the `:root` variables (`--ink`, `--accent`, ...). Oswald for brand headings, Figtree for UI.
- TMDB calls are server-side only (`src/lib/*.ts` via `src/app/api/*`) so keys never reach the client.
- Icons: `src/app/icon.svg`, `favicon.ico` (16/32/48) and `apple-icon.png` (180), served by Next file convention. The ticket design is the brand mark; in pages use `<BrandMark />` (`src/components/BrandMark.tsx`, same artwork inline). Change the artwork in both places together.

## Working in this folder

The repo sits inside OneDrive. When files are cloud-only placeholders, `tsc`, ESLint and `npm run dev` hang with no CPU use. Mark the folder "Always keep on this device", or move the repo out of OneDrive. A typecheck takes about a minute when the files are local.
