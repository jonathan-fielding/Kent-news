import type { Metadata } from "next";
import { SectionStories } from "@/components/section-stories";
import { ArticleHead, MeetingList, Provenance, Section, Unavailable } from "@/components/ui";
import { monthName } from "@/lib/format";
import { getMeetingArchive, getMeetings } from "@/lib/items";
import { isUpcoming } from "@/lib/meetings";
import { areaFrom } from "@/lib/town";

export const metadata: Metadata = { title: "Council" };

export default async function Council({ params }: PageProps<"/[town]/council">) {
  const area = await areaFrom(params);
  const [meetings, archive] = await Promise.all([getMeetings(area), getMeetingArchive(area)]);
  const shown = new Set(meetings.items.map((m) => m.id));
  const earlier = Map.groupBy(archive.filter((m) => !shown.has(m.id)), (m) => m.date.slice(0, 7));
  const { publisher, system } = area.committees;
  const dated = system === "modern.gov";
  const upcoming = meetings.items.filter((m) => isUpcoming(m, meetings.checkedAt));
  const recent = meetings.items.filter((m) => !upcoming.includes(m));
  return (
    <>
      <ArticleHead section="Council" results={[meetings]} title={dated ? "What the council has published this week" : "Council meetings and their papers"}>
        {dated ? <>Agendas, minutes and decisions from {publisher}&apos;s committees. Links open the council&apos;s own papers.</>
          : <>Meetings of {publisher}&apos;s committees. Links open the council&apos;s own agenda and papers for each one.</>}
      </ArticleHead>
      <SectionStories section="Council" area={area} />
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <div className="grid content-start gap-14">
          {!dated && meetings.status !== "unavailable" && (
            <Section title="Coming up"><MeetingList items={upcoming} empty="No agendas are published for the next two months." /></Section>
          )}
          <Section title={dated ? "Latest papers" : "Past 30 days"}>
            {meetings.status === "unavailable" ? <Unavailable result={meetings} />
              : <MeetingList items={recent} empty={dated ? undefined : "The council lists no meetings in the past 30 days."} />}
            <Provenance result={meetings} />
          </Section>
        </div>
        {earlier.size > 0 && (
          <div className="lg:col-start-1">
            <Section title={dated ? "Earlier papers" : "Earlier meetings"}>
              {[...earlier].map(([month, items], i) => (
                <details key={month} open={i === 0} className="border-b border-line py-3 first:pt-0">
                  <summary className="cursor-pointer text-lg font-semibold">
                    {monthName(month)} <span className="font-normal text-soft">({items.length})</span>
                  </summary>
                  <div className="pt-4"><MeetingList items={items} /></div>
                </details>
              ))}
            </Section>
          </div>
        )}
        <div className="lg:col-start-2 lg:row-start-1"><Section title="Look further">
          <ul className="grid gap-3">
            {area.councilLinks.map((l) => (
              <li key={l.url}><a className="font-semibold text-kent-ink underline underline-offset-4" href={l.url}>{l.name}</a></li>
            ))}
            <li><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://democracy.kent.gov.uk/">Kent County Council committees</a></li>
          </ul>
        </Section></div>
      </div>
    </>
  );
}
