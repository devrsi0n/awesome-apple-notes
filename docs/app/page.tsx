import Image from "next/image";
import { Directory } from "@/components/directory";
import { ArrowDown, GitHub, Pencil } from "@/components/icons";
import { EDIT_README_URL, REPO_URL, getAwesome, type ItemView } from "@/lib/site";

/**
 * Hand-picked previews for the hero margins (top left, top right, bottom left,
 * bottom right). Only use images that still read well at ~250px wide: no
 * GitHub cards or mostly blank page screenshots. Missing slugs are skipped.
 */
const SHOWCASE = ["quotion", "alto", "raycast-apple-notes", "pronotes"];

export default function Home() {
  const awesome = getAwesome();
  const items = awesome.categories.flatMap((category) => category.items);
  // "Awesome Apple Notes" → highlight what comes after "Awesome".
  const [, lead = "", subject = awesome.title] = awesome.title.match(/^(awesome)\s+(.+)$/i) ?? [];
  const showcase = SHOWCASE.map((slug) => items.find((item) => item.slug === slug)).filter(
    (item): item is ItemView => Boolean(item?.preview),
  );

  const stats = [
    { label: "Picks", value: awesome.count },
    { label: "Categories", value: awesome.categories.length },
    { label: "Free", value: items.filter((item) => item.free).length },
    { label: "Open source", value: items.filter((item) => item.openSource).length },
  ];

  return (
    <>
      <header className="relative z-40 mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <a href="/" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
          <Image src="/notes-app-icon.png" alt="" width={28} height={28} className="size-7" />
          {awesome.title}
        </a>
        <nav className="flex items-center gap-1.5 text-sm font-medium">
          <a
            href={EDIT_README_URL}
            target="_blank"
            rel="noopener"
            className="hidden h-9 items-center rounded-full px-3.5 text-muted transition hover:bg-ink/5 hover:text-ink sm:inline-flex"
          >
            Submit a tool
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-surface px-3.5 shadow-sm ring-1 ring-line transition hover:ring-ink/20"
          >
            <GitHub className="size-4" />
            Star<span className="-ml-1 hidden sm:inline">on GitHub</span>
          </a>
        </nav>
      </header>

      <main>
        <section className="relative isolate -mt-[68px] overflow-hidden pt-[68px]">
          <div
            aria-hidden
            className="ruled absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_0%,black_35%,transparent_75%)]"
          />
          <Showcase items={showcase} />

          <div className="mx-auto max-w-3xl px-6 pb-20 pt-12 text-center sm:pb-24 sm:pt-20">
            <Image
              src="/notes-app-icon.png"
              alt=""
              width={200}
              height={200}
              preload
              className="mx-auto size-24 -rotate-6 animate-rise drop-shadow-[0_18px_28px_rgb(0_0_0/0.2)] sm:size-28"
            />
            <h1 className="mt-8 animate-rise text-balance font-display text-[44px] font-bold leading-[1.02] tracking-[-0.04em] [animation-delay:60ms] sm:text-7xl">
              {lead && <>{lead} </>}
              <span className="marker">{subject}</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl animate-rise text-pretty text-lg leading-relaxed text-muted [animation-delay:120ms] sm:text-xl">
              {awesome.description}
            </p>
            <div className="mt-9 flex animate-rise flex-wrap items-center justify-center gap-3 [animation-delay:180ms]">
              <a
                href="#browse"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-medium text-canvas shadow-sm transition hover:opacity-90"
              >
                Browse {awesome.count} picks
                <ArrowDown className="size-4" />
              </a>
              <a
                href={EDIT_README_URL}
                target="_blank"
                rel="noopener"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 text-[15px] font-medium shadow-sm ring-1 ring-line transition hover:ring-ink/20"
              >
                <Pencil className="size-4" />
                Suggest a tool
              </a>
            </div>

            <dl className="mx-auto mt-14 grid max-w-lg animate-rise grid-cols-4 [animation-delay:240ms]">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`flex flex-col-reverse justify-end px-2 ${index > 0 ? "border-l border-line" : ""}`}
                >
                  <dt className="mt-1 text-xs text-muted sm:text-[13px]">{stat.label}</dt>
                  <dd className="font-display text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Directory categories={awesome.categories} suggestUrl={EDIT_README_URL} />
        </div>

        <section className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6">
          <div className="overflow-hidden rounded-[28px] bg-surface shadow-[0_30px_60px_-30px_rgb(0_0_0/0.3)] ring-1 ring-line">
            <div className="h-14 bg-notes sm:h-16" />
            <div className="perforated mx-6 mt-2" />
            <div className="grid items-center gap-8 px-6 py-12 sm:px-14 sm:py-16 md:grid-cols-[1fr_auto]">
              <div>
                <h2 className="text-balance font-display text-3xl font-bold tracking-tight sm:text-[40px] sm:leading-tight">
                  Know something awesome?
                </h2>
                <p className="mt-3 max-w-xl text-pretty text-lg leading-relaxed text-muted">
                  This whole site is built from one README. Add a line to it and your favorite Apple
                  Notes tool shows up here.
                </p>
              </div>
              <a
                href={EDIT_README_URL}
                target="_blank"
                rel="noopener"
                className="inline-flex h-12 items-center justify-center gap-2 justify-self-start rounded-full bg-ink px-6 text-[15px] font-medium text-canvas shadow-sm transition hover:opacity-90"
              >
                <Pencil className="size-4" />
                Edit README.md
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-8 text-[13px] text-muted sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <p>MIT License</p>
              <span aria-hidden>·</span>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 transition hover:text-ink"
              >
                <GitHub className="size-3.5" />
                GitHub
              </a>
            </div>
            <p>Not affiliated with Apple Inc.</p>
          </div>
          <div className="mt-8 flex justify-center">
            <a
              href="https://layerwise.app"
              target="_blank"
              rel="noopener"
              className="opacity-90 transition hover:opacity-100"
            >
              <img
                src="https://layerwise.app/powered-by.png"
                alt="Powered by Layerwise"
                width={174}
                height={28}
                loading="lazy"
                className="h-7 w-auto"
              />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

/** Preview cards drifting in the hero margins on wide screens. */
function Showcase({ items }: { items: ItemView[] }) {
  const slots = [
    "left-[-3rem] top-28 w-60 [--tilt:-7deg] 2xl:left-0 2xl:w-72",
    "right-[-3rem] top-20 w-60 [--tilt:6deg] [animation-delay:-2s] 2xl:right-0 2xl:w-72",
    "left-8 top-[23rem] w-52 [--tilt:4deg] [animation-delay:-4s] 2xl:left-20 2xl:w-60",
    "right-8 top-[22rem] w-52 [--tilt:-4deg] [animation-delay:-1s] 2xl:right-20 2xl:w-60",
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden xl:block">
      {items.map((item, index) => (
        <div
          key={item.slug}
          style={{ rotate: "var(--tilt)" }}
          className={`absolute animate-float overflow-hidden rounded-2xl bg-surface p-1.5 shadow-[0_24px_48px_-20px_rgb(0_0_0/0.35)] ring-1 ring-line ${slots[index]}`}
        >
          <Image
            src={item.preview!}
            alt=""
            width={1200}
            height={630}
            sizes="288px"
            className="rounded-[11px]"
          />
        </div>
      ))}
    </div>
  );
}
