import type { Metadata } from "next";
import { SectionStories } from "@/components/section-stories";
import { ArticleHead, FloodList, Provenance, RiverGauges, Section, Unavailable } from "@/components/ui";
import { getFloods, getNotices, getRiverHistory, getRivers } from "@/lib/items";
import { areaFrom } from "@/lib/town";
import { longDate, plural, shortDate } from "@/lib/format";

export const metadata: Metadata = { title: "Flooding" };

export default async function Flooding({ params }: PageProps<"/[town]/flooding">) {
  const area = await areaFrom(params);
  const [floods, rivers, notices, history] = await Promise.all([getFloods(area), getRivers(area), getNotices(area), getRiverHistory(area)]);
  const live = new Set(floods.items.map((f) => f.link));
  const recorded = notices.filter((n) => !live.has(n.link)).slice(0, 10);
  const active = floods.items.filter((f) => f.details.level <= 3).length;
  const title = floods.status === "unavailable" ? "Flood warnings are unavailable right now"
    : active ? `${plural(active, "flood notice")} in force in ${area.county}`
    : `No flood warnings in force in ${area.county}`;
  return (
    <>
      <ArticleHead section="Flooding" results={[floods, rivers]} title={title}>
        This page can lag behind events. If you are at risk, use the{" "}
        <a className="underline" href="https://check-for-flooding.service.gov.uk/">official flood service</a> or
        call Floodline on 0345 988 1188.
      </ArticleHead>
      <div className="gutter grid gap-14 py-12 lg:grid-cols-2">
        <Section title="Warnings and alerts">
          {floods.status === "unavailable" ? <Unavailable result={floods} />
            : floods.items.length ? <FloodList items={floods.items} />
            : <p>The Environment Agency lists no severe warnings, warnings or alerts for {area.county}.</p>}
          <Provenance result={floods} />
        </Section>
        <Section title={`River levels near ${area.name}`}>
          {rivers.status === "unavailable" ? <Unavailable result={rivers} /> : (
            <>
              <p className="mb-5">The shaded band is each gauge&apos;s usual range. The solid mark is the latest reading.</p>
              <RiverGauges items={rivers.items} />
            </>
          )}
          <Provenance result={rivers} />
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
