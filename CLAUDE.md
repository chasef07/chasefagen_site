# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Development

Use Bun, with the version specified by `packageManager` in `package.json`.
See `README.md` for setup, commands, routes, and content authoring instructions.
Development and production builds explicitly use Webpack.

Run `bun test` for content and behavior checks, and `bun run check` for
formatting, lint, and a production build. After a build, run
`bun run start` and `bun scripts/smoke-routes.ts` to check every sitemap route.

## Content ownership

Raw Post and Archive records live in `src/content/blog-registry.ts` and
`src/content/blog-posts/`. `src/content/blog/publication.ts` validates calendar
identity and owns canonical paths, reading times, derived Archives, and lookups.
Use its date parser for both ISO calendar dates and legacy display dates.

`src/lib/journal.ts` groups published entries into journal years and months.
`src/lib/seo.ts` owns the site identity, canonical URL, metadata, and structured
data. The App Router exposes the RSS feed, sitemap, and robots directives.
`src/lib/countries.ts` owns country codes and regions, including region colors.
`src/content/world-journey.ts` owns country pages and the globe route.

## Components

`src/app/(home)/` and `src/app/(journal)/` have separate layouts, fonts, and colors;
`theme-atlas` in `globals.css` holds the home page colors. `src/content/story.ts`
owns the home page quotes, and `src/lib/story.ts` checks them against the entries.
`src/components/journal/` holds the server-rendered page sections, and
`PageHeader` owns the shared page title block. `src/components/globe/` holds the
client-only globe; `GlobeScene` loads through `next/dynamic` so Three.js stays
out of other pages.

## Configuration

Check `package.json`, `next.config.ts`, and `vercel.json` for current dependencies
and deployment settings. Do not infer runtime behavior from the build package
manager. Use the `@/` alias for imports from `src/`.

Keep content wording intact unless an edit is requested. Keep calendar identity
and route derivation in the publication module rather than duplicating them in
pages or feeds.
