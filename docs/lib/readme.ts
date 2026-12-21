/**
 * The site has exactly one data source: the README.md at the repo root.
 * This module turns that markdown into typed data. It is shared by the
 * Next.js app (at build time) and by `scripts/previews.ts`, so keep it free
 * of Next-specific imports and import local files with explicit extensions.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fromMarkdown } from "mdast-util-from-markdown";
import { toString } from "mdast-util-to-string";
import type { Definition, List, PhrasingContent, RootContent } from "mdast";

export type Platform = "macOS" | "iOS";

export interface Item {
  slug: string;
  name: string;
  url: string;
  host: string;
  description: string | null;
  free: boolean;
  openSource: boolean;
  repo: string | null;
  /** Empty means the README does not restrict it to one platform. */
  platforms: Platform[];
}

export interface Category {
  slug: string;
  title: string;
  items: Item[];
}

export interface Awesome {
  title: string;
  description: string;
  categories: Category[];
}

/** `docs/` is the Next.js root, so the README sits one level up. */
export const README_PATH = join(process.cwd(), "..", "README.md");

export function readAwesome(path = README_PATH): Awesome {
  return parseReadme(readFileSync(/*turbopackIgnore: true*/ path, "utf8"));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const PLATFORMS: Record<string, Platform> = { macos: "macOS", ios: "iOS" };

type Badge = "free" | "openSource";

export function parseReadme(markdown: string): Awesome {
  const tree = fromMarkdown(markdown);
  const definitions = new Map<string, Definition>();
  for (const node of tree.children) {
    if (node.type === "definition") definitions.set(node.identifier, node);
  }

  /** README badges are images such as `![Freeware][Freeware Icon]`. */
  const badgeOf = (node: PhrasingContent): Badge | null => {
    let label = "";
    if (node.type === "image") label = `${node.alt ?? ""} ${node.title ?? ""} ${node.url}`;
    else if (node.type === "imageReference") {
      const def = definitions.get(node.identifier);
      label = `${node.alt ?? ""} ${node.label ?? ""} ${def?.title ?? ""} ${def?.url ?? ""}`;
    } else return null;
    if (/open.?source|\boss\b/i.test(label)) return "openSource";
    if (/free/i.test(label)) return "free";
    return null;
  };

  /** A link whose only content is a badge, e.g. `[![OSS][OSS Icon]](repo)`. */
  const badgeLinkOf = (node: PhrasingContent) => {
    if (node.type !== "link") return null;
    const badges = node.children.filter((child) => child.type !== "text" || child.value.trim());
    if (badges.length !== 1) return null;
    const badge = badgeOf(badges[0]);
    return badge ? { badge, url: node.url } : null;
  };

  const parseItem = (nodes: PhrasingContent[]): Omit<Item, "slug"> | null => {
    const main = nodes.findIndex((node) => node.type === "link" && !badgeLinkOf(node));
    if (main === -1) return null;
    const link = nodes[main] as Extract<PhrasingContent, { type: "link" }>;

    let free = false;
    let openSource = false;
    let repo: string | null = null;
    const platforms = new Set<Platform>();
    let description = "";

    for (const node of nodes.slice(main + 1)) {
      const badge = badgeOf(node);
      const badgeLink = badgeLinkOf(node);
      if (badge === "free" || badgeLink?.badge === "free") free = true;
      else if (badge === "openSource") openSource = true;
      else if (badgeLink?.badge === "openSource") {
        openSource = true;
        repo = badgeLink.url;
      } else if (node.type === "inlineCode" && PLATFORMS[node.value.trim().toLowerCase()]) {
        platforms.add(PLATFORMS[node.value.trim().toLowerCase()]);
      } else {
        description += toString(node);
      }
    }

    description = description
      .replace(/\s+/g, " ")
      .replace(/^[\s,:;–—-]+/, "")
      .trim();

    return {
      name: toString(link).trim(),
      url: link.url,
      host: new URL(link.url).hostname.replace(/^www\./, ""),
      description: description || null,
      free,
      openSource,
      repo,
      platforms: [...platforms],
    };
  };

  const parseList = (list: List): Omit<Item, "slug">[] =>
    list.children.flatMap((listItem) => {
      const paragraph = listItem.children.find((child) => child.type === "paragraph");
      const item = paragraph && parseItem(paragraph.children);
      return item ? [item] : [];
    });

  let title = "";
  let description = "";
  const categories: Category[] = [];
  let current: Category | null = null;

  for (const node of tree.children as RootContent[]) {
    if (node.type === "heading" && node.depth === 1) {
      title = toString(node).trim();
    } else if (node.type === "heading" && node.depth === 2) {
      const heading = toString(node).trim();
      current = { slug: slugify(heading), title: heading, items: [] };
      categories.push(current);
    } else if (node.type === "paragraph" && title && !description && !current) {
      description = toString(node).trim();
    } else if (node.type === "list" && current) {
      current.items.push(
        ...parseList(node).map((item) => ({ ...item, slug: slugify(item.name) })),
      );
    }
  }

  // Sections without a list (e.g. "License") are not categories.
  const nonEmpty = categories.filter((category) => category.items.length > 0);

  // Slugs key preview images, so they must be unique across the whole list.
  const seen = new Set<string>();
  for (const category of nonEmpty) {
    for (const item of category.items) {
      if (seen.has(item.slug)) item.slug = `${category.slug}-${item.slug}`;
      seen.add(item.slug);
    }
  }

  return { title, description, categories: nonEmpty };
}
