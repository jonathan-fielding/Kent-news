import { addToArchive, readArchive, readRows, writeRows } from "./archive";
import type { CollisionYear } from "./collectors/collisions";
import type { CrimeMonth } from "./collectors/police";
import type { RiverDay } from "./collectors/rivers";
import type { FloodItem } from "./types";

const CRIME = "crime/months.json";

/** Oldest first. */
export const readCrimeMonths = () => readRows<CrimeMonth>(CRIME);

/** Adds new months and replaces revised ones. Returns how many changed. */
export async function saveCrimeMonths(months: CrimeMonth[]) {
  const rows = new Map((await readCrimeMonths()).map((m) => [m.month, m]));
  const changed = months.filter((m) => JSON.stringify(rows.get(m.month)) !== JSON.stringify(m));
  for (const m of changed) rows.set(m.month, m);
  if (changed.length) await writeRows(CRIME, [...rows.values()].sort((a, b) => a.month.localeCompare(b.month)));
  return changed.length;
}

const COLLISIONS = "collisions/years.json";

/** Oldest first. */
export const readCollisionYears = () => readRows<CollisionYear>(COLLISIONS);

/** Adds new years and replaces changed ones. Final figures take the place of provisional ones. */
export async function saveCollisionYears(years: CollisionYear[]) {
  if (!years.length) return 0;
  const rows = new Map([...(await readCollisionYears()), ...years].map((y) => [y.year, y]));
  await writeRows(COLLISIONS, [...rows.values()].sort((a, b) => a.year - b.year));
  return years.length;
}

const riverFile = (month: string) => `rivers/${month}.json`;
const monthsBack = (n: number) => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - n, 1)).toISOString().slice(0, 7);
};
/** This month and the two before: more than the source itself keeps. */
const recentRiverDays = async () =>
  (await Promise.all([2, 1, 0].map((n) => readRows<RiverDay>(riverFile(monthsBack(n)))))).flat();

/** The newest saved day of each gauge. */
export async function newestRiverDays() {
  const newest = new Map<string, string>();
  for (const { gauge, date } of await recentRiverDays())
    if (date > (newest.get(gauge) ?? "")) newest.set(gauge, date);
  return newest;
}

/** Adds new days. A saved day is only replaced by one with more readings. */
export async function saveRiverDays(days: RiverDay[]) {
  let changed = 0;
  for (const month of new Set(days.map((d) => d.date.slice(0, 7)))) {
    const rows = new Map((await readRows<RiverDay>(riverFile(month))).map((d) => [`${d.date} ${d.gauge}`, d]));
    const better = days.filter((d) => d.date.startsWith(month) && d.readings > (rows.get(`${d.date} ${d.gauge}`)?.readings ?? 0));
    for (const d of better) rows.set(`${d.date} ${d.gauge}`, d);
    if (better.length) await writeRows(riverFile(month), [...rows].sort(([a], [b]) => a.localeCompare(b)).map(([, d]) => d));
    changed += better.length;
  }
  return changed;
}

/** Each gauge's range over the newest 28 saved days. */
export async function summariseRivers() {
  const all = await recentRiverDays();
  const dates = [...new Set(all.map((d) => d.date))].sort().slice(-28);
  if (!dates.length) return null;
  const gauges = [...Map.groupBy(all.filter((d) => d.date >= dates[0]), (d) => d.gauge).values()].map((days) => {
    const top = days.reduce((max, d) => (d.high > max.high ? d : max));
    return { gauge: top.gauge, name: days.at(-1)!.name, low: Math.min(...days.map((d) => d.low)), high: top.high, highDate: top.date };
  });
  return { from: dates[0], to: dates.at(-1)!, gauges: gauges.sort((a, b) => a.name.localeCompare(b.name)) };
}

/** The source reuses an area's id for each new notice, so the saved id also has the time and level. */
export const saveNotices = (items: FloodItem[]) =>
  addToArchive("floods", items.map((i) => ({ ...i, id: `${i.id}@${i.date}@${i.details.level}` })));

/** The newest saved notice for each area. History only: never use it to say what is in force. */
export async function readNotices() {
  const newest = new Map<string, FloodItem>();
  for (const n of await readArchive<FloodItem>("floods")) if (!newest.has(n.title)) newest.set(n.title, n);
  return [...newest.values()];
}
