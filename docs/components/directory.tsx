"use client";

import { useDeferredValue, useEffect, useRef, useState, type ComponentType } from "react";
import type { CategoryView, ItemView } from "@/lib/site";
import { Card } from "./card";
import { Close, Code, Gift, Laptop, Phone, Search } from "./icons";

type Filter = "free" | "openSource" | "macOS" | "iOS";

const FILTERS: { key: Filter; label: string; Icon: ComponentType }[] = [
  { key: "free", label: "Free", Icon: Gift },
  { key: "openSource", label: "Open source", Icon: Code },
  { key: "macOS", label: "Mac", Icon: Laptop },
  { key: "iOS", label: "iPhone", Icon: Phone },
];

const ALL = "all";

function matcher(query: string, filters: Set<Filter>) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return (item: ItemView) => {
    if (filters.has("free") && !item.free) return false;
    if (filters.has("openSource") && !item.openSource) return false;
    // No platform tag in the README means it is not limited to one platform.
    for (const platform of ["macOS", "iOS"] as const) {
      if (filters.has(platform) && item.platforms.length > 0 && !item.platforms.includes(platform)) {
        return false;
      }
    }
    const haystack = `${item.name} ${item.description ?? ""} ${item.host}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  };
}

export function Directory({
  categories,
  suggestUrl,
}: {
  categories: CategoryView[];
  suggestUrl: string;
}) {
  const [active, setActive] = useState(ALL);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Set<Filter>>(() => new Set());
  const deferredQuery = useDeferredValue(query);
  const toolbar = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Deep links such as /#shortcuts open that category.
  useEffect(() => {
    const fromHash = () => {
      const slug = decodeURIComponent(location.hash.slice(1));
      if (categories.some((category) => category.slug === slug)) setActive(slug);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [categories]);

  // "/" or ⌘K focuses the search field.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if ((event.key === "/" && !typing) || (event.key === "k" && (event.metaKey || event.ctrlKey))) {
        event.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const matches = matcher(deferredQuery, filters);
  const filtered = categories.map((category) => ({
    ...category,
    items: category.items.filter(matches),
  }));
  const total = filtered.reduce((sum, category) => sum + category.items.length, 0);
  const visible = filtered.filter(
    (category) => (active === ALL || category.slug === active) && category.items.length > 0,
  );
  const shown = visible.reduce((sum, category) => sum + category.items.length, 0);
  const isFiltering = deferredQuery.trim() !== "" || filters.size > 0;

  const choose = (slug: string) => {
    setActive(slug);
    history.replaceState(null, "", slug === ALL ? location.pathname : `#${slug}`);
    // Keep the list in view when switching from far down the page.
    const top = toolbar.current?.getBoundingClientRect().top ?? 0;
    if (top <= 1) toolbar.current?.parentElement?.scrollIntoView({ behavior: "smooth" });
  };

  const toggle = (filter: Filter) =>
    setFilters((current) => {
      const next = new Set(current);
      if (!next.delete(filter)) next.add(filter);
      return next;
    });

  const reset = () => {
    setQuery("");
    setFilters(new Set());
    choose(ALL);
  };

  const tabs = [
    { slug: ALL, title: "All", count: total },
    ...filtered.map(({ slug, title, items }) => ({ slug, title, count: items.length })),
  ];

  return (
    <div id="browse" className="scroll-mt-0">
      <div
        ref={toolbar}
        className="sticky top-0 z-30 -mx-4 border-b border-line bg-canvas/80 px-4 py-3 backdrop-blur-xl backdrop-saturate-150 sm:-mx-6 sm:px-6"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <nav
            aria-label="Categories"
            className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((tab) => {
              const selected = active === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => choose(tab.slug)}
                  className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition ${
                    selected
                      ? "bg-ink text-canvas shadow-sm"
                      : "text-muted hover:bg-ink/5 hover:text-ink"
                  }`}
                >
                  {tab.title}
                  <span className={`tabular-nums ${selected ? "opacity-60" : "opacity-50"}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>

          <label className="relative block md:w-64">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.key === "Escape" && setQuery("")}
              placeholder="Search tools"
              autoComplete="off"
              spellCheck={false}
              className="h-9 w-full rounded-full bg-surface pl-9 pr-9 text-sm shadow-sm outline-none ring-1 ring-line transition placeholder:text-muted focus:ring-2 focus:ring-notes [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  input.current?.focus();
                }}
                className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
                aria-label="Clear search"
              >
                <Close className="size-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md px-1.5 font-sans text-[11px] text-muted ring-1 ring-line sm:block">
                /
              </kbd>
            )}
          </label>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {FILTERS.map(({ key, label, Icon }) => {
          const on = filters.has(key);
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(key)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium ring-1 transition [&_svg]:size-3.5 ${
                on
                  ? "bg-notes text-black ring-transparent"
                  : "bg-surface text-muted ring-line hover:text-ink"
              }`}
            >
              <Icon />
              {label}
            </button>
          );
        })}
        {isFiltering && (
          <button
            type="button"
            onClick={reset}
            className="ml-1 text-[13px] font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            Reset
          </button>
        )}
        <p className="ml-auto text-[13px] tabular-nums text-muted" aria-live="polite">
          {isFiltering
            ? `${shown} match${shown === 1 ? "" : "es"}`
            : `${shown} pick${shown === 1 ? "" : "s"}`}
        </p>
      </div>

      {visible.length > 0 ? (
        <div className="mt-8 space-y-16">
          {visible.map((category) => (
            <section key={category.slug} id={category.slug} className="scroll-mt-24" aria-labelledby={`${category.slug}-title`}>
              <div className="flex items-center gap-4">
                <h2
                  id={`${category.slug}-title`}
                  className="font-display text-2xl font-semibold tracking-tight sm:text-[28px]"
                >
                  {category.title}
                </h2>
                <span className="rounded-full bg-notes-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-notes-ink">
                  {category.items.length}
                </span>
                <div aria-hidden className="perforated flex-1" />
              </div>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {category.items.map((item) => (
                  <li key={item.slug}>
                    <Card item={item} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="mx-auto mt-16 flex max-w-sm flex-col items-center text-center">
          <div aria-hidden className="w-28 overflow-hidden rounded-2xl bg-surface shadow-lg ring-1 ring-line">
            <div className="h-6 bg-notes" />
            <div className="perforated mx-2 mt-1" />
            <div className="ruled h-16" />
          </div>
          <p className="mt-6 font-display text-xl font-semibold tracking-tight">A blank page</p>
          <p className="mt-2 text-muted">
            Nothing matches
            {deferredQuery.trim() ? <> “{deferredQuery.trim()}”</> : " these filters"}. Know a tool that
            should be here?
          </p>
          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={reset}
              className="h-9 rounded-full bg-surface px-4 text-sm font-medium ring-1 ring-line hover:text-ink"
            >
              Clear filters
            </button>
            <a
              href={suggestUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-sm font-medium text-canvas hover:opacity-90"
            >
              Suggest it
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
