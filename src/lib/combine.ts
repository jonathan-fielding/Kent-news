/** Adds up what several towns hold, so a county page shows the same figures as a town page. */
import type { CollisionYear } from "./collectors/collisions";
import type { CrimeMonth } from "./collectors/police";

/** Totals by name, biggest first. */
function total(rows: { name: string; count: number }[]) {
  const sums = new Map<string, number>();
  for (const { name, count } of rows) sums.set(name, (sums.get(name) ?? 0) + count);
  return [...sums].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

/** Groups one row per town by period, leaving out periods that any town lacks: its total would look like a fall. */
function complete<T>(towns: T[][], period: (row: T) => string | number) {
  return [...Map.groupBy(towns.flat(), period)].filter(([, rows]) => rows.length === towns.length).sort(([a], [b]) => String(a).localeCompare(String(b)));
}

export const combineCrimeMonths = (towns: CrimeMonth[][]): CrimeMonth[] =>
  complete(towns, (m) => m.month).map(([, rows]) => ({
    month: rows[0].month,
    total: rows.reduce((sum, m) => sum + m.total, 0),
    categories: total(rows.flatMap((m) => m.categories)),
  }));

export function combineCollisionYears(towns: CollisionYear[][]): CollisionYear[] {
  return complete(towns, (y) => `${y.year} ${y.provisional}`).map(([, rows]) => {
    const sum = (key: "bytes" | "total" | "firstHalf" | "fatal" | "serious" | "slight") => rows.reduce((n, y) => n + y[key], 0);
    return {
      year: rows[0].year, provisional: rows[0].provisional, bytes: sum("bytes"), total: sum("total"), firstHalf: sum("firstHalf"),
      fatal: sum("fatal"), serious: sum("serious"), slight: sum("slight"), roads: total(rows.flatMap((y) => y.roads)),
    };
  });
}
