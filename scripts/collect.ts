/** Saves new data to data/. Usage: npm run collect -- [council papers since, as YYYY-MM-DD] */
import { addToArchive } from "../src/lib/archive";
import { collectCommittees } from "../src/lib/collectors/committees";
import { collectAllHygiene } from "../src/lib/collectors/hygiene";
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
};

async function main() {
  if (Number.isNaN(since.getTime())) throw new Error(`Not a date: ${arg}`);
  // One source failing must not lose the others, but the run should still show as failed.
  for (const [name, job] of Object.entries(jobs)) {
    try {
      console.log(`${name}: ${await job()}`);
    } catch (error) {
      console.error(`${name}: failed`, error);
      process.exitCode = 1;
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
