import type { Metadata } from "next";
import { SectionStories } from "@/components/section-stories";
import { CrimeMonths } from "@/components/crime-months";
import { ArticleHead, CrimeBars, Provenance, Section, Unavailable } from "@/components/ui";
import { previousMonth } from "@/lib/collectors/police";
import { monthName } from "@/lib/format";
import { areaFrom } from "@/lib/town";
import { getCrime, getCrimeMonths } from "@/lib/items";

export const metadata: Metadata = { title: "Crime" };

export default async function Crime({ params }: PageProps<"/[town]/crime">) {
  const area = await areaFrom(params);
  const [crime, months] = await Promise.all([getCrime(area), getCrimeMonths(area)]);
  const item = crime.items[0];
  const head = (
    <ArticleHead section="Crime" results={[crime]} title={`Crime in central ${area.name}`}>
      Crimes and anti-social behaviour recorded by police within a mile of the {area.centre}, by type and by month.
    </ArticleHead>
  );
  if (!item) {
    return (
      <>
        {head}
        <SectionStories section="Crime" area={area} />
        <div className="gutter grid gap-14 py-12"><Unavailable result={crime} /><CrimeMonths area={area} months={months} /></div>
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
            <Provenance result={crime} />
          </Section>
          <CrimeMonths area={area} months={months} />
        </div>
        <Section title="About these figures">
          <div className="grid gap-4">
            <p>They cover {categories.length} types of crime and anti-social behaviour within a mile of the {area.centre}, not the whole {area.council}.</p>
            <p>Police forces publish about two months behind, and totals can be revised.</p>
            <p>We show totals only. We don&apos;t publish individual incidents, suspects or court cases.</p>
            <p><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://www.police.uk/pu/your-area/kent-police/">Find your neighbourhood team</a></p>
          </div>
        </Section>
      </div>
    </>
  );
}
