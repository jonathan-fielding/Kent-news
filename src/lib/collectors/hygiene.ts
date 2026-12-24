import { area, sources } from "../config";
import { getJson } from "../http";
import type { HygieneItem } from "../types";

const API = "https://api.ratings.food.gov.uk";
const headers = { "x-api-version": "2", accept: "application/json" };
/** Enough for the page. The full list of over a thousand places is saved in data/ instead. */
const KEEP = 60;

export type Establishments = {
  establishments: {
    FHRSID: number;
    BusinessName: string;
    BusinessType: string;
    RatingValue: string;
    RatingDate: string | null;
    PostCode: string | null;
  }[];
};

export function parseHygiene(data: Establishments, now: Date): HygieneItem[] {
  return data.establishments
    .filter((e) => {
      const time = e.RatingDate ? Date.parse(e.RatingDate) : NaN;
      // Only real scores: "Exempt" and "AwaitingInspection" are not news.
      return /^[0-5]$/.test(e.RatingValue) && time <= now.getTime();
    })
    .map((e) => ({
      id: `hygiene:${e.FHRSID}`,
      source: "food-hygiene" as const,
      area: area.slug,
      type: "hygiene" as const,
      date: e.RatingDate!,
      title: `${e.BusinessName} rated ${e.RatingValue} out of 5`,
      link: `https://ratings.food.gov.uk/business/${e.FHRSID}`,
      licence: sources["food-hygiene"].licence,
      details: {
        business: e.BusinessName,
        kind: e.BusinessType,
        // Postcode district only. Some businesses are run from home.
        locality: e.PostCode?.trim().split(/\s+/)[0] ?? "",
        rating: e.RatingValue,
      },
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Every rated business in the borough, newest inspection first. */
export async function collectAllHygiene() {
  const { authorities } = await getJson<{ authorities: { LocalAuthorityId: number; Name: string }[] }>(
    `${API}/Authorities/basic`, headers);
  const authority = authorities.find((a) => a.Name === area.hygieneAuthority);
  if (!authority) throw new Error(`No hygiene authority called ${area.hygieneAuthority}`);
  const data = await getJson<Establishments>(
    `${API}/Establishments?localAuthorityId=${authority.LocalAuthorityId}&pageNumber=1&pageSize=5000`, headers);
  const counts: Record<string, number> = {};
  for (const e of data.establishments)
    if (/^[0-5]$/.test(e.RatingValue)) counts[e.RatingValue] = (counts[e.RatingValue] ?? 0) + 1;
  return { items: parseHygiene(data, new Date()), counts };
}

export async function collectHygiene() {
  const { items, counts } = await collectAllHygiene();
  return { items: items.slice(0, KEEP), counts };
}
