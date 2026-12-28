/** Saves new data to data/. Usage: npm run collect -- [council papers since, as YYYY-MM-DD] */
import { addToArchive } from "../src/lib/archive";
import { writeArticles } from "../src/lib/articles";
import { collectCommittees } from "../src/lib/collectors/committees";
import { collectHygiene } from "../src/lib/collectors/hygiene";
import { collectCollisionYears, collisionReleases } from "../src/lib/collectors/collisions";
import { collectCrimeMonths, crimeReleased } from "../src/lib/collectors/police";
import { collectFloods } from "../src/lib/collectors/floods";
import { collectNearby } from "../src/lib/collectors/nearby";
import { collectPlanning } from "../src/lib/collectors/planning";
import { collectRiverDays } from "../src/lib/collectors/rivers";
import { areas, type Area } from "../src/lib/config";
import { newestRiverDays, readCollisionYears, readCrimeMonths, saveCollisionYears, saveCrimeMonths, saveNotices, saveRiverDays } from "../src/lib/history";
import { readApplications, readNearby, saveApplications, saveNearby } from "../src/lib/planning-store";
import { saveRatings } from "../src/lib/ratings";

const DAYS = 30;
/** Map servers are slow to answer, so a run looks up a few sites and the next carries on. NEARBY=100 does them all. */
const NEARBY_PER_RUN = Number(process.env.NEARBY) || 6;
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
    const changed = await saveCrimeMonths(area, months);
    const undated = (await readCrimeMonths(area)).slice(-3).filter((m) => !m.released);
    await saveCrimeMonths(area, await Promise.all(undated.map(async (m) => ({ ...m, released: await crimeReleased(m.month) }))));
    return `${months.length} months checked, ${changed} new or revised`;
  },
  async collisions(area) {
    const changed = await saveCollisionYears(area, await collectCollisionYears(area, await readCollisionYears(area)));
    const undated = (await readCollisionYears(area)).filter((y) => !y.provisional && !y.released);
    if (undated.length) {
      const releases = await collisionReleases();
      await saveCollisionYears(area, undated.flatMap((y) => releases.has(y.year) ? [{ ...y, released: releases.get(y.year) }] : []));
    }
    return `${changed} years new or revised`;
  },
  async rivers(area) {
    const days = await collectRiverDays(area, await newestRiverDays(area));
    return `${days.length} gauge days checked, ${await saveRiverDays(area, days)} new or updated`;
  },
  async planning(area) {
    const changed = await saveApplications(area, await collectPlanning(area));
    let done = 0;
    let waiting = 0;
    for (const a of await readApplications(area)) {
      if (!a.location?.exact || await readNearby(area, a)) continue;
      if (done === NEARBY_PER_RUN) { waiting++; continue; }
      await saveNearby(area, a, await collectNearby(a.location.lat, a.location.lng));
      done++;
    }
    return `${changed} applications new or changed, ${done} sites looked up, ${waiting} still to do`;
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
  // After every source, so the articles report all that was saved.
  const { added, corrected } = await writeArticles();
  console.log(`articles: ${added} new, ${corrected} corrected`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
