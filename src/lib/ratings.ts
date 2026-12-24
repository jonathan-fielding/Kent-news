import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { folder } from "./archive";
import type { HygieneItem } from "./types";

/** `id` is the Food Standards Agency's own number for the business. */
export type SavedRating = { id: string; business: string; kind: string; locality: string; date: string; rating: string };
export type RatingChange = SavedRating & { previousRating: string; previousDate: string };

const RATINGS = "ratings.json";
const CHANGES = "changes.json";

async function read<T>(name: string): Promise<T[]> {
  try {
    return JSON.parse(await readFile(path.join(folder("hygiene"), name), "utf8")) as T[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export const readRatings = () => read<SavedRating>(RATINGS);

/** One row per line, so a commit shows exactly which businesses changed. */
const write = (name: string, rows: object[]) =>
  writeFile(path.join(folder("hygiene"), name), rows.length ? `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n` : "[]\n");

export const toSaved = ({ id, date, details }: HygieneItem): SavedRating => ({
  id: id.replace("hygiene:", ""),
  business: details.business,
  kind: details.kind,
  locality: details.locality,
  date: date.slice(0, 10),
  rating: details.rating,
});

/** New inspections of businesses we already had, including those that kept their score. */
export function findChanges(before: SavedRating[], after: SavedRating[]): RatingChange[] {
  const old = new Map(before.map((r) => [r.id, r]));
  return after.flatMap((r) => {
    const was = old.get(r.id);
    if (!was || (was.rating === r.rating && was.date === r.date)) return [];
    return [{ ...r, previousRating: was.rating, previousDate: was.date }];
  });
}

/** Replaces the saved ratings and logs what changed. */
export async function saveRatings(items: HygieneItem[]) {
  const before = await readRatings();
  const after = items.map(toSaved).sort((a, b) => Number(a.id) - Number(b.id));
  // A half-empty answer must not wipe the saved list.
  if (!after.length || after.length < before.length * 0.8)
    throw new Error(`Only ${after.length} ratings, but ${before.length} are saved. Not saving.`);
  const changes = findChanges(before, after);
  await mkdir(folder("hygiene"), { recursive: true });
  if (changes.length) await write(CHANGES, [...(await read<RatingChange>(CHANGES)), ...changes]);
  await write(RATINGS, after);
  return { total: after.length, changed: changes.length };
}

/** Changes of score that still stand: never an old score, or a business that has left the register. */
export function currentChanges(changes: RatingChange[], ratings: SavedRating[]): RatingChange[] {
  const now = new Map(ratings.map((r) => [r.id, r]));
  const latest = new Map(changes.map((c) => [c.id, c]));
  return [...latest.values()]
    .filter((c) => {
      const r = now.get(c.id);
      return r?.date === c.date && r.rating === c.rating && c.rating !== c.previousRating;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const readRatingChanges = async () =>
  currentChanges(await read<RatingChange>(CHANGES), await readRatings());
