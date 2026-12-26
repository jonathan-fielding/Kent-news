import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { readRows, writeRows } from "./archive";
import type { Area } from "./config";
import { applicationSlug, type Application, type SiteMap } from "./planning";

const FILE = "planning/applications.json";
const mapFile = (area: Area, a: Application) => path.join(process.cwd(), "data", area.slug, "planning", "maps", `${applicationSlug(a)}.json`);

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

export async function readSiteMap(area: Area, a: Application): Promise<SiteMap | null> {
  try {
    const map = JSON.parse(await readFile(mapFile(area, a), "utf8")) as SiteMap;
    // A map drawn before the location was corrected would point at the wrong place.
    return map.lat === a.location?.lat && map.lng === a.location?.lng ? map : null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function saveSiteMap(area: Area, a: Application, map: SiteMap) {
  await mkdir(path.dirname(mapFile(area, a)), { recursive: true });
  await writeFile(mapFile(area, a), `${JSON.stringify(map)}\n`);
}
