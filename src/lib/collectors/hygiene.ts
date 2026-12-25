import { sourceOf, type Area } from "../config";
import { getJson } from "../http";
import { readRatings } from "../ratings";
import type { HygieneItem } from "../types";

const API = "https://api.ratings.food.gov.uk";
const headers = { "x-api-version": "2", accept: "application/json" };

export type Establishments = {
  establishments: {
    FHRSID: number;
    BusinessName: string;
    BusinessType: string;
    RatingValue: string;
    RatingDate: string | null;
    PostCode: string | null;
    NewRatingPending: boolean;
    scores: { Hygiene: number | null; Structural: number | null; ConfidenceInManagement: number | null } | null;
  }[];
};

function parseScores(s: Establishments["establishments"][number]["scores"]) {
  if (!s || s.Hygiene === null || s.Structural === null || s.ConfidenceInManagement === null) return undefined;
  return { hygiene: s.Hygiene, structural: s.Structural, management: s.ConfidenceInManagement };
}

export function parseHygiene(area: Area, data: Establishments, now: Date): HygieneItem[] {
  const { licence } = sourceOf("food-hygiene", area);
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
      licence,
      details: {
        business: e.BusinessName,
        kind: e.BusinessType,
        // Postcode district only. Some businesses are run from home.
        locality: e.PostCode?.trim().split(/\s+/)[0] ?? "",
        rating: e.RatingValue,
        scores: parseScores(e.scores),
        newRatingPending: e.NewRatingPending,
      },
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

function countRatings(ratings: string[]) {
  const counts: Record<string, number> = {};
  for (const r of ratings) if (/^[0-5]$/.test(r)) counts[r] = (counts[r] ?? 0) + 1;
  return counts;
}

/** Every rated business in the council's area, newest inspection first. */
export async function collectHygiene(area: Area) {
  const { authorities } = await getJson<{ authorities: { LocalAuthorityId: number; Name: string }[] }>(
    `${API}/Authorities/basic`, headers);
  const authority = authorities.find((a) => a.Name === area.hygieneAuthority);
  if (!authority) throw new Error(`No hygiene authority called ${area.hygieneAuthority}`);
  const data = await getJson<Establishments>(
    `${API}/Establishments?localAuthorityId=${authority.LocalAuthorityId}&pageNumber=1&pageSize=5000`, headers);
  return { items: parseHygiene(area, data, new Date()), counts: countRatings(data.establishments.map((e) => e.RatingValue)) };
}

/** The last ratings saved in data/, for when the agency's service does not answer. */
export async function savedHygiene(area: Area) {
  const saved = await readRatings(area);
  if (!saved.length) return null;
  const items = saved
    .map((r): HygieneItem => ({
      id: `hygiene:${r.id}`,
      source: "food-hygiene",
      area: area.slug,
      type: "hygiene",
      date: r.date,
      title: `${r.business} rated ${r.rating} out of 5`,
      link: `https://ratings.food.gov.uk/business/${r.id}`,
      licence: sourceOf("food-hygiene", area).licence,
      details: { business: r.business, kind: r.kind, locality: r.locality, rating: r.rating },
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
  return { items, counts: countRatings(saved.map((r) => r.rating)) };
}
