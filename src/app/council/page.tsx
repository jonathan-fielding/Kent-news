import type { Metadata } from "next";
import { ArticleHead, MeetingList, Provenance, Section, Unavailable } from "@/components/ui";
import { monthName } from "@/lib/format";
import { getMeetingArchive, getMeetings } from "@/lib/items";

export const metadata: Metadata = { title: "Council" };

export default async function Council() {
  const [meetings, archive] = await Promise.all([getMeetings(), getMeetingArchive()]);
  const shown = new Set(meetings.items.map((m) => m.id));
  const earlier = Map.groupBy(archive.filter((m) => !shown.has(m.id)), (m) => m.date.slice(0, 7));
  return (
    <>
      <ArticleHead section="Council" results={[meetings]} title="What the council has published this week">
        Agendas, minutes and decisions from Ashford Borough Council&apos;s committees. Links open the council&apos;s own papers.
      </ArticleHead>
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <Section title="Latest papers">
          {meetings.status === "unavailable" ? <Unavailable result={meetings} /> : <MeetingList items={meetings.items} />}
          <Provenance result={meetings} />
        </Section>
        {earlier.size > 0 && (
          <div className="lg:col-start-1">
            <Section title="Earlier papers">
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
            <li><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://ashford.moderngov.co.uk/mgCalendarMonthView.aspx">Meetings calendar</a></li>
            <li><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://abcportal.ashford.gov.uk/pr/s/register-view?c__r=Arcus_BE_Public_Register">Planning register</a></li>
            <li><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://democracy.kent.gov.uk/">Kent County Council committees</a></li>
          </ul>
        </Section></div>
      </div>
    </>
  );
}
