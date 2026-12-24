import type { Metadata } from "next";
import { CrimeMonths } from "@/components/crime-months";
import { ArticleHead, CrimeBars, Provenance, Section, Unavailable } from "@/components/ui";
import { previousMonth } from "@/lib/collectors/police";
import { monthName } from "@/lib/format";
import { getCrime, getCrimeMonths } from "@/lib/items";

export const metadata: Metadata = { title: "Crime" };

export default async function Crime() {
  const [crime, months] = await Promise.all([getCrime(), getCrimeMonths()]);
  const item = crime.items[0];
  if (!item) {
    return (
      <>
        <ArticleHead section="Crime" results={[crime]} title="Crime figures are unavailable right now" />
        <div className="gutter grid gap-14 py-12"><Unavailable result={crime} /><CrimeMonths months={months} /></div>
      </>
    );
  }
  const { month, total, previousTotal, categories } = item.details;
  const change = previousTotal === null ? null : total - previousTotal;
  return (
    <>
      <ArticleHead section="Crime" results={[crime]} title={`Police record ${total.toLocaleString("en-GB")} crimes and incidents in central Ashford`}>
        
        {change === null ? `These are the figures for ${monthName(month)}. ` : change === 0 ? `The ${monthName(month)} total is the same as in ${monthName(previousMonth(month))}. ` :
          `The ${monthName(month)} total is ${Math.abs(change)} ${change > 0 ? "more" : "fewer"} than in ${monthName(previousMonth(month))} (${previousTotal}). `}
        Single months go up and down, so one change is not a trend.
      </ArticleHead>
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <div className="grid min-w-0 content-start gap-14">
          <Section title="By type"><CrimeBars item={item} /><Provenance result={crime} /></Section>
          <CrimeMonths months={months} />
        </div>
        <Section title="About these figures">
          <div className="grid gap-4">
            <p>They cover {categories.length} types of crime and anti-social behaviour within a mile of the town centre, not the whole borough.</p>
            <p>Police forces publish about two months behind, and totals can be revised.</p>
            <p>We show totals only. We don&apos;t publish individual incidents, suspects or court cases.</p>
            <p><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://www.police.uk/pu/your-area/kent-police/">Find your neighbourhood team</a></p>
          </div>
        </Section>
      </div>
    </>
  );
}
