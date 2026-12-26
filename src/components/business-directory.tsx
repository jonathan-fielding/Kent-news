"use client";
import { useMemo, useState } from "react";
import { kindName } from "@/lib/business";
import { plural } from "@/lib/format";
import type { SavedRating } from "@/lib/ratings";
import { HygieneRows } from "./hygiene-list";

/** Rows shown at first, and added by each "Show more". */
const BATCH = 50;

/** Expects items in the order to list them. */
export function BusinessDirectory({ town, items }: { town?: string; items: SavedRating[] }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [limit, setLimit] = useState(BATCH);
  const kinds = useMemo(() => [...Map.groupBy(items, (b) => b.kind)].map(([name, all]) => [name, all.length] as const)
    .sort(([a], [b]) => a.localeCompare(b)), [items]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((b) => (!kind || b.kind === kind) && `${b.business} ${b.locality}`.toLowerCase().includes(q));
  }, [items, query, kind]);
  const shown = matches.slice(0, limit);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="grid max-w-full gap-1 text-base font-medium">
          Name or postcode area
          <input
            type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(BATCH); }}
            className="h-11 w-72 max-w-full border border-soft bg-paper px-3 text-base font-normal"
          />
        </label>
        <label className="grid max-w-full gap-1 text-base font-medium">
          Type of business
          <select
            value={kind} onChange={(e) => { setKind(e.target.value); setLimit(BATCH); }}
            className="h-11 max-w-full border border-soft bg-paper px-3 text-base font-normal"
          >
            <option value="">All types</option>
            {kinds.map(([name, count]) => <option key={name} value={name}>{kindName(name)} ({count})</option>)}
          </select>
        </label>
      </div>
      <p role="status" className="mb-4 text-base text-soft">Showing {shown.length.toLocaleString("en-GB")} of {plural(matches.length, "business", "businesses")}, A to Z</p>
      {shown.length ? <HygieneRows town={town} items={shown} /> : <p>No businesses match. Try a shorter search or all types.</p>}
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
