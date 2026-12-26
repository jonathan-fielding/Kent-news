"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { businessPath, kindName } from "@/lib/business";
import { plural, shortDateYear } from "@/lib/format";
import type { RatingChange, SavedRating } from "@/lib/ratings";
import { Rating } from "./ui";

const filters = [
  ["all", "All ratings", () => true],
  ["top", "Rated 5", (r: number) => r === 5],
  ["mid", "Rated 3 or 4", (r: number) => r === 3 || r === 4],
  ["low", "Rated 2 or below", (r: number) => r <= 2],
] as const;

/** Rows shown at first, and added by each "Show more". */
const BATCH = 50;

export function HygieneRows({ town, items }: { town?: string; items: SavedRating[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((h) => (
        <li key={h.id} className="flex gap-4 py-3 first:pt-0">
          <Rating value={h.rating} />
          <div className="min-w-0">
            <Link href={businessPath(h.town ?? town!, h)} className="leading-snug font-semibold underline-offset-4 hover:underline">{h.business}</Link>
            <p className="text-base text-soft">
              {[kindName(h.kind), h.locality, `inspected ${shortDateYear(h.date)}`].filter(Boolean).join(" · ")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function RatingChanges({ town, changes }: { town?: string; changes: RatingChange[] }) {
  return (
    <ul className="divide-y divide-line">
      {changes.map((c) => (
        <li key={c.id} className="flex gap-4 py-3 first:pt-0">
          <Rating value={c.rating} />
          <div className="min-w-0">
            <Link href={businessPath(c.town ?? town!, c)} className="leading-snug font-semibold underline-offset-4 hover:underline">{c.business}</Link>
            <p className="text-base text-soft">
              {[`${Number(c.rating) > Number(c.previousRating) ? "Up" : "Down"} from ${c.previousRating}`, c.locality, `inspected ${shortDateYear(c.date)}`].filter(Boolean).join(" · ")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function HygieneExplorer({ town, items }: { town?: string; items: SavedRating[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number][0]>("all");
  const [limit, setLimit] = useState(BATCH);
  const matches = useMemo(() => {
    const test = filters.find(([id]) => id === filter)![2];
    const q = query.trim().toLowerCase();
    return items.filter((h) =>
      test(Number(h.rating)) &&
      `${h.business} ${h.kind} ${h.locality}`.toLowerCase().includes(q));
  }, [items, query, filter]);

  const shown = matches.slice(0, limit);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="grid gap-1 text-base font-medium">
          Name, type or postcode area
          <input
            type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(BATCH); }}
            className="h-11 w-72 max-w-full border border-soft bg-paper px-3 text-base font-normal"
          />
        </label>
        <div role="group" aria-label="Filter by rating" className="flex flex-wrap gap-2">
          {filters.map(([id, label]) => (
            <button
              key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setLimit(BATCH); }}
              className="h-11 cursor-pointer border border-soft px-4 text-base font-medium hover:bg-wash aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="mb-4 text-base text-soft">Showing {shown.length.toLocaleString("en-GB")} of {plural(matches.length, "business", "businesses")}, most recently inspected first</p>
      {shown.length ? <HygieneRows town={town} items={shown} /> : <p>No businesses match. Try a shorter search or all ratings.</p>}
      {shown.length < matches.length && (
        <button
          type="button" onClick={() => setLimit(limit + BATCH)}
          className="mt-6 h-11 cursor-pointer border border-soft px-4 text-base font-medium hover:bg-wash"
        >
          Show more
        </button>
      )}
    </>
  );
}
