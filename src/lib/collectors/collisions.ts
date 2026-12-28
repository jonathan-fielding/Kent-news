import type { Area } from "../config";
import { request } from "../http";

const FILES = "https://data.dft.gov.uk/road-accidents-safety-data/dft-road-casualty-statistics-collision-";
const YEARS = 5;

export type CollisionYear = {
  year: number;
  /** Early, unchecked figures. They cover January to June only. */
  provisional: boolean;
  /** Size of the source file, to tell when it changes. */
  bytes: number;
  total: number;
  /** January to June, to compare with provisional figures. */
  firstHalf: number;
  fatal: number;
  serious: number;
  slight: number;
  roads: { name: string; count: number }[];
  /** The day the final figures were published, as YYYY-MM-DD. */
  released?: string;
};

type Page = { details?: { change_history?: { public_timestamp: string; note: string }[] } };

/** When the publisher's page says each year's final figures were added. */
export async function collisionReleases(): Promise<Map<number, string>> {
  const response = await request("https://www.gov.uk/api/content/government/statistical-data-sets/road-safety-open-data");
  return parseReleases(await response.json() as Page);
}

export const parseReleases = (page: Page) => new Map((page.details?.change_history ?? []).flatMap(({ note, public_timestamp }) => {
  const year = /\b(\d{4}) final data/i.exec(note)?.[1];
  return year ? [[Number(year), public_timestamp.slice(0, 10)] as const] : [];
}));

const SEVERITY = { "1": "fatal", "2": "serious", "3": "slight" } as const;
const ROAD: Record<string, (n: string) => string> = { "1": (n) => `M${n}`, "2": (n) => `A${n}(M)`, "3": (n) => `A${n}`, "4": (n) => `B${n}` };
export const UNNUMBERED = "Unnumbered roads";

/** Totals only. We never save individual collisions, their locations or the people in them. */
export function summariseCollisions(area: Area, csv: string, year: number, provisional: boolean, bytes: number): CollisionYear {
  const [head, ...lines] = csv.replace(/^\uFEFF/, "").trimEnd().split(/\r?\n/);
  const columns = head.split(",");
  const at = (name: string) => {
    const i = columns.indexOf(name);
    if (i < 0) throw new Error(`Collision file for ${year} has no ${name} column`);
    return i;
  };
  const [date, severity, district, roadClass, roadNumber] =
    ["date", "collision_severity", "local_authority_ons_district", "first_road_class", "first_road_number"].map(at);
  // England, Wales and Scotland have about 100,000 a year, so far fewer means a broken file.
  if (lines.length < (provisional ? 30_000 : 60_000)) throw new Error(`Collision file for ${year} has only ${lines.length} rows`);

  const result = { fatal: 0, serious: 0, slight: 0 };
  const roads = new Map<string, number>();
  let total = 0;
  let firstHalf = 0;
  for (const line of lines) {
    if (!line.includes(area.onsCode)) continue;
    const row = line.split(",");
    if (row.length !== columns.length) throw new Error(`Collision file for ${year} has a row we cannot read`);
    if (row[district] !== area.onsCode) continue;
    const [, month, rowYear] = row[date].split("/").map(Number);
    const level = SEVERITY[row[severity] as keyof typeof SEVERITY];
    if (rowYear !== year || !level) throw new Error(`Collision file for ${year} has an unexpected date or severity`);
    // The provisional file has later months too, but they are incomplete.
    if (provisional && month > 6) continue;
    total++;
    if (month <= 6) firstHalf++;
    result[level]++;
    const name = Number(row[roadNumber]) > 0 ? ROAD[row[roadClass]]?.(row[roadNumber]) ?? UNNUMBERED : UNNUMBERED;
    roads.set(name, (roads.get(name) ?? 0) + 1);
  }
  if (!total) throw new Error(`Collision file for ${year} has none in ${area.name}`);
  return {
    year, provisional, bytes, total, firstHalf, ...result,
    roads: [...roads].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}

/** Returns null when the file is not published, and "same" when it has not changed. */
async function fetchYear(area: Area, year: number, provisional: boolean, saved?: CollisionYear) {
  const res = await request(`${FILES}${provisional ? "provisional-" : ""}${year}.csv`, {}, 120_000);
  const bytes = Number(res.headers.get("content-length"));
  const same = saved && saved.provisional === provisional && bytes > 0 && saved.bytes === bytes;
  if (!res.ok || same) await res.body?.cancel();
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Collision file for ${year} answered ${res.status}`);
  return same ? "same" : summariseCollisions(area, await res.text(), year, provisional, bytes);
}

/** The last five years and the current one, leaving out files that have not changed. */
export async function collectCollisionYears(area: Area, saved: CollisionYear[], now = new Date()): Promise<CollisionYear[]> {
  const current = now.getUTCFullYear();
  let found = 0;
  const changed: CollisionYear[] = [];
  for (let year = current - YEARS; year <= current; year++) {
    const before = saved.find((y) => y.year === year);
    const result = await fetchYear(area, year, false, before) ?? (year >= current - 1 ? await fetchYear(area, year, true, before) : null);
    if (result) found++;
    if (result && result !== "same") changed.push(result);
  }
  if (!found) throw new Error("No collision files are published at the usual address");
  return changed;
}
