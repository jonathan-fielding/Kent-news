import { CrimeMonths } from "@/components/crime-months";
import { SectionStories } from "@/components/section-stories";
import { ArticleHead, CrimeBars, Provenance, Section, Unavailable } from "@/components/ui";
import { previousMonth } from "@/lib/collectors/police";
import { combineCrimeMonths } from "@/lib/combine";
import type { Area } from "@/lib/config";
import { monthName } from "@/lib/format";
import { getCrime, getCrimeMonths } from "@/lib/items";
import { placeOf } from "@/lib/places";
import type { CrimeItem } from "@/lib/types";

/** One figure for all the towns. Only when every town has the same month, so nothing is missing from the total. */
function combined(items: (CrimeItem | undefined)[]): CrimeItem | undefined {
  const all = items.filter((i) => i !== undefined);
  if (all.length !== items.length || new Set(all.map((i) => i.details.month)).size !== 1) return undefined;
  if (all.length === 1) return all[0];
  const sums = new Map<string, number>();
  for (const { name, count } of all.flatMap((i) => i.details.categories)) sums.set(name, (sums.get(name) ?? 0) + count);
  const before = all.map((i) => i.details.previousTotal);
  return {
    ...all[0],
    details: {
      month: all[0].details.month,
      total: all.reduce((n, i) => n + i.details.total, 0),
      previousTotal: before.every((t) => t !== null) ? before.reduce<number>((n, t) => n + t, 0) : null,
      categories: [...sums].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    },
  };
}

export async function CrimeView({ area }: { area?: Area }) {
  const { towns, name } = placeOf(area);
  const feeds = await Promise.all(towns.map(async (town) => ({ crime: await getCrime(town), months: await getCrimeMonths(town) })));
  const item = combined(feeds.map((f) => f.crime.items[0]));
  const months = combineCrimeMonths(feeds.map((f) => f.months));
  const centres = area ? `the ${area.centre}` : `the centres of ${new Intl.ListFormat("en-GB").format(towns.map((t) => t.name))}`;
  const results = feeds.map((f) => f.crime);
  const head = (
    <ArticleHead section="Crime" results={results} title={area ? `Crime in central ${name}` : `Crime in Kent's town centres`}>
      Crimes and anti-social behaviour recorded by police within a mile of {centres}, by type and by month.
    </ArticleHead>
  );
  if (!item) {
    return (
      <>
        {head}
        <SectionStories section="Crime" area={area} />
        <div className="gutter grid gap-14 py-12">
          {results.map((r) => <Unavailable key={r.area.slug} result={r} />)}
          <CrimeMonths where={centres} months={months} />
        </div>
      </>
    );
  }
  const { month, total, previousTotal, categories } = item.details;
  const change = previousTotal === null ? null : total - previousTotal;
  return (
    <>
      {head}
      <SectionStories section="Crime" area={area} />
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <div className="grid min-w-0 content-start gap-14">
          <Section title="By type">
            <p className="mb-4">
              Police recorded {total.toLocaleString("en-GB")} crimes and incidents in {monthName(month)}
              {change === null ? "." : change === 0 ? `, the same number as in ${monthName(previousMonth(month))}.` :
                `, ${Math.abs(change)} ${change > 0 ? "more" : "fewer"} than in ${monthName(previousMonth(month))} (${previousTotal}).`}
              {change !== null && " Single months go up and down, so one change is not a trend."}
            </p>
            <CrimeBars item={item} />
            {results.map((r) => <Provenance key={r.area.slug} result={r} />)}
          </Section>
          <CrimeMonths where={centres} months={months} />
        </div>
        <Section title="About these figures">
          <div className="grid gap-4">
            <p>They cover {categories.length} types of crime and anti-social behaviour within a mile of {centres}, not the whole {area ? area.council : "county"}.</p>
            <p>Police forces publish about two months behind, and totals can be revised.</p>
            <p>We show totals only. We don&apos;t publish individual incidents, suspects or court cases.</p>
            <p><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://www.police.uk/pu/your-area/kent-police/">Find your neighbourhood team</a></p>
          </div>
        </Section>
      </div>
    </>
  );
}
