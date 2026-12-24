import { area, sources } from "../config";
import { getJson } from "../http";
import type { CrimeItem } from "../types";

const API = "https://data.police.uk/api";
type Crime = { category: string };

export function previousMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
}

/** Totals only. We never publish individual crimes or their locations. */
export function summariseCrimes(month: string, crimes: Crime[], names: Map<string, string>, previousTotal: number | null): CrimeItem {
  const counts = new Map<string, number>();
  for (const c of crimes) counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
  return {
    id: `crime:${area.slug}:${month}`,
    source: "police-data",
    area: area.slug,
    type: "crime",
    date: `${month}-01`,
    title: `${crimes.length.toLocaleString("en-GB")} crimes and anti-social incidents near ${area.name} town centre`,
    link: "https://www.police.uk/pu/your-area/kent-police/",
    licence: sources["police-data"].licence,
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

export async function collectCrime(): Promise<{ items: CrimeItem[] }> {
  const { date } = await getJson<{ date: string }>(`${API}/crime-last-updated`);
  const month = date.slice(0, 7);
  const crimesIn = (m: string) =>
    getJson<Crime[]>(`${API}/crimes-street/all-crime?lat=${area.lat}&lng=${area.lng}&date=${m}`);
  const [crimes, before, categories] = await Promise.all([
    crimesIn(month),
    crimesIn(previousMonth(month)).catch(() => null),
    getJson<{ url: string; name: string }[]>(`${API}/crime-categories?date=${month}`),
  ]);
  return { items: [summariseCrimes(month, crimes, new Map(categories.map((c) => [c.url, c.name])), before?.length ?? null)] };
}
