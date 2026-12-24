/** Saves new data to data/. Usage: npm run collect -- [council papers since, as YYYY-MM-DD] */
import { addToArchive } from "../src/lib/archive";
import { collectCommittees } from "../src/lib/collectors/committees";
import { collectAllHygiene } from "../src/lib/collectors/hygiene";
import { collectCollisionYears } from "../src/lib/collectors/collisions";
import { collectCrimeMonths } from "../src/lib/collectors/police";
import { collectFloods } from "../src/lib/collectors/floods";
import { collectRiverDays } from "../src/lib/collectors/rivers";
import { newestRiverDays, readCollisionYears, readCrimeMonths, saveCollisionYears, saveCrimeMonths, saveNotices, saveRiverDays } from "../src/lib/history";
import { saveRatings } from "../src/lib/ratings";

const DAYS = 30;
const arg = process.argv[2];
const since = arg ? new Date(arg) : new Date(Date.now() - DAYS * 86_400_000);

const jobs: Record<string, () => Promise<string>> = {
  async council() {
    const { items } = await collectCommittees(since);
    return `${items.length} papers found, ${await addToArchive("council", items)} new`;
  },
  async hygiene() {
    const { total, changed } = await saveRatings((await collectAllHygiene()).items);
    return `${total} ratings saved, ${changed} new inspections`;
  },
  async crime() {
    const months = await collectCrimeMonths(new Set((await readCrimeMonths()).map((m) => m.month)));
    return `${months.length} months checked, ${await saveCrimeMonths(months)} new or revised`;
  },
  async collisions() {
    return `${await saveCollisionYears(await collectCollisionYears(await readCollisionYears()))} years new or revised`;
  },
  async rivers() {
    const days = await collectRiverDays(await newestRiverDays());
    return `${days.length} gauge days checked, ${await saveRiverDays(days)} new or updated`;
  },
  async floods() {
    const { items } = await collectFloods();
    return `${items.length} notices found, ${await saveNotices(items)} new`;
  },
};

async function main() {
  if (Number.isNaN(since.getTime())) throw new Error(`Not a date: ${arg}`);
  // One source failing must not lose the others, but the run should still show as failed.
  await Promise.all(Object.entries(jobs).map(async ([name, job]) => {
    try {
      console.log(`${name}: ${await job()}`);
    } catch (error) {
      console.error(`${name}: failed`, error);
      process.exitCode = 1;
    }
  }));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
