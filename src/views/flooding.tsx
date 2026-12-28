import { SectionStories } from "@/components/section-stories";
import { ArticleHead, FloodList, Provenance, RiverGauges, Section, Unavailable } from "@/components/ui";
import { site, type Area } from "@/lib/config";
import { longDate, plural, shortDate } from "@/lib/format";
import { getFloods, getNotices, getRiverHistory, getRivers } from "@/lib/items";
import { placeOf } from "@/lib/places";

export async function FloodingView({ area }: { area?: Area }) {
  const { towns } = placeOf(area);
  const feeds = await Promise.all(towns.map(async (town) => ({
    floods: await getFloods(town), rivers: await getRivers(town), notices: await getNotices(town), history: await getRiverHistory(town),
  })));
  // Every town's check holds the whole county's notices, so one that answered is enough.
  const { floods } = feeds.find((f) => f.floods.status !== "unavailable") ?? feeds[0];
  const rivers = feeds.map((f) => f.rivers);
  const gauges = [...new Map(rivers.flatMap((r) => r.items).map((i) => [i.id, i])).values()];
  const live = new Set(floods.items.map((f) => f.link));
  // Each town saves the county's notices, so keep the newest for each place.
  const byPlace = new Map(feeds.flatMap((f) => f.notices).sort((a, b) => a.date.localeCompare(b.date)).map((n) => [n.title, n]));
  const recorded = [...byPlace.values()].filter((n) => !live.has(n.link)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  const histories = feeds.flatMap((f) => f.history ?? []);
  const history = histories.length ? {
    from: histories.map((h) => h.from).sort()[0],
    to: histories.map((h) => h.to).sort().at(-1)!,
    gauges: [...new Map(histories.flatMap((h) => h.gauges).map((g) => [g.gauge, g])).values()].sort((a, b) => a.name.localeCompare(b.name)),
  } : null;
  const near = area ? area.name : towns.map((t) => t.name).join(" and ");
  const active = floods.items.filter((f) => f.details.level <= 3).length;
  const title = floods.status === "unavailable" ? "Flood warnings are unavailable right now"
    : active ? `${plural(active, "flood notice")} in force in ${site.county}`
    : `No flood warnings in force in ${site.county}`;
  return (
    <>
      <ArticleHead section="Flooding" results={[floods, ...rivers]} title={title}>
        This page can lag behind events. If you are at risk, use the{" "}
        <a className="underline" href="https://check-for-flooding.service.gov.uk/">official flood service</a> or
        call Floodline on 0345 988 1188.
      </ArticleHead>
      <div className="gutter grid gap-14 py-12 lg:grid-cols-2">
        <Section title="Warnings and alerts">
          {floods.status === "unavailable" ? <Unavailable result={floods} />
            : floods.items.length ? <FloodList items={floods.items} />
            : <p>The Environment Agency lists no severe warnings, warnings or alerts for {site.county}.</p>}
          <Provenance result={floods} />
        </Section>
        <Section title={`River levels near ${near}`}>
          {gauges.length > 0 && (
            <>
              <p className="mb-5">The shaded band is each gauge&apos;s usual range. The solid mark is the latest reading.</p>
              <RiverGauges items={gauges} />
            </>
          )}
          {rivers.map((r) => r.status === "unavailable" ? <Unavailable key={r.area.slug} result={r} /> : <Provenance key={r.area.slug} result={r} />)}
        </Section>
        {recorded.length > 0 && (
          <Section title="Notices on record">
            <p className="mb-4 text-soft">The last notice we recorded for each area. This is a record, not a list of current warnings, and short notices can be missing.</p>
            {/* Plain on purpose: a past notice must not look like a live one. */}
            <ul className="divide-y divide-line">
              {recorded.map((n) => (
                <li key={n.id} className="py-3 first:pt-0">
                  <p className="font-semibold">{n.title}</p>
                  <p className="text-soft">{n.details.severity}, {longDate(n.date)}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}
        {history && (
          <Section title="Recent range">
            <p className="mb-4 text-soft">Lowest and highest levels, {shortDate(history.from)} to {shortDate(history.to)}, in metres on each gauge&apos;s own scale.</p>
            <table className="w-full text-left">
              <thead className="text-sm text-soft">
                <tr className="border-b border-line">
                  <th scope="col" className="py-2 font-semibold">Gauge</th>
                  <th scope="col" className="py-2 pl-4 text-right font-semibold">Lowest</th>
                  <th scope="col" className="py-2 pl-4 text-right font-semibold">Highest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {history.gauges.map((g) => (
                  <tr key={g.gauge}>
                    <th scope="row" className="py-2.5 align-top font-semibold">{g.name}</th>
                    <td className="py-2.5 pl-4 text-right align-top tabular-nums">{g.low.toFixed(2)}</td>
                    <td className="py-2.5 pl-4 text-right align-top tabular-nums">
                      {g.high.toFixed(2)}<span className="block text-sm text-soft">{shortDate(g.highDate)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        )}
      </div>
      <div className="pb-12"><SectionStories section="Flooding" area={area} /></div>
    </>
  );
}
