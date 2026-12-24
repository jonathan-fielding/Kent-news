import type { Metadata } from "next";
import { ArticleHead, MeetingList, Provenance, Section, Unavailable } from "@/components/ui";
import { getMeetings } from "@/lib/items";

export const metadata: Metadata = { title: "Council" };

export default async function Council() {
  const meetings = await getMeetings();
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
        <Section title="Look further">
          <ul className="grid gap-3">
            <li><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://ashford.moderngov.co.uk/mgCalendarMonthView.aspx">Meetings calendar</a></li>
            <li><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://abcportal.ashford.gov.uk/pr/s/register-view?c__r=Arcus_BE_Public_Register">Planning register</a></li>
            <li><a className="font-semibold text-kent-ink underline underline-offset-4" href="https://democracy.kent.gov.uk/">Kent County Council committees</a></li>
          </ul>
        </Section>
      </div>
    </>
  );
}
