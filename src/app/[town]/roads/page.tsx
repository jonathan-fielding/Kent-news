import type { Metadata } from "next";
import { ClosureList } from "@/components/closure-list";
import { ClosureMap } from "@/components/closure-map";
import { ArticleHead, Provenance, Section, Unavailable } from "@/components/ui";
import { UNNUMBERED } from "@/lib/collectors/collisions";
import { collisionSource, type Area } from "@/lib/config";
import { getClosures, getCollisionYears } from "@/lib/items";
import { areaFrom } from "@/lib/town";

export const metadata: Metadata = { title: "Roads" };

const byline = `Compiled automatically from ${collisionSource.publisher} data`;
const link = "font-semibold text-kent-ink underline underline-offset-4";

function RightNow({ area }: { area: Area }) {
  return (
    <Section title="Roads right now">
      <div className="grid gap-4">
        <p>We don&apos;t have accidents, emergency closures or works on local roads. These sites do:</p>
        <ul className="grid gap-3">
          <li><a className={link} href="https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/">National Highways live updates</a><p className="text-soft">Motorways and major roads, such as {area.majorRoads}</p></li>
          <li><a className={link} href="https://one.network/uk/kent">one.network</a><p className="text-soft">Roadworks and closures on local roads</p></li>
        </ul>
      </div>
    </Section>
  );
}

async function PlannedClosures({ area }: { area: Area }) {
  const closures = await getClosures(area);
  return (
    <Section title="Planned closures on major roads">
      {closures.status === "unavailable" ? <Unavailable result={closures} /> : (
        <>
          <p className="mb-4 text-soft">
            Motorways and major A roads within {area.roadsKm} km of {area.name}, for the next two weeks. Works can be
            changed or cancelled at short notice, so check before you travel.
          </p>
          {closures.items.length ? <><ClosureMap area={area} items={closures.items} /><ClosureList items={closures.items} /></> : <p>National Highways lists no planned closures here.</p>}
        </>
      )}
      <Provenance result={closures} />
      {/* Wording required by the licence. */}
      <p className="text-sm text-soft">Powered by National Highways’ Transport Data Feeds</p>
    </Section>
  );
}

export default async function Roads({ params }: PageProps<"/[town]/roads">) {
  const area = await areaFrom(params);
  const all = await getCollisionYears(area);
  const years = all.filter((y) => !y.provisional).slice(-5);
  const latest = years.at(-1);
  if (!latest) {
    return (
      <>
        <ArticleHead section="Roads" byline={byline} title="Collision figures are unavailable right now" />
        <div className="gutter grid gap-14 py-12"><PlannedClosures area={area} /><RightNow area={area} /></div>
      </>
    );
  }
  const before = years.find((y) => y.year === latest.year - 1);
  const change = before ? latest.total - before.total : null;
  const early = all.find((y) => y.provisional && y.year > latest.year);
  const span = `${years[0].year} to ${latest.year}`;

  const byRoad = new Map<string, number>();
  for (const { name, count } of years.flatMap((y) => y.roads)) byRoad.set(name, (byRoad.get(name) ?? 0) + count);
  const unnumbered = byRoad.get(UNNUMBERED) ?? 0;
  byRoad.delete(UNNUMBERED);
  const roads = [...byRoad].sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <>
      <ArticleHead section="Roads" byline={byline} title={`${latest.total.toLocaleString("en-GB")} collisions injured people in ${area.name} ${area.council} in ${latest.year}`}>
        {latest.fatal} were fatal and {latest.serious} caused serious injuries.
        {change !== null && (change === 0 ? ` The total is the same as in ${latest.year - 1}.` : ` The total is ${Math.abs(change)} ${change > 0 ? "more" : "fewer"} than in ${latest.year - 1}.`)}
      </ArticleHead>
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <div className="grid min-w-0 content-start gap-14">
          <PlannedClosures area={area} />
          <Section title="Year by year">
            <p className="mb-4 text-soft">Collisions, counted by the worst injury in each.</p>
            <table className="w-full text-right">
              <thead className="text-sm text-soft">
                <tr className="border-b border-line">
                  <th scope="col" className="py-2 text-left font-semibold">Year</th>
                  {["Fatal", "Serious", "Slight", "Total"].map((h) => <th key={h} scope="col" className="py-2 pl-3 font-semibold">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-line tabular-nums">
                {[...years].reverse().map((y) => (
                  <tr key={y.year}>
                    <th scope="row" className="py-2.5 text-left font-semibold">{y.year}</th>
                    <td className="pl-3">{y.fatal}</td><td className="pl-3">{y.serious}</td><td className="pl-3">{y.slight}</td>
                    <td className="pl-3 font-semibold">{y.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {early && (
              <p className="mt-4">
                Early figures show {early.total} collisions from January to June {early.year}, compared with {latest.firstHalf} in
                the same months of {latest.year}. They are provisional and can change.
              </p>
            )}
          </Section>
          <Section title="Roads with the most collisions">
            <p className="mb-4 text-soft">Numbered roads in the {area.council}, {span}. Busier and longer roads tend to have more, so this does not show which are the most dangerous.</p>
            <ul className="grid gap-3">
              {roads.map(([name, count]) => (
                <li key={name}>
                  <div className="flex justify-between gap-4"><span>{name}</span><span className="font-semibold tabular-nums">{count}</span></div>
                  <div className="mt-1 h-2.5 bg-ink" style={{ width: `${(count / roads[0][1]) * 100}%` }} aria-hidden />
                </li>
              ))}
            </ul>
            {unnumbered > 0 && <p className="mt-4 text-soft">Another {unnumbered.toLocaleString("en-GB")} were on roads with no number, such as residential streets.</p>}
            <p className="mt-4 text-sm text-soft">Source: <a className="underline" href={collisionSource.url}>{collisionSource.publisher}</a>.</p>
          </Section>
        </div>
        <div className="grid content-start gap-14">
          <RightNow area={area} />
          <Section title="About these figures">
            <div className="grid gap-4">
              <p>They cover collisions on public roads in the {area.council} where someone was hurt and the police recorded it. Many minor ones are never reported.</p>
              <p>A collision at a junction is counted once, under the first road the police listed.</p>
              <p>We show totals only. We don&apos;t publish individual collisions or anything about the people in them.</p>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
