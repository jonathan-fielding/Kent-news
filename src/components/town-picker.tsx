"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

const item = "block px-4 py-2 hover:bg-wash aria-[current=true]:font-bold";

/** The town's name, which opens a list of the others and the whole county. Built on <details>, so it works before scripts load. */
export function TownPicker({ towns, county, current }: { towns: { slug: string; name: string }[]; county: string; current?: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  // Stay in the same section. A business belongs to one town, so its page leads to the directory.
  const path = usePathname();
  const section = path.split("/")[2];
  const home = path === "/";
  const all = `All ${county}`;
  const close = () => { if (menu.current) menu.current.open = false; };
  const name = towns.find((t) => t.slug === current)?.name ?? (home ? all : undefined);
  return (
    <details
      ref={menu} className="group relative"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        close();
        menu.current?.querySelector("summary")?.focus();
      }}
    >
      <summary className="flex cursor-pointer list-none items-center gap-1.5 py-1 underline-offset-8 hover:underline [&::-webkit-details-marker]:hidden">
        {name && <span className="sr-only">Change town, now </span>}{name ?? "Pick a town"}
        <svg viewBox="0 0 24 24" className="size-5 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
      </summary>
      {/* Focusable, so a press inside it does not count as leaving. */}
      <ul tabIndex={-1} className="absolute top-full left-0 z-20 min-w-48 border border-line bg-paper py-1 text-lg tracking-normal text-ink shadow-lg">
        <li>
          <Link href="/" onClick={close} aria-current={home ? "true" : undefined} className={item}>{all}</Link>
        </li>
        {towns.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/${t.slug}${current && section ? `/${section}` : ""}`} onClick={close} aria-current={t.slug === current ? "true" : undefined}
              className={item}
            >
              {t.name}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
