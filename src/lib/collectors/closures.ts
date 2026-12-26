import { sourceOf, type Area } from "../config";
import { request } from "../http";
import { toMap } from "../map";
import type { ClosureItem, Point } from "../types";

const HOST = "https://api.data.nationalhighways.co.uk/";
const DAYS = 14;
const DAY = 86_400_000;
/** Two weeks is about 4 pages of 500 works. The limit is 10 calls a minute. */
const MAX_PAGES = 8;
/** A cached function that runs for much longer fails the whole build. */
const MAX_MS = 20_000;

type Works = {
  roadOrCarriagewayOrLaneManagementType: { value: string };
  validity: { validityStatus: string; validityTimeSpecification: { overallStartTime: string; overallEndTime?: string } };
  generalPublicComment?: { comment: string }[];
  locationReference: unknown;
};
/** Each record holds its works under a single key that names their type. */
export type ClosureResponse = { D2Payload: { situation: { situationRecord: Record<string, Works>[] }[] } };

/** Every value stored under a key, however deep: one place and many places are nested differently. */
function valuesOf(node: unknown, key: string): string[] {
  if (Array.isArray(node)) return node.flatMap((n) => valuesOf(n, key));
  if (!node || typeof node !== "object") return [];
  return Object.entries(node).flatMap(([k, v]) => (k === key && typeof v === "string" ? [v.trim()] : valuesOf(v, key)));
}

/** Turns "lat lng lat lng …" into points on the map. */
function pointsOf(area: Area, line: string): Point[] {
  const n = line.split(/[\s,]+/).map(Number);
  const points: Point[] = [];
  for (let i = 0; i + 1 < n.length; i += 2) {
    const [x, y] = toMap(area, n[i], n[i + 1]);
    const last = points.at(-1);
    if (!last || last[0] !== x || last[1] !== y) points.push([x, y]);
  }
  return points;
}

/** Whether any point of the works is within the distance we cover. */
const isNear = (area: Area, lines: Point[][]) => lines.some((line) => line.some(([x, y]) => Math.hypot(x, y) <= area.roadsKm * 100));

/** Spells out road-worker shorthand, and drops marker posts such as "(86/7a to 90/9a)". */
export const plainTitle = (comment: string) =>
  comment.replace(/\(\s*\d+\/\d+[^)]*\)/g, "").replace(/\bJct\b/g, "junction").replace(/\bRBT\b/g, "roundabout")
    .replace(/\s+/g, " ").trim();

export function parseClosures(area: Area, pages: ClosureResponse[], now = new Date()): ClosureItem[] {
  const until = now.getTime() + DAYS * DAY;
  const { url, licence } = sourceOf("road-closures", area);
  const found = new Map<string, ClosureItem>();
  for (const works of pages.flatMap((p) => p.D2Payload.situation).flatMap((s) => s.situationRecord).flatMap((r) => Object.values(r))) {
    const { validityStatus: status, validityTimeSpecification: time } = works.validity;
    // "suspended" is cancelled. Finished works stay "active" for a week, so check the end time too.
    if ((status !== "planned" && status !== "active") || !time.overallEndTime) continue;
    const from = new Date(time.overallStartTime);
    const to = new Date(time.overallEndTime);
    if (to <= now || from.getTime() > until) continue;
    const lines = valuesOf(works.locationReference, "posList").map((line) => pointsOf(area, line));
    if (!isNear(area, lines)) continue;

    const places = [...new Set(valuesOf(works.locationReference, "locationDescription"))];
    const comment = works.generalPublicComment?.[0]?.comment ?? places[0] ?? "Road closure";
    const title = plainTitle(comment);
    const where = /\d+\/\d+/.test(comment) ? places.slice(0, 3).join("; ") : "";
    const key = `${title}|${where}`;
    const item = found.get(key) ?? {
      id: `closure:${key}`,
      source: "road-closures" as const,
      area: area.slug,
      type: "closure" as const,
      date: from.toISOString(),
      title,
      link: url,
      licence,
      details: { where, times: [], closed: false, lines: [] },
    };
    const slot = { from: from.toISOString(), to: to.toISOString() };
    // The same night can be listed once for each stretch of road.
    if (!item.details.times.some((t) => t.from === slot.from && t.to === slot.to)) item.details.times.push(slot);
    if (works.roadOrCarriagewayOrLaneManagementType.value === "carriagewayClosures") item.details.closed = true;
    for (const line of lines) {
      if (!item.details.lines.some((l) => String(l) === String(line))) item.details.lines.push(line);
    }
    found.set(key, item);
  }
  for (const item of found.values()) {
    item.details.times.sort((a, b) => a.from.localeCompare(b.from));
    item.date = item.details.times[0].from;
  }
  return [...found.values()].sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}

/** One check covers the whole country, so it does every town at once. */
export async function collectClosures(areas: Area[], now = new Date()) {
  const key = process.env.NATIONAL_HIGHWAYS_KEY;
  if (!key) throw new Error("NATIONAL_HIGHWAYS_KEY is not set");
  const stamp = (ms: number) => new Date(ms).toISOString().slice(0, 19);
  const started = Date.now();
  const pages: ClosureResponse[] = [];
  let url: string | null = `${HOST}roads/v2.0/closures?closureType=planned&startDateTime=${stamp(now.getTime())}&endDateTime=${stamp(now.getTime() + DAYS * DAY)}`;
  while (url) {
    // The next address comes from the answer, so never send the key anywhere else.
    if (!url.startsWith(HOST)) throw new Error("National Highways gave an unexpected next page");
    if (pages.length === MAX_PAGES) throw new Error(`More than ${MAX_PAGES} pages of closures`);
    if (Date.now() - started > MAX_MS) throw new Error("National Highways is too slow");
    const res: Response = await request(url, { "Ocp-Apim-Subscription-Key": key, "X-Response-MediaType": "application/json" }, 10_000);
    if (!res.ok) throw new Error(`National Highways answered ${res.status}`);
    pages.push((await res.json()) as ClosureResponse);
    url = res.headers.get("x-next");
  }
  return new Map(areas.map((area) => [area.slug, parseClosures(area, pages, now)]));
}
