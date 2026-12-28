import Link from "next/link";
import { SectionStories } from "@/components/section-stories";
import { ArticleHead, Section } from "@/components/ui";
import { planningSource, type Area } from "@/lib/config";
import { shortDateYear } from "@/lib/format";
import { getArticles, getPlanning } from "@/lib/items";
import { stateName, summaryOf } from "@/lib/planning";
import { placeOf } from "@/lib/places";

export async function PlanningView({ area }: { area?: Area }) {
  const { towns, name } = placeOf(area);
  const [feeds, articles] = await Promise.all([Promise.all(towns.map(async (town) => ({ town, applications: await getPlanning(town) }))), getArticles()]);
  const rows = feeds.flatMap(({ town, applications }) => applications.map((a) => ({ town, a }))).sort((x, y) => y.a.received.localeCompare(x.a.received));
  const pageOf = new Map(articles.filter((x) => x.application).map((x) => [x.key, `/news/${x.slug}`]));
  return (
    <>
      <ArticleHead section="Planning" byline={`Compiled automatically from ${planningSource.publisher} data`} title={`Larger building plans ${area ? "around" : "across"} ${name}`}>
        New applications that could change the area, and what was decided.
      </ArticleHead>
      <SectionStories section="Planning" area={area} />
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <Section title="Applications">
          {rows.length ? (
            <ul className="divide-y divide-line">
              {rows.map(({ town, a }) => (
                <li key={`${town.slug} ${a.id}`} className="py-4 first:pt-0">
                  <h3 className="font-serif text-xl leading-snug font-bold">
                    <Link href={pageOf.get(`planning:${town.slug}:${a.id}`) ?? a.link} className="underline-offset-4 hover:underline">{summaryOf(a, 140)}</Link>
                  </h3>
                  {a.address && <p className="mt-1">{a.address}</p>}
                  <p className="mt-1 text-base text-soft">
                    <span className="font-semibold text-kent-ink">{stateName(a.state)}</span>
                    {!area && ` | ${town.name}`}
                    {" | "}Received {shortDateYear(a.received)}
                  </p>
                </li>
              ))}
            </ul>
          ) : <p>We have no larger applications saved yet.</p>}
        </Section>
        <Section title="What is listed">
          <div className="grid gap-4">
            <p>Applications for full or outline permission that PlanIt rates Medium or Large in size.</p>
            <p>We leave out works to a single home, such as extensions, and requests to change or confirm an earlier permission.</p>
            <p>PlanIt can be some days behind the council. The council&apos;s register is the official record.</p>
            <p className="text-sm text-soft">Source: <a className="underline" href={planningSource.url}>{planningSource.publisher}</a>.</p>
          </div>
        </Section>
      </div>
    </>
  );
}
