import { HygieneRows } from "@/components/hygiene-list";
import { Scene } from "@/components/scene";
import { CrimeBars, FloodList, MeetingList, Provenance, RiverGauges, Section, Unavailable } from "@/components/ui";
import { area, linkOuts } from "@/lib/config";
import { longDate, monthName } from "@/lib/format";
import { leadHeadline } from "@/lib/headline";
import { getAll, getNow } from "@/lib/items";

export default async function Home() {
  const [{ meetings, floods, rivers, hygiene, crime }, now] = await Promise.all([getAll(), getNow()]);
  const active = floods.items.filter((f) => f.details.level <= 3);
  const month = crime.items[0];
  const isSample = [floods, rivers].some((r) => r.status === "sample");

  return (
    <>
      <div className="bg-kent text-white">
        <div className="gutter pt-8 pb-6 md:pt-12">
          <p className="mb-3 text-lg">{longDate(now)}{isSample && " (sample data, not real)"}</p>
          <h1 className="max-w-4xl text-4xl leading-[1.05] font-extrabold tracking-tight text-balance md:text-[3.25rem]">
            {leadHeadline(floods, rivers)}
          </h1>
        </div>
        <Scene className="block h-56 w-full md:h-80" />
      </div>

      <div className="gutter grid gap-x-14 gap-y-12 py-12 md:grid-cols-2">
        <Section title="At the council" href="/council" more="All papers">
          {meetings.status === "unavailable" ? <Unavailable result={meetings} /> : <MeetingList items={meetings.items.slice(0, 5)} />}
          <Provenance result={meetings} />
        </Section>
        <Section title="Rivers and flooding" href="/flooding" more="All gauges">
          {floods.status === "unavailable" ? <Unavailable result={floods} />
            : active.length ? <FloodList items={active.slice(0, 3)} />
            : <p>No flood warnings or alerts are in force in {area.county}.</p>}
          <div className="mt-5">
            {rivers.status === "unavailable" ? <Unavailable result={rivers} /> : <RiverGauges items={rivers.items.slice(0, 4)} />}
          </div>
          <Provenance result={rivers} />
        </Section>
        <Section title="Latest food hygiene ratings" href="/food-hygiene" more="Search ratings">
          {hygiene.status === "unavailable" ? <Unavailable result={hygiene} /> : <HygieneRows items={hygiene.items.slice(0, 5)} />}
          <Provenance result={hygiene} />
        </Section>
        <Section title={month ? `Crime in ${monthName(month.details.month)}` : "Crime"} href="/crime" more="Full breakdown">
          {month ? (
            <>
              <p className="mb-5"><strong className="text-3xl">{month.details.total}</strong> crimes and anti-social behaviour incidents within a mile of the town centre</p>
              <CrimeBars item={month} limit={5} />
            </>
          ) : <Unavailable result={crime} />}
          <Provenance result={crime} />
        </Section>
      </div>

      <div className="bg-wash">
        <div className="gutter py-12">
          <h2 className="text-2xl font-bold tracking-tight">Straight from the source</h2>
          <p className="mt-1 mb-6 max-w-prose">We don&apos;t copy these publishers&apos; stories. Read them on their own sites.</p>
          <ul className="grid gap-x-14 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {linkOuts.map((l) => (
              <li key={l.url}>
                <a href={l.url} className="font-semibold text-kent-ink underline underline-offset-4">{l.name}</a>
                <p className="text-base text-soft">{l.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
