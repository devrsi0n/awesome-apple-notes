import Image from "next/image";
import type { ItemView } from "@/lib/site";
import { ArrowUpRight, Code, Gift, Laptop, Phone } from "./icons";

export function Card({ item }: { item: ItemView }) {
  return (
    <article className="group relative flex h-full flex-col rounded-[22px] bg-surface p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_10px_30px_-18px_rgb(0_0_0/0.25)] ring-1 ring-line transition duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_2px_4px_rgb(0_0_0/0.04),0_28px_50px_-24px_rgb(0_0_0/0.35)]">
      <div className="relative aspect-[1200/630] overflow-hidden rounded-[15px] bg-canvas ring-1 ring-line">
        {item.preview ? (
          <Image
            src={item.preview}
            alt=""
            fill
            sizes="(min-width: 1152px) 368px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
            className="object-cover object-top transition duration-700 ease-out group-hover:scale-[1.035]"
          />
        ) : (
          <NotePlaceholder name={item.name} />
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <div className="flex items-center gap-3">
          <SiteIcon item={item} />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[17px] font-semibold leading-snug tracking-tight">
              <a
                href={item.url}
                target="_blank"
                rel="noopener"
                className="outline-none after:absolute after:inset-0 after:rounded-[22px] focus-visible:after:ring-2 focus-visible:after:ring-notes"
              >
                {item.name}
              </a>
            </h3>
            <p className="truncate text-[13px] text-muted">{item.host}</p>
          </div>
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-full bg-canvas text-muted transition duration-300 group-hover:rotate-45 group-hover:bg-notes group-hover:text-black"
          >
            <ArrowUpRight />
          </span>
        </div>

        {item.description && (
          <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted">
            {item.description}
          </p>
        )}

        <Badges item={item} />
      </div>
    </article>
  );
}

function SiteIcon({ item }: { item: ItemView }) {
  if (item.icon) {
    return (
      <Image
        src={item.icon}
        alt=""
        width={36}
        height={36}
        className="size-9 shrink-0 rounded-[10px] bg-white object-contain ring-1 ring-line"
      />
    );
  }
  return (
    <span
      aria-hidden
      className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-notes-soft font-display text-base font-semibold text-notes-ink ring-1 ring-line"
    >
      {item.name.charAt(0).toUpperCase()}
    </span>
  );
}

const chip =
  "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-medium [&_svg]:size-3.5";

function Badges({ item }: { item: ItemView }) {
  if (!item.free && !item.openSource && item.platforms.length === 0) return null;
  return (
    <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
      {item.free && (
        <li className={`${chip} bg-emerald-500/10 text-emerald-700 dark:text-emerald-300`}>
          <Gift /> Free
        </li>
      )}
      {item.openSource && (
        <li>
          {item.repo ? (
            <a
              href={item.repo}
              target="_blank"
              rel="noopener"
              className={`${chip} relative z-10 bg-violet-500/10 text-violet-700 transition hover:bg-violet-500/20 dark:text-violet-300`}
            >
              <Code /> Open source
            </a>
          ) : (
            <span className={`${chip} bg-violet-500/10 text-violet-700 dark:text-violet-300`}>
              <Code /> Open source
            </span>
          )}
        </li>
      )}
      {item.platforms.map((platform) => (
        <li key={platform} className={`${chip} bg-canvas text-muted ring-1 ring-line`}>
          {platform === "macOS" ? <Laptop /> : <Phone />} {platform} only
        </li>
      ))}
    </ul>
  );
}

/** Shown until `pnpm previews` has an image for the item: a blank note. */
function NotePlaceholder({ name }: { name: string }) {
  return (
    <div className="absolute inset-0 flex flex-col bg-surface">
      <div className="h-[20%] bg-notes" />
      <div className="perforated mx-4 mt-1.5" />
      <div className="ruled flex flex-1 items-center justify-center px-8">
        <span className="text-balance text-center font-display text-2xl font-semibold tracking-tight">
          {name}
        </span>
      </div>
    </div>
  );
}
