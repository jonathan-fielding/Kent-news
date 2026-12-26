import { ClosureList } from "@/components/closure-list";
import { ClosureMap } from "@/components/closure-map";
import { SectionStories } from "@/components/section-stories";
import { ArticleHead, Provenance, Section, Unavailable } from "@/components/ui";
import { UNNUMBERED } from "@/lib/collectors/collisions";
import { combineCollisionYears } from "@/lib/combine";
import { collisionSource, type Area } from "@/lib/config";
import { getClosures, getCollisionYears } from "@/lib/items";
import { placeOf } from "@/lib/places";

const byline = `Compiled automatically from ${collisionSource.publisher} data`;
const link = "font-semibold text-kent-ink underline underline-offset-4";

function RightNow({ towns }: { towns: Area[] }) {
  return (
    <Section title="Roads right now">
      <div className="grid gap-4">
        <p>We don&apos;t have accidents, emergency closures or works on local roads. These sites do:</p>
        <ul className="grid gap-3">
          <li><a className={link} href="https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/">National Highways live updates</a><p className="text-soft">Motorways and major roads, such as {towns.map((t) => t.majorRoads).join(" and ")}</p></li>
          <li><a className={link} href="https://one.network/uk/kent">one.network</a><p className="text-soft">Roadworks and closures on local roads</p></li>
        </ul>
      </div>
    </Section>
  );
}

async function PlannedClosures({ towns }: { towns: Area[] }) {
  const all = await Promise.all(towns.map(async (town) => ({ town, closures: await getClosures(town) })));
  return (
    <Section title="Planned closures on major roads">
      {all.map(({ town, closures }) => (
        <div key={town.slug} className="mb-8">
          {towns.length > 1 && <h3 className="mb-2 font-serif text-xl font-bold">Around {town.name}</h3>}
          {closures.status === "unavailable" ? <Unavailable result={closures} /> : (
            <>
              <p className="mb-4 text-soft">
                Motorways and major A roads within {town.roadsKm} km of {town.name}, for the next two weeks. Works can be
                changed or cancelled at short notice, so check before you travel.
              </p>
              {closures.items.length ? <><ClosureMap area={town} items={closures.items} /><ClosureList items={closures.items} /></> : <p>National Highways lists no planned closures here.</p>}
            </>
          )}
          <Provenance result={closures} />
        </div>
      ))}
      {/* Wording required by the licence. */}
      <p className="text-sm text-soft">Powered by National Highways’ Transport Data Feeds</p>
    </Section>
  );
}

export async function RoadsView({ area }: { area?: Area }) {
  const { towns, name } = placeOf(area);
  const all = combineCollisionYears(await Promise.all(towns.map(getCollisionYears)));
  const council = area ? area.council : "districts we cover";
  const years = all.filter((y) => !y.provisional).slice(-5);
  const latest = years.at(-1);
  const head = (
    <ArticleHead section="Roads" byline={byline} title={`Roads in and around ${area ? name : towns.map((t) => t.name).join(" and ")}`}>
      Planned closures on major roads, and collisions that have injured people in the {council}.
    </ArticleHead>
  );
  if (!latest) {
    return (
      <>
        {head}
        <SectionStories section="Roads" area={area} />
        <div className="gutter grid gap-14 py-12"><PlannedClosures towns={towns} /><p className="bg-wash p-4">Collision figures are unavailable right now.</p><RightNow towns={towns} /></div>
      </>
    );
  }
  const early = all.find((y) => y.provisional && y.year > latest.year);
  const span = `${years[0].year} to ${latest.year}`;

  const byRoad = new Map<string, number>();
  for (const { name, count } of years.flatMap((y) => y.roads)) byRoad.set(name, (byRoad.get(name) ?? 0) + count);
  const unnumbered = byRoad.get(UNNUMBERED) ?? 0;
  byRoad.delete(UNNUMBERED);
  const roads = [...byRoad].sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <>
      {head}
      <SectionStories section="Roads" area={area} />
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <div className="grid min-w-0 content-start gap-14">
          <PlannedClosures towns={towns} />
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
            <p className="mb-4 text-soft">Numbered roads in the {council}, {span}. Busier and longer roads tend to have more, so this does not show which are the most dangerous.</p>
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
          <RightNow towns={towns} />
          <Section title="About these figures">
            <div className="grid gap-4">
              <p>They cover collisions on public roads in the {council} where someone was hurt and the police recorded it. Many minor ones are never reported.</p>
              <p>A collision at a junction is counted once, under the first road the police listed.</p>
              <p>We show totals only. We don&apos;t publish individual collisions or anything about the people in them.</p>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
