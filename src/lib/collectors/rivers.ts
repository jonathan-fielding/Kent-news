import { area, sources } from "../config";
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

export function toRiver(station: Station, reading: Reading | undefined): RiverItem[] {
  const low = station.stageScale?.typicalRangeLow;
  const high = station.stageScale?.typicalRangeHigh;
  if (!reading || !station.riverName || low === undefined || high === undefined) return [];
  const river = station.riverName.replace(/\s+Trib\b.*$/i, "");
  const place = station.label.replace(/\s+Upstream$/i, "");
  const level = reading.value;
  return [{
    id: `river:${station.stationReference}`,
    source: "ea-rivers",
    area: area.slug,
    type: "river",
    date: reading.dateTime,
    title: river === place ? river : `${river} at ${place}`,
    link: station.RLOIid
      ? `https://check-for-flooding.service.gov.uk/station/${station.RLOIid}`
      : sources["ea-rivers"].url,
    licence: sources["ea-rivers"].licence,
    details: {
      river, place, level, typicalLow: low, typicalHigh: high,
      state: level > high ? "Above usual" : level < low ? "Below usual" : "Usual",
    },
  }];
}

export async function collectRivers() {
  const { items } = await getJson<{ items: Station[] }>(
    `${API}/id/stations?lat=${area.lat}&long=${area.lng}&dist=10&parameter=level&_view=full`);
  const usable = items.filter((s) => s.riverName && s.stageScale?.typicalRangeHigh !== undefined);
  const rivers = await Promise.all(usable.map(async (s) => {
    try {
      const { items } = await getJson<{ items: Reading[] }>(
        `${API}/data/readings?latest&parameter=level&stationReference=${encodeURIComponent(s.stationReference)}`);
      // Typical ranges are on the gauge's own scale (mASD), not above sea level.
      return toRiver(s, items.find((r) => r.measure.endsWith("mASD")));
    } catch {
      return []; // One broken gauge should not hide the others.
    }
  }));
  const found = rivers.flat();
  if (!found.length) throw new Error("No river gauge returned a reading");
  return { items: found.sort((a, b) => a.title.localeCompare(b.title)) };
}
