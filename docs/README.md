# awesomeapplenotes.com

The website for this list: a static Next.js app. Its only data source is the
[README.md](../README.md) at the repo root. Categories (`##` headings), items, descriptions,
`Freeware`/`Open-Source` badges and `` `macOS` ``/`` `iOS` `` tags are all parsed from it at
build time by [`lib/readme.ts`](lib/readme.ts). Nothing here repeats that content.

```bash
pnpm install
pnpm dev        # http://localhost:3000, reload to pick up README edits
pnpm build
```

## Preview images

Each card shows a preview of the linked page, saved in `public/previews/<slug>.webp`, plus
a site icon in `public/icons/<slug>.png`. The slug is the item name in kebab case.

After adding items to the README, run:

```bash
pnpm previews   # --force to refetch, --only a,b to limit, --prune to drop removed items
```

For each item the script uses, in order:

1. a screenshot you saved as `public/previews/<slug>.png` or `.jpg`,
2. the first App Store screenshot, for `apps.apple.com` links,
3. the page's `og:image` / `twitter:image`. A generic image shared by several items, such
   as iCloud's Shortcuts image, does not count.

Icons come from the page's `apple-touch-icon` or `<link rel="icon">`. For GitHub repos, an
icon or logo image in the repo README comes first.

If none of these exists, it names the item. Take a 1200×630 screenshot of the page, save it
as `public/previews/<slug>.png` and run the script again. Until then the card shows a
note-style placeholder.

## Deployment

Vercel, root directory `docs`. `vercel.json` sets the framework to Next.js. The build reads
`../README.md`, so the project keeps "Include files outside the root directory" on.
