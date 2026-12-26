/** Saves new data to data/. Usage: npm run collect -- [council papers since, as YYYY-MM-DD] */
import { addToArchive } from "../src/lib/archive";
import { collectCommittees } from "../src/lib/collectors/committees";
import { collectHygiene } from "../src/lib/collectors/hygiene";
import { collectPlanning } from "../src/lib/collectors/planning";
import { collectSiteMap } from "../src/lib/collectors/site-maps";
import { readApplications, readSiteMap, saveApplications, saveSiteMap } from "../src/lib/planning-store";
import { collectCollisionYears } from "../src/lib/collectors/collisions";
import { collectCrimeMonths } from "../src/lib/collectors/police";
import { collectFloods } from "../src/lib/collectors/floods";
import { collectRiverDays } from "../src/lib/collectors/rivers";
import { areas, type Area } from "../src/lib/config";
import { newestRiverDays, readCollisionYears, readCrimeMonths, saveCollisionYears, saveCrimeMonths, saveNotices, saveRiverDays } from "../src/lib/history";
import { saveRatings } from "../src/lib/ratings";

const DAYS = 30;
/** Map servers are slow to answer, so a run draws a few and the next carries on. MAPS=100 draws them all. */
const MAPS_PER_RUN = Number(process.env.MAPS) || 6;
const arg = process.argv[2];
const since = arg ? new Date(arg) : new Date(Date.now() - DAYS * 86_400_000);

const jobs: Record<string, (area: Area) => Promise<string>> = {
  async council(area) {
    const { items } = await collectCommittees(area, since);
    // A meeting still to come can be moved or cancelled, and saved items never change.
    const today = new Date().toISOString().slice(0, 10);
    const finished = items.filter((i) => i.details.document !== "Meeting" || i.date < today);
    return `${items.length} papers found, ${await addToArchive(area, "council", finished)} new`;
  },
  async hygiene(area) {
    const { total, changed } = await saveRatings(area, (await collectHygiene(area)).items);
    return `${total} ratings saved, ${changed} new inspections`;
  },
  async crime(area) {
    const months = await collectCrimeMonths(area, new Set((await readCrimeMonths(area)).map((m) => m.month)));
    return `${months.length} months checked, ${await saveCrimeMonths(area, months)} new or revised`;
  },
  async collisions(area) {
    return `${await saveCollisionYears(area, await collectCollisionYears(area, await readCollisionYears(area)))} years new or revised`;
  },
  async rivers(area) {
    const days = await collectRiverDays(area, await newestRiverDays(area));
    return `${days.length} gauge days checked, ${await saveRiverDays(area, days)} new or updated`;
  },
  async planning(area) {
    const changed = await saveApplications(area, await collectPlanning(area));
    let drawn = 0;
    let waiting = 0;
    for (const a of await readApplications(area)) {
      if (!a.location || await readSiteMap(area, a)) continue;
      if (drawn === MAPS_PER_RUN) { waiting++; continue; }
      await saveSiteMap(area, a, await collectSiteMap(a.location.lat, a.location.lng));
      drawn++;
    }
    return `${changed} applications new or changed, ${drawn} maps drawn, ${waiting} still to draw`;
  },
  async floods(area) {
    const { items } = await collectFloods(area);
    return `${items.length} notices found, ${await saveNotices(area, items)} new`;
  },
};

async function main() {
  if (Number.isNaN(since.getTime())) throw new Error(`Not a date: ${arg}`);
  // One source failing must not lose the others, but the run should still show as failed.
  // One town at a time, to go easy on the sources they share.
  for (const area of areas) {
    await Promise.all(Object.entries(jobs).map(async ([name, job]) => {
      try {
        console.log(`${area.slug} ${name}: ${await job(area)}`);
      } catch (error) {
        console.error(`${area.slug} ${name}: failed`, error);
        process.exitCode = 1;
      }
    }));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
