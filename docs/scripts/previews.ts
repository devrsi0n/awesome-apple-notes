/**
 * Fetch a preview image and a site icon for every item in the root README.md.
 *
 *   pnpm previews                 fill in missing previews and icons
 *   pnpm previews --force         refetch everything that has a remote source
 *   pnpm previews --only a,b      limit to these item slugs
 *   pnpm previews --prune         delete images of items no longer in the README
 *
 * Preview sources, in order:
 *   1. A screenshot you saved as public/previews/<slug>.png|jpg (converted to webp)
 *   2. App Store links: the app's first screenshot (iTunes lookup API)
 *   3. The page's og:image / twitter:image, unless it is a generic site-wide image
 *   4. Nothing: the script lists the item; take a 1200×630 screenshot of its
 *      page, save it as public/previews/<slug>.png and run the script again.
 *      Until then the site shows a placeholder card.
 */
import { existsSync, readdirSync, rmSync } from "node:fs";
import { join, parse } from "node:path";
import sharp from "sharp";
import { readAwesome, type Item } from "../lib/readme.ts";

const ROOT = join(import.meta.dirname, "..");
const PREVIEWS = join(ROOT, "public", "previews");
const ICONS = join(ROOT, "public", "icons");
const WIDTH = 1200;
const HEIGHT = 630;
const ICON_SIZE = 128;
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** Site-wide share images that say nothing about the linked item. */
const GENERIC_IMAGES = [/apps\.apple\.com\/+assets\/images\/share\//, /icloud\.com\/og_images\//];

const args = process.argv.slice(2);
const force = args.includes("--force");
const prune = args.includes("--prune");
const onlyArg = args[args.indexOf("--only") + 1];
const only = args.includes("--only") && onlyArg ? new Set(onlyArg.split(",")) : null;

interface Sources {
  preview: { url: string; kind: "app-store" | "og:image" } | null;
  icons: string[];
}

async function get(url: string): Promise<Response> {
  const res = await fetch(url, {
    headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
    redirect: "follow",
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res;
}

const decode = (value: string) =>
  value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

function tags(html: string, name: "meta" | "link") {
  return (html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? []).map((tag) => {
    const attrs: Record<string, string> = {};
    for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
      attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "");
    }
    return attrs;
  });
}

const largest = (sizes = "") => Math.max(0, ...sizes.split(/\s+/).map((s) => parseInt(s, 10) || 0));

async function appStoreSources(url: string): Promise<Sources | null> {
  const match = url.match(/apps\.apple\.com\/(?:([a-z]{2})\/)?app\/(?:[^/]+\/)?id(\d+)/i);
  if (!match) return null;
  const [, country = "us", id] = match;
  const res = await get(`https://itunes.apple.com/lookup?id=${id}&country=${country}`);
  const app = (await res.json()).results?.[0];
  if (!app) return null;
  const shot: string | undefined = app.screenshotUrls?.[0] ?? app.ipadScreenshotUrls?.[0];
  return {
    // mzstatic serves any size that fits the box; ask for more than we need.
    preview: shot
      ? { url: shot.replace(/\/[^/]+$/, "/2400x2400bb.jpg"), kind: "app-store" }
      : null,
    icons: app.artworkUrl512 ? [app.artworkUrl512] : [],
  };
}

async function pageSources(url: string): Promise<Sources> {
  const res = await get(url);
  const base = res.url;
  const html = await res.text();
  const resolve = (href: string) => new URL(href, base).href;

  const metas = tags(html, "meta");
  const metaContent = (key: string) =>
    metas.find((m) => (m.property ?? m.name)?.toLowerCase() === key && m.content)?.content;
  const image = ["og:image", "og:image:url", "og:image:secure_url", "twitter:image", "twitter:image:src"]
    .map(metaContent)
    .find(Boolean);

  const links = tags(html, "link").filter((l) => l.href && l.rel);
  const touch = links
    .filter((l) => /apple-touch-icon/i.test(l.rel))
    .sort((a, b) => largest(b.sizes) - largest(a.sizes));
  const icons = links
    .filter(
      (l) =>
        /(^|\s)icon(\s|$)/i.test(l.rel) &&
        (/\.(png|svg)(\?|#|$)/i.test(l.href) || /image\/(png|svg)/i.test(l.type ?? "")),
    )
    .sort((a, b) => largest(b.sizes) - largest(a.sizes));
  const origin = new URL(base).origin;

  // GitHub repos: an icon or logo shown in the README beats GitHub's own favicon.
  const repoIcons =
    new URL(base).hostname === "github.com"
      ? [...new Set(html.match(/\/[^"'\s]+\/raw\/[^"'\s]*(?:icon|logo)[^"'\s/]*\.png/gi) ?? [])].sort(
          (a, b) => Number(/logo/i.test(a)) - Number(/logo/i.test(b)),
        )
      : [];

  return {
    preview: image ? { url: resolve(image), kind: "og:image" } : null,
    icons: [
      ...repoIcons.map(resolve),
      ...touch.map((l) => resolve(l.href)),
      ...icons.map((l) => resolve(l.href)),
      `${origin}/apple-touch-icon.png`,
      `https://www.google.com/s2/favicons?domain=${new URL(base).hostname}&sz=128`,
    ],
  };
}

async function sourcesFor(item: Item): Promise<Sources> {
  return (await appStoreSources(item.url)) ?? (await pageSources(item.url));
}

async function download(url: string): Promise<Buffer> {
  return Buffer.from(await (await get(url)).arrayBuffer());
}

const previewPath = (slug: string) => join(PREVIEWS, `${slug}.webp`);
const iconPath = (slug: string) => join(ICONS, `${slug}.png`);

async function writePreview(input: Buffer | string, slug: string) {
  await sharp(input)
    .resize(WIDTH, HEIGHT, { fit: "cover", position: "top" })
    .webp({ quality: 82 })
    .toFile(previewPath(slug));
}

/** Screenshots dropped in by hand win over anything fetched. */
async function convertManualScreenshots(slugs: Set<string>) {
  const done = new Set<string>();
  for (const file of readdirSync(PREVIEWS)) {
    const { name, ext } = parse(file);
    if (!/^\.(png|jpe?g)$/i.test(ext) || !slugs.has(name)) continue;
    await writePreview(join(PREVIEWS, file), name);
    rmSync(join(PREVIEWS, file));
    done.add(name);
  }
  return done;
}

async function writeIcon(candidates: string[], slug: string) {
  for (const url of candidates) {
    try {
      const image = sharp(await download(url));
      const { width = 0 } = await image.metadata();
      if (width < 32) continue; // a blown-up 16px favicon looks worse than the fallback
      await image
        .resize(ICON_SIZE, ICON_SIZE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toFile(iconPath(slug));
      return url;
    } catch {
      // .ico files, 404s and the like: try the next candidate
    }
  }
  return null;
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) {
  const results: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await fn(items[index]);
      }
    }),
  );
  return results;
}

async function main() {
  const awesome = readAwesome(join(ROOT, "..", "README.md"));
  const all = awesome.categories.flatMap((c) => c.items);
  const slugs = new Set(all.map((item) => item.slug));
  const items = only ? all.filter((item) => only.has(item.slug)) : all;

  const manual = await convertManualScreenshots(slugs);

  // Resolve sources for every item, so share images used by several items
  // can be recognised as site-wide ones.
  const sources = await mapLimit(items, 4, async (item) => {
    try {
      return await sourcesFor(item);
    } catch (error) {
      console.warn(`! ${item.slug}: ${(error as Error).message}`);
      return { preview: null, icons: [] } satisfies Sources;
    }
  });
  const uses = new Map<string, number>();
  for (const s of sources) if (s.preview) uses.set(s.preview.url, (uses.get(s.preview.url) ?? 0) + 1);
  for (const s of sources) {
    const url = s.preview?.url;
    if (url && ((uses.get(url) ?? 0) > 1 || GENERIC_IMAGES.some((re) => re.test(url)))) s.preview = null;
  }

  const pairs = items.map((item, i) => ({ item, source: sources[i] }));
  const rows = await mapLimit(pairs, 4, async ({ item, source }) => {
    let preview = manual.has(item.slug) ? "screenshot" : existsSync(previewPath(item.slug)) ? "kept" : "missing";
    if (source.preview && !manual.has(item.slug) && (force || preview === "missing")) {
      try {
        await writePreview(await download(source.preview.url), item.slug);
        preview = source.preview.kind;
      } catch (error) {
        console.warn(`! ${item.slug} preview: ${(error as Error).message}`);
      }
    }

    let icon = existsSync(iconPath(item.slug)) ? "kept" : "missing";
    if (force || icon === "missing") {
      const from = await writeIcon(source.icons, item.slug);
      if (from) icon = new URL(from).hostname;
    }
    return { slug: item.slug, preview, icon };
  });

  console.table(rows);

  const missing = rows.filter((row) => row.preview === "missing");
  if (missing.length) {
    console.log(
      `\nNo usable og:image for: ${missing.map((r) => r.slug).join(", ")}.\n` +
        `Take a ${WIDTH}×${HEIGHT} screenshot of each page, save it as public/previews/<slug>.png ` +
        `and run this script again. The site shows a placeholder until then.`,
    );
  }

  const orphans = [PREVIEWS, ICONS].flatMap((dir) =>
    readdirSync(dir)
      .filter((file) => !file.startsWith(".") && !slugs.has(parse(file).name))
      .map((file) => join(dir, file)),
  );
  if (orphans.length) {
    if (prune) orphans.forEach((file) => rmSync(file));
    console.log(`\n${prune ? "Deleted" : "Not in README (use --prune to delete)"}:\n  ${orphans.join("\n  ")}`);
  }
}

await main();
