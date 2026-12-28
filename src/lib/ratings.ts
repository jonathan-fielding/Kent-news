import { readRows, writeRows } from "./archive";
import type { Area } from "./config";
import type { HygieneItem } from "./types";

/** `id` is the Food Standards Agency's own number for the business. */
export type SavedRating = {
  id: string; business: string; kind: string; locality: string; date: string; rating: string;
  /** The town's slug, set on pages that list several. Not saved. */
  town?: string;
};
export type RatingChange = SavedRating & {
  previousRating: string;
  previousDate: string;
  /** The day we first saw it. */
  seen?: string;
};

const RATINGS = "hygiene/ratings.json";
const CHANGES = "hygiene/changes.json";

export const readRatings = (area: Area) => readRows<SavedRating>(area, RATINGS);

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
export async function saveRatings(area: Area, items: HygieneItem[]) {
  const before = await readRatings(area);
  const after = items.map(toSaved).sort((a, b) => Number(a.id) - Number(b.id));
  // A half-empty answer must not wipe the saved list.
  if (!after.length || after.length < before.length * 0.8)
    throw new Error(`Only ${after.length} ratings, but ${before.length} are saved. Not saving.`);
  const changes = findChanges(before, after);
  const seen = new Date().toISOString().slice(0, 10);
  if (changes.length) await writeRows(area, CHANGES, [...(await readRows<RatingChange>(area, CHANGES)), ...changes.map((c) => ({ ...c, seen }))]);
  await writeRows(area, RATINGS, after);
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

/** Every new inspection logged, newest first, including those that kept their score. */
export const readInspections = async (area: Area) =>
  (await readRows<RatingChange>(area, CHANGES)).sort((a, b) => b.date.localeCompare(a.date));

export const readRatingChanges = async (area: Area) =>
  currentChanges(await readRows<RatingChange>(area, CHANGES), await readRatings(area));
