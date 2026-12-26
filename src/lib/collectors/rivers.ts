import { sourceOf, type Area } from "../config";
import { getJson } from "../http";
import type { RiverItem } from "../types";

const API = "https://environment.data.gov.uk/flood-monitoring";

type Station = {
  stationReference: string;
  label: string;
  riverName?: string;
  RLOIid?: string;
  stageScale?: { typicalRangeLow?: number; typicalRangeHigh?: number };
};
type Reading = { dateTime: string; value: number; measure: string };

export function toRiver(area: Area, station: Station, reading: Reading | undefined): RiverItem[] {
  const low = station.stageScale?.typicalRangeLow;
  const high = station.stageScale?.typicalRangeHigh;
  if (!reading || !station.riverName || low === undefined || high === undefined) return [];
  const river = station.riverName.replace(/\s+Trib\b.*$/i, "");
  const place = station.label.replace(/\s+(Upstream|River Level)$/i, "").replace(/([a-z])([A-Z])/g, "$1 $2");
  const level = reading.value;
  const source = sourceOf("ea-rivers", area);
  return [{
    id: `river:${station.stationReference}`,
    source: "ea-rivers",
    area: area.slug,
    type: "river",
    date: reading.dateTime,
    title: river === place ? river : `${river} at ${place}`,
    link: station.RLOIid
      ? `https://check-for-flooding.service.gov.uk/station/${station.RLOIid}`
      : source.url,
    licence: source.licence,
    details: {
      river, place, level, typicalLow: low, typicalHigh: high,
      state: level > high ? "Above usual" : level < low ? "Below usual" : "Usual",
    },
  }];
}

async function gauges(area: Area) {
  const { items } = await getJson<{ items: Station[] }>(
    `${API}/id/stations?lat=${area.lat}&long=${area.lng}&dist=10&parameter=level&_view=full`);
  // Boreholes are listed too, under a "river" called Groundwater Level.
  return items.filter((s) => s.riverName && !/^groundwater/i.test(s.riverName) && s.stageScale?.typicalRangeHigh !== undefined);
}

export type RiverDay = { gauge: string; name: string; date: string; low: number; average: number; high: number; readings: number };

/** One row per finished day (UTC). Today is left out until it is over. */
export function summariseDays(area: Area, station: Station, readings: Reading[], today: string): RiverDay[] {
  const days = new Map<string, number[]>();
  let name = station.label;
  for (const r of readings) {
    const [river] = toRiver(area, station, r);
    const date = r.dateTime.slice(0, 10);
    if (!river || !Number.isFinite(r.value) || date >= today) continue;
    name = river.title;
    days.set(date, [...(days.get(date) ?? []), r.value]);
  }
  return [...days].map(([date, values]) => ({
    gauge: station.stationReference, name, date,
    low: Math.min(...values),
    average: Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(3)),
    high: Math.max(...values),
    readings: values.length,
  }));
}

/** The API keeps about a month of readings, so a gauge with nothing saved starts from there. */
export async function collectRiverDays(area: Area, newestSaved: Map<string, string>): Promise<RiverDay[]> {
  const today = new Date().toISOString().slice(0, 10);
  const usable = await gauges(area);
  const results = await Promise.allSettled(usable.map(async (s) => {
    const newest = newestSaved.get(s.stationReference);
    // Go back over the last two saved days, in case readings arrived late.
    const since = new Date((newest ? Date.parse(newest) - 86_400_000 : Date.now() - 28 * 86_400_000)).toISOString().slice(0, 10);
    const { items } = await getJson<{ items: Reading[] }>(
      `${API}/id/stations/${encodeURIComponent(s.stationReference)}/readings?parameter=level&since=${since}T00:00:00Z&_limit=10000`,
      undefined, 90_000);
    return summariseDays(area, s, items.filter((r) => r.measure.endsWith("mASD")), today);
  }));
  results.forEach((r, i) => {
    if (r.status === "rejected") console.warn(`[rivers] ${usable[i].stationReference}: ${r.reason}`);
  });
  if (results.every((r) => r.status === "rejected")) throw new Error("No river gauge answered");
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}

export async function collectRivers(area: Area) {
  const usable = await gauges(area);
  const rivers = await Promise.all(usable.map(async (s) => {
    try {
      const { items } = await getJson<{ items: Reading[] }>(
        `${API}/data/readings?latest&parameter=level&stationReference=${encodeURIComponent(s.stationReference)}`);
      // Typical ranges are on the gauge's own scale (mASD), not above sea level.
      return toRiver(area, s, items.find((r) => r.measure.endsWith("mASD")));
    } catch {
      return []; // One broken gauge should not hide the others.
    }
  }));
  const found = rivers.flat();
  if (!found.length) throw new Error("No river gauge returned a reading");
  return { items: found.sort((a, b) => a.title.localeCompare(b.title)) };
}
