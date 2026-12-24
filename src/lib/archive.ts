import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { area } from "./config";
import type { Item } from "./types";

/** Where a section is saved in the repository: data/<town>/<section> */
const folder = (section: string) => path.join(process.cwd(), "data", area.slug, section);

/** Reads a file such as "crime/months.json". A file not saved yet has no rows. */
export async function readRows<T>(file: string): Promise<T[]> {
  try {
    return JSON.parse(await readFile(folder(file), "utf8")) as T[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

/** One row per line, so a commit shows exactly what changed. */
export async function writeRows(file: string, rows: object[]) {
  await mkdir(path.dirname(folder(file)), { recursive: true });
  await writeFile(folder(file), rows.length ? `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n` : "[]\n");
}

const newestFirst = (a: Item, b: Item) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id);

/** Items are saved by month, as <YYYY-MM>.json. */
export async function readArchive<T extends Item>(section: string): Promise<T[]> {
  const files = await readdir(folder(section)).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const months = await Promise.all(files.filter((f) => f.endsWith(".json")).map(async (f) =>
    JSON.parse(await readFile(path.join(folder(section), f), "utf8")) as T[]));
  return months.flat().sort(newestFirst);
}

/** Adds items not saved before and returns how many. Saved items are never changed or removed. */
export async function addToArchive(section: string, items: Item[]): Promise<number> {
  const saved = await readArchive(section);
  const known = new Set(saved.map((i) => i.id));
  const added = [...new Map(items.map((i) => [i.id, i])).values()].filter((i) => !known.has(i.id));
  await mkdir(folder(section), { recursive: true });
  for (const month of new Set(added.map((i) => i.date.slice(0, 7)))) {
    const all = [...saved, ...added].filter((i) => i.date.startsWith(month)).sort(newestFirst);
    await writeFile(path.join(folder(section), `${month}.json`), `${JSON.stringify(all, null, 2)}\n`);
  }
  return added.length;
}
