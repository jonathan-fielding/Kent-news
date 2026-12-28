import "server-only";
import { cacheLife } from "next/cache";
import { readArchive } from "./archive";
import { readArticles } from "./articles";
import { collectClosures } from "./collectors/closures";
import { collectCommittees } from "./collectors/committees";
import { collectFloods } from "./collectors/floods";
import { collectHygiene, savedHygiene } from "./collectors/hygiene";
import { collectCrime } from "./collectors/police";
import { collectRivers } from "./collectors/rivers";
import { areas, type Area } from "./config";
import type { Application } from "./planning";
import { readApplications, readNearby } from "./planning-store";
import { readCollisionYears, readCrimeMonths, readNotices, summariseRivers } from "./history";
import { readInspections, readRatingChanges } from "./ratings";
import { sampleClosures, sampleCrime, sampleFloods, sampleHygiene, sampleMeetings, sampleRivers } from "./sample";
import type { Item, MeetingItem, SourceId, SourceResult } from "./types";

const HOUR = 3600;

type Collected<T extends Item> = { items: T[]; counts?: Record<string, number> };

/** Call only inside a "use cache" function: it sets that function's lifetime. */
async function load<T extends Item>(
  area: Area, source: SourceId, revalidate: number, collect: (area: Area) => Promise<Collected<T>>, sample: (area: Area) => T[],
  /** Real items saved earlier, preferred to showing nothing. */
  saved?: (area: Area) => Promise<Collected<T> | null>,
): Promise<SourceResult<T>> {
  const checkedAt = new Date().toISOString();
  try {
    const collected = await collect(area);
    cacheLife({ stale: 300, revalidate, expire: Math.max(revalidate * 4, HOUR) });
    return { source, area, status: "live", checkedAt, ...collected };
  } catch (error) {
    console.warn(`[${source}] ${error instanceof Error ? error.message : error}`);
    // Try a failed source again soon, whatever its usual schedule.
    cacheLife({ stale: 300, revalidate: 300, expire: HOUR });
    const fallback = await saved?.(area);
    if (fallback) return { source, area, status: "saved", checkedAt, ...fallback };
    return process.env.SAMPLE_DATA === "fallback"
      ? { source, area, status: "sample", checkedAt, items: sample(area) }
      : { source, area, status: "unavailable", checkedAt, items: [] };
  }
}

export async function getMeetings(area: Area) {
  "use cache";
  return load(area, area.committees.source, HOUR, (a) => collectCommittees(a), sampleMeetings);
}
/** Saved papers. They only change when a new commit deploys. */
export async function getMeetingArchive(area: Area) {
  "use cache";
  cacheLife("max");
  return readArchive<MeetingItem>(area, "council");
}
export async function getFloods(area: Area) {
  "use cache";
  return load(area, "ea-floods", 900, collectFloods, sampleFloods);
}
export async function getRivers(area: Area) {
  "use cache";
  return load(area, "ea-rivers", 900, collectRivers, sampleRivers);
}
export async function getHygiene(area: Area) {
  "use cache";
  return load(area, "food-hygiene", 24 * HOUR, collectHygiene, sampleHygiene, savedHygiene);
}
/** Saved history. It only changes when a new commit deploys. */
export async function getCrimeMonths(area: Area) {
  "use cache";
  cacheLife("max");
  return readCrimeMonths(area);
}
export async function getCollisionYears(area: Area) {
  "use cache";
  cacheLife("max");
  return readCollisionYears(area);
}
export async function getRiverHistory(area: Area) {
  "use cache";
  cacheLife("max");
  return summariseRivers(area);
}
export async function getNotices(area: Area) {
  "use cache";
  cacheLife("max");
  return readNotices(area);
}
/** Saved rating changes. They only change when a new commit deploys. */
export async function getRatingChanges(area: Area) {
  "use cache";
  cacheLife("max");
  return readRatingChanges(area);
}
export async function getInspections(area: Area) {
  "use cache";
  cacheLife("max");
  return readInspections(area);
}
/** Saved applications. They only change when a new commit deploys. */
export async function getPlanning(area: Area) {
  "use cache";
  cacheLife("max");
  return readApplications(area);
}
export async function getNearby(area: Area, application: Application) {
  "use cache";
  cacheLife("max");
  return readNearby(area, application);
}
/** Written when data is collected, so they only change when a new commit deploys. */
export async function getArticles() {
  "use cache";
  cacheLife("max");
  return readArticles();
}
export async function getCrime(area: Area) {
  "use cache";
  return load(area, "police-data", 24 * HOUR, collectCrime, sampleCrime);
}

/** One check covers every town: it is about 14 MB and 4 of the 10 calls allowed a minute. */
async function getAllClosures() {
  "use cache";
  const all = collectClosures(areas);
  return Promise.all(areas.map((area) =>
    load(area, "road-closures", HOUR, async () => ({ items: (await all).get(area.slug) ?? [] }), sampleClosures)));
}
/** Not in getAll, so only the Roads page makes the check. */
export const getClosures = async (area: Area) => (await getAllClosures()).find((r) => r.area.slug === area.slug)!;

export async function getAll(area: Area) {
  const [meetings, floods, rivers, hygiene, crime] = await Promise.all([getMeetings(area), getFloods(area), getRivers(area), getHygiene(area), getCrime(area)]);
  return { meetings, floods, rivers, hygiene, crime };
}

export async function getNow() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: HOUR });
  return new Date().toISOString();
}
