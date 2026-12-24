# Chase Fagen Travel Journal

A personal travel journal built with Next.js 16 and React 19. It has a date-based reader, a globe that follows the route, country pages, vlogs, and a packing list.

## Stack

- Next.js 16 App Router and React 19, built with Webpack
- TypeScript and Tailwind CSS 4
- d3-geo for the globe, drawn on a canvas
- Bun 1.5.0 for installs, scripts, and tests

## Getting started

Install [Bun](https://bun.sh/) 1.5.0, the `packageManager` version, then run:

```bash
bun install --frozen-lockfile
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Commands

```bash
bun run dev          # Start the development server
bun test             # Run the content and behavior tests
bun run lint         # Run ESLint
bun run photos       # Add photos in the sizes the site serves
bun run format       # Format the repository with Prettier
bun run check        # Run the tests, check formatting and lint, and build
bun run start        # Serve an existing production build
bun scripts/smoke-routes.ts http://localhost:3000  # Check every sitemap route
```

## Routes

| Route                             | Purpose                                                  |
| --------------------------------- | -------------------------------------------------------- |
| `/`                               | The story on a globe, then and now, and every country    |
| `/blog`                           | Every entry, by stay in each country, with a globe       |
| `/blog/[year]/[month]`            | Monthly Archive                                          |
| `/blog/[year]/[month]/[postSlug]` | Individual Post                                          |
| `/countries/[country]`            | Country page with entries, months, and food notes        |
| `/vlogs`                          | Travel videos                                            |
| `/packing-checklist`              | Carry-on packing list with progress saved in the browser |
| `/feed.xml`                       | RSS feed                                                 |

`/world` and `/countries` redirect to the home page. `/blog/[year]/[postSlug]` redirects permanently to the Post's canonical path.

## Project structure

```text
src/
├── app/                    # Routes, metadata, feed, sitemap, robots, and social image
├── components/
│   ├── globe/              # The globe on every page, and its controls
│   ├── home/               # Home page story, themes, and country wall
│   └── journal/            # Page sections shared by the routes
├── content/
│   ├── blog-posts/         # Raw monthly Post records
│   ├── blog-registry.ts    # Raw Post and Archive registry
│   ├── blog/publication.ts # Validated, derived publication interface
│   └── *.ts                # Journey, country, food, and vlog records
├── lib/                    # Entries by date, SEO, countries, dates, story
└── types/                  # Raw Post types

public/
├── assets/                 # Journal images and other static media
└── data/                   # Country outlines used by the globe
```

## Adding a Blog Post

1. Add the Post record to `src/content/blog-posts/YYYY-month.ts`.
2. Import and spread that month into `allBlogPosts` in `src/content/blog-registry.ts`.
3. Add an explicit `BlogArchive` record when the month needs a curated title or excerpt. The publication module derives an Archive when one is missing.
4. Run `bun run photos blog/YYYY/month <photo...>` and reference the `/assets/images/...` paths it prints. Keep the originals outside the repository.
5. Add a new country to `src/lib/countries.ts`, with coordinates for its flag on the globe, add its flag to `src/app/flags.css`, and, for a country page, to `src/content/country-pages.ts`. When one entry covers several countries, list the others in its `alsoVisited`.
6. Run `bun run check`.

`src/content/blog/publication.ts` is the only module that validates calendar identity and derives canonical paths, missing Archives, reading times, entry numbers, and static parameters.

## Home page story

The home page opens on the newest entry without any extra work. `src/content/story.ts` holds the picked moments and the "Then and now" themes. Each one names an entry by its path and a quote copied word for word; the build fails if the quote is not in the entry. Every visited country has at least one moment; a new country appears by its first entry's title until someone picks a quote. Use `at` to tell a story from one of an entry's `alsoVisited` countries. The carousel's scroll position drives the globe.

`public/data/land.json` is a smaller copy of `scripts/data/countries.geojson`. Run `bun scripts/build-land.ts` after changing the original.

## Photos

`bun run photos` writes three WebP copies of each photo under `public/assets/images/`: `name.webp`, up to 1600 pixels, and `name-800.webp` and `name-400.webp`, 800 and 400 pixels wide. It removes metadata, including GPS coordinates, and records each photo's shape in `src/content/photo-sizes.json` so pages can hold its place before it loads. `src/lib/image-loader.ts` picks between them, so the site does not use Vercel Image Optimization or its monthly limit. HEIC photos need macOS.

## Configuration and deployment

The site deploys to Vercel with `bun run build`. Set `NEXT_PUBLIC_GA_ID` only when Google Analytics is required. Vercel Analytics and Speed Insights load from the root layout.

Site identity, the canonical URL, and social metadata live in `src/lib/seo.ts`.
