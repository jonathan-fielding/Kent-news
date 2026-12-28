import { sourceOf, type Area } from "../config";
import { getJson } from "../http";
import type { CrimeItem } from "../types";

const API = "https://data.police.uk/api";
type Crime = { category: string };

export function previousMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
}

/** Totals only. We never publish individual crimes or their locations. */
export function summariseCrimes(area: Area, month: string, crimes: Crime[], names: Map<string, string>, previousTotal: number | null): CrimeItem {
  const counts = new Map<string, number>();
  for (const c of crimes) counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
  return {
    id: `crime:${area.slug}:${month}`,
    source: "police-data",
    area: area.slug,
    type: "crime",
    date: `${month}-01`,
    title: `${crimes.length.toLocaleString("en-GB")} crimes and anti-social incidents near ${area.name} ${area.centre}`,
    link: "https://www.police.uk/pu/your-area/kent-police/",
    licence: sourceOf("police-data", area).licence,
    details: {
      month,
      total: crimes.length,
      previousTotal,
      categories: [...counts]
        .map(([id, count]) => ({ name: names.get(id) ?? id, count }))
        .sort((a, b) => b.count - a.count),
    },
  };
}

const crimesIn = (area: Area, month: string) =>
  getJson<Crime[]>(`${API}/crimes-street/all-crime?lat=${area.lat}&lng=${area.lng}&date=${month}`, undefined, 30_000);
const categoryNames = async (month: string) =>
  new Map((await getJson<{ url: string; name: string }[]>(`${API}/crime-categories?date=${month}`)).map((c) => [c.url, c.name]));

export type CrimeMonth = {
  month: string;
  total: number;
  categories: { name: string; count: number }[];
  /** The day the police published the figures, as YYYY-MM-DD. */
  released?: string;
};

/** The API gives no publishing date, but each month's download is stamped with the day it was made. */
export async function crimeReleased(month: string): Promise<string | undefined> {
  const response = await fetch(`https://data.police.uk/data/archive/${month}.zip`, { method: "HEAD", signal: AbortSignal.timeout(30_000) });
  const stamp = new Date(response.headers.get("last-modified") ?? "");
  return response.ok && !Number.isNaN(stamp.getTime()) ? stamp.toISOString().slice(0, 10) : undefined;
}

/** Published months we have not saved, plus the newest three, because totals can be revised. */
export async function collectCrimeMonths(area: Area, saved: Set<string>): Promise<CrimeMonth[]> {
  const published = (await getJson<{ date: string }[]>(`${API}/crimes-street-dates`)).map((d) => d.date).sort().reverse();
  if (!published.length) throw new Error("No crime months are published");
  const names = await categoryNames(published[0]);
  const months: CrimeMonth[] = [];
  for (const month of published.filter((m, i) => i < 3 || !saved.has(m))) {
    const { total, categories } = summariseCrimes(area, month, await crimesIn(area, month), names, null).details;
    // An empty month means the force sent no figures, not that there was no crime.
    if (total) months.push({ month, total, categories });
  }
  return months;
}

export async function collectCrime(area: Area): Promise<{ items: CrimeItem[] }> {
  const { date } = await getJson<{ date: string }>(`${API}/crime-last-updated`);
  const month = date.slice(0, 7);
  const [crimes, before, names] = await Promise.all([
    crimesIn(area, month),
    crimesIn(area, previousMonth(month)).catch(() => null),
    categoryNames(month),
  ]);
  return { items: [summariseCrimes(area, month, crimes, names, before?.length ?? null)] };
}
