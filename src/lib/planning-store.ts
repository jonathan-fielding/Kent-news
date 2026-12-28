import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { readRows, writeRows } from "./archive";
import type { Area } from "./config";
import { applicationSlug, type Application, type Nearby } from "./planning";

const FILE = "planning/applications.json";
const nearbyFile = (area: Area, a: Application) => path.join(process.cwd(), "data", area.slug, "planning", "nearby", `${applicationSlug(a)}.json`);

/** Newest received first. */
export const readApplications = (area: Area) => readRows<Application>(area, FILE);

/** Adds new applications and updates known ones. Returns how many changed. */
export async function saveApplications(area: Area, found: Application[]) {
  const rows = new Map((await readApplications(area)).map((a) => [a.id, a]));
  const changed = found.filter((a) => JSON.stringify(rows.get(a.id)) !== JSON.stringify(a));
  for (const a of changed) rows.set(a.id, a);
  if (changed.length) await writeRows(area, FILE, [...rows.values()].sort((a, b) => b.received.localeCompare(a.received) || a.id.localeCompare(b.id)));
  return changed.length;
}

export async function readNearby(area: Area, a: Application): Promise<Nearby | null> {
  try {
    const nearby = JSON.parse(await readFile(nearbyFile(area, a), "utf8")) as Nearby;
    // Anything looked up before the position was corrected is about the wrong place.
    return a.location?.exact && nearby.lat === a.location.lat && nearby.lng === a.location.lng ? nearby : null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function saveNearby(area: Area, a: Application, nearby: Nearby) {
  await mkdir(path.dirname(nearbyFile(area, a)), { recursive: true });
  await writeFile(nearbyFile(area, a), `${JSON.stringify(nearby)}\n`);
}
