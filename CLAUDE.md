# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Development

Use Bun, with the version specified by `packageManager` in `package.json`.
See `README.md` for setup, commands, routes, and content authoring instructions.
Development and production builds explicitly use Webpack.

Run `bun test` for content and behavior checks, and `bun run check` for those
plus formatting, lint, and a production build. After a build, run
`bun run start` and `bun scripts/smoke-routes.ts` to check every sitemap route.

## Content ownership

Raw Post and Archive records live in `src/content/blog-registry.ts` and
`src/content/blog-posts/`. `src/content/blog/publication.ts` validates calendar
identity and owns canonical paths, reading times, derived Archives, and lookups.
Use its date parser for both ISO calendar dates and legacy display dates.

`src/lib/journal.ts` finds the entries written closest to a date in each year.
`src/lib/seo.ts` owns the site identity, canonical URL, metadata, and structured
data. The App Router exposes the RSS feed, sitemap, and robots directives.
`src/lib/countries.ts` owns country codes, regions, and coordinates.
`src/content/country-pages.ts` owns country pages. `src/lib/story.ts` derives the
globe route from the entries.

## Components

`globals.css` holds the one theme that every page shares. `src/content/story.ts`
owns the home page quotes, and `src/lib/story.ts` checks them against the entries.
`src/components/journal/` holds the page sections, and `PageHeader` owns the shared page title block. `src/components/globe/` draws
the canvas globe: `StoryGlobe` on the home page, `RouteGlobe` beside the entries,
and `HeaderGlobe` in `PageHeader`. All three read the route from `src/lib/story.ts`.

## Configuration

Check `package.json`, `next.config.ts`, and `vercel.json` for current dependencies
and deployment settings. Do not infer runtime behavior from the build package
manager. Use the `@/` alias for imports from `src/`.

Keep content wording intact unless an edit is requested. Keep calendar identity
and route derivation in the publication module rather than duplicating them in
pages or feeds.
