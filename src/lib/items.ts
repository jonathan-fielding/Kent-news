import "server-only";
import { cacheLife } from "next/cache";
import { readArchive } from "./archive";
import { collectClosures } from "./collectors/closures";
import { collectCommittees } from "./collectors/committees";
import { collectFloods } from "./collectors/floods";
import { collectHygiene, savedHygiene } from "./collectors/hygiene";
import { collectCrime } from "./collectors/police";
import { collectRivers } from "./collectors/rivers";
import { readCollisionYears, readCrimeMonths, readNotices, summariseRivers } from "./history";
import { readInspections, readRatingChanges } from "./ratings";
import { sampleClosures, sampleCrime, sampleFloods, sampleHygiene, sampleMeetings, sampleRivers } from "./sample";
import type { Item, MeetingItem, SourceId, SourceResult } from "./types";

const HOUR = 3600;

type Collected<T extends Item> = { items: T[]; counts?: Record<string, number> };

/** Call only inside a "use cache" function: it sets that function's lifetime. */
async function load<T extends Item>(
  source: SourceId, revalidate: number, collect: () => Promise<Collected<T>>, sample: () => T[],
  /** Real items saved earlier, preferred to showing nothing. */
  saved?: () => Promise<Collected<T> | null>,
): Promise<SourceResult<T>> {
  const checkedAt = new Date().toISOString();
  try {
    const collected = await collect();
    cacheLife({ stale: 300, revalidate, expire: Math.max(revalidate * 4, HOUR) });
    return { source, status: "live", checkedAt, ...collected };
  } catch (error) {
    console.warn(`[${source}] ${error instanceof Error ? error.message : error}`);
    // Try a failed source again soon, whatever its usual schedule.
    cacheLife({ stale: 300, revalidate: 300, expire: HOUR });
    const fallback = await saved?.();
    if (fallback) return { source, status: "saved", checkedAt, ...fallback };
    return process.env.SAMPLE_DATA === "fallback"
      ? { source, status: "sample", checkedAt, items: sample() }
      : { source, status: "unavailable", checkedAt, items: [] };
  }
}

export async function getMeetings() {
  "use cache";
  return load("ashford-committees", HOUR, () => collectCommittees(), sampleMeetings);
}
/** Saved papers. They only change when a new commit deploys. */
export async function getMeetingArchive() {
  "use cache";
  cacheLife("max");
  return readArchive<MeetingItem>("council");
}
export async function getFloods() {
  "use cache";
  return load("ea-floods", 900, collectFloods, sampleFloods);
}
export async function getRivers() {
  "use cache";
  return load("ea-rivers", 900, collectRivers, sampleRivers);
}
export async function getHygiene() {
  "use cache";
  return load("food-hygiene", 24 * HOUR, collectHygiene, sampleHygiene, savedHygiene);
}
/** Saved history. It only changes when a new commit deploys. */
export async function getCrimeMonths() {
  "use cache";
  cacheLife("max");
  return readCrimeMonths();
}
export async function getCollisionYears() {
  "use cache";
  cacheLife("max");
  return readCollisionYears();
}
export async function getRiverHistory() {
  "use cache";
  cacheLife("max");
  return summariseRivers();
}
export async function getNotices() {
  "use cache";
  cacheLife("max");
  return readNotices();
}
/** Saved rating changes. They only change when a new commit deploys. */
export async function getRatingChanges() {
  "use cache";
  cacheLife("max");
  return readRatingChanges();
}
export async function getInspections() {
  "use cache";
  cacheLife("max");
  return readInspections();
}
export async function getCrime() {
  "use cache";
  return load("police-data", 24 * HOUR, collectCrime, sampleCrime);
}

/** Not in getAll: each check is about 14 MB and 4 of the 10 calls allowed a minute, so only the Roads page makes it. */
export async function getClosures() {
  "use cache";
  return load("road-closures", HOUR, () => collectClosures(), sampleClosures);
}

export async function getAll() {
  const [meetings, floods, rivers, hygiene, crime] = await Promise.all([getMeetings(), getFloods(), getRivers(), getHygiene(), getCrime()]);
  return { meetings, floods, rivers, hygiene, crime };
}

export async function getNow() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: HOUR });
  return new Date().toISOString();
}
