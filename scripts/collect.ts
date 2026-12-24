/** Saves new council papers to data/. Usage: npm run collect -- [since, as YYYY-MM-DD] */
import { addToArchive } from "../src/lib/archive";
import { collectCommittees } from "../src/lib/collectors/committees";

const DAYS = 30;

async function main() {
  const arg = process.argv[2];
  const since = arg ? new Date(arg) : new Date(Date.now() - DAYS * 86_400_000);
  if (Number.isNaN(since.getTime())) throw new Error(`Not a date: ${arg}`);
  const { items } = await collectCommittees(since);
  const added = await addToArchive("council", items);
  console.log(`council: ${items.length} papers found, ${added} new`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
