import { sourceOf, type Area } from "../config";
import { getJson } from "../http";
import type { FloodItem } from "../types";

export type FloodResponse = {
  items: {
    "@id": string;
    description: string;
    severity: string;
    severityLevel: number;
    timeRaised: string;
    timeMessageChanged?: string;
    floodAreaID?: string;
    floodArea?: { riverOrSea?: string };
  }[];
};

export function parseFloods(area: Area, data: FloodResponse): FloodItem[] {
  const { licence } = sourceOf("ea-floods", area);
  return data.items.map((f) => {
    const water = f.floodArea?.riverOrSea ?? "";
    const text = `${f.description} ${water}`.toLowerCase();
    return {
      id: `flood:${f["@id"]}`,
      source: "ea-floods" as const,
      area: area.slug,
      type: "flood" as const,
      date: new Date(f.timeMessageChanged ?? f.timeRaised).toISOString(),
      title: f.description,
      link: f.floodAreaID
        ? `https://check-for-flooding.service.gov.uk/target-area/${encodeURIComponent(f.floodAreaID)}`
        : "https://check-for-flooding.service.gov.uk/",
      licence,
      details: {
        level: f.severityLevel,
        severity: f.severity,
        water,
        local: area.floodTerms.some((term) => new RegExp(`\\b${term}\\b`).test(text)),
      },
    };
  }).sort((a, b) =>
    a.details.level - b.details.level ||
    Number(b.details.local) - Number(a.details.local) ||
    b.date.localeCompare(a.date));
}

export const collectFloods = async (area: Area) => ({
  items: parseFloods(area, await getJson<FloodResponse>(
    `https://environment.data.gov.uk/flood-monitoring/id/floods?county=${encodeURIComponent(area.county)}`,
  )),
});
