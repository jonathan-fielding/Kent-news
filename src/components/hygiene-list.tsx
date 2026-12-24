"use client";
import { useMemo, useState } from "react";
import { shortDate } from "@/lib/format";
import type { RatingChange } from "@/lib/ratings";
import type { HygieneItem } from "@/lib/types";
import { Rating } from "./ui";

const filters = [
  ["all", "All ratings", () => true],
  ["top", "Rated 5", (r: number) => r === 5],
  ["mid", "Rated 3 or 4", (r: number) => r === 3 || r === 4],
  ["low", "Rated 2 or below", (r: number) => r <= 2],
] as const;

export function HygieneRows({ items }: { items: HygieneItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((h) => (
        <li key={h.id} className="flex gap-4 py-3 first:pt-0">
          <Rating value={h.details.rating} />
          <div className="min-w-0">
            <a href={h.link} className="leading-snug font-semibold underline-offset-4 hover:underline">{h.details.business}</a>
            <p className="text-base text-soft">
              {[h.details.kind.replaceAll("/", ", "), h.details.locality, `inspected ${shortDate(h.date)}`].filter(Boolean).join(" · ")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function RatingChanges({ changes }: { changes: RatingChange[] }) {
  return (
    <ul className="divide-y divide-line">
      {changes.map((c) => (
        <li key={c.id} className="flex gap-4 py-3 first:pt-0">
          <Rating value={c.rating} />
          <div className="min-w-0">
            <a href={`https://ratings.food.gov.uk/business/${c.id}`} className="leading-snug font-semibold underline-offset-4 hover:underline">{c.business}</a>
            <p className="text-base text-soft">
              {[`${Number(c.rating) > Number(c.previousRating) ? "Up" : "Down"} from ${c.previousRating}`, c.locality, `inspected ${shortDate(c.date)}`].filter(Boolean).join(" · ")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function HygieneExplorer({ items }: { items: HygieneItem[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number][0]>("all");
  const shown = useMemo(() => {
    const test = filters.find(([id]) => id === filter)![2];
    const q = query.trim().toLowerCase();
    return items.filter((h) =>
      test(Number(h.details.rating)) &&
      `${h.details.business} ${h.details.kind} ${h.details.locality}`.toLowerCase().includes(q));
  }, [items, query, filter]);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="grid gap-1 text-base font-medium">
          Name, type or postcode area
          <input
            type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            className="h-11 w-72 max-w-full border border-soft bg-paper px-3 text-base font-normal"
          />
        </label>
        <div role="group" aria-label="Filter by rating" className="flex flex-wrap gap-2">
          {filters.map(([id, label]) => (
            <button
              key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
              className="h-11 cursor-pointer border border-soft px-4 text-base font-medium hover:bg-wash aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="mb-4 text-base text-soft">Showing {shown.length} of the {items.length} most recent inspections</p>
      {shown.length ? <HygieneRows items={shown} /> : <p>No recent inspections match. Try a shorter search or all ratings.</p>}
    </>
  );
}
