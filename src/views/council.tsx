import { SectionStories } from "@/components/section-stories";
import { ArticleHead, MeetingList, Provenance, Section, Unavailable } from "@/components/ui";
import type { Area } from "@/lib/config";
import { monthName } from "@/lib/format";
import { getMeetingArchive, getMeetings } from "@/lib/items";
import { isUpcoming } from "@/lib/meetings";
import { placeOf } from "@/lib/places";
import type { MeetingItem } from "@/lib/types";

const link = "font-semibold text-kent-ink underline underline-offset-4";
const newestFirst = (a: MeetingItem, b: MeetingItem) => b.date.localeCompare(a.date);

export async function CouncilView({ area }: { area?: Area }) {
  const { towns } = placeOf(area);
  const feeds = await Promise.all(towns.map(async (town) => ({ town, meetings: await getMeetings(town), archive: await getMeetingArchive(town) })));
  // With more than one council on the page, each entry says whose it is.
  const whose = area ? undefined : Object.fromEntries(towns.map((t) => [t.slug, t.committees.publisher]));
  const all = feeds.flatMap((f) => f.meetings.items);
  const shown = new Set(all.map((m) => m.id));
  const earlier = Map.groupBy(feeds.flatMap((f) => f.archive).filter((m) => !shown.has(m.id)).sort(newestFirst), (m) => m.date.slice(0, 7));
  const upcoming = feeds.flatMap((f) => f.meetings.items.filter((m) => isUpcoming(m, f.meetings.checkedAt))).sort((a, b) => a.date.localeCompare(b.date));
  const recent = all.filter((m) => !upcoming.includes(m)).sort(newestFirst);
  const dated = towns.every((t) => t.committees.system === "modern.gov");
  const listsMeetings = towns.some((t) => t.committees.system === "qualigraf");
  const answered = feeds.some((f) => f.meetings.status !== "unavailable");
  const publishers = new Intl.ListFormat("en-GB").format(towns.map((t) => t.committees.publisher));
  return (
    <>
      <ArticleHead section="Council" results={feeds.map((f) => f.meetings)}
        title={dated ? "What the council has published this week" : area ? "Council meetings and their papers" : "Council meetings and papers across Kent"}>
        {dated ? <>Agendas, minutes and decisions from {publishers}&apos;s committees. Links open the council&apos;s own papers.</>
          : <>Committees of {publishers}. Links open each council&apos;s own agenda and papers.</>}
      </ArticleHead>
      <SectionStories section="Council" area={area} />
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <div className="grid content-start gap-14">
          {listsMeetings && answered && (
            <Section title="Coming up"><MeetingList whose={whose} items={upcoming} empty="No agendas are published for the next two months." /></Section>
          )}
          <Section title={dated ? "Latest papers" : area ? "Past 30 days" : "Recent papers and meetings"}>
            {answered && <MeetingList whose={whose} items={recent} empty={dated ? undefined : "The councils list nothing recent."} />}
            {feeds.map((f) => f.meetings.status === "unavailable"
              ? <Unavailable key={f.town.slug} result={f.meetings} />
              : <Provenance key={f.town.slug} result={f.meetings} />)}
          </Section>
        </div>
        {earlier.size > 0 && (
          <div className="lg:col-start-1">
            <Section title={dated ? "Earlier papers" : "Earlier papers and meetings"}>
              {[...earlier].map(([month, items], i) => (
                <details key={month} open={i === 0} className="border-b border-line py-3 first:pt-0">
                  <summary className="cursor-pointer text-lg font-semibold">
                    {monthName(month)} <span className="font-normal text-soft">({items.length})</span>
                  </summary>
                  <div className="pt-4"><MeetingList whose={whose} items={items} /></div>
                </details>
              ))}
            </Section>
          </div>
        )}
        <div className="lg:col-start-2 lg:row-start-1"><Section title="Look further">
          <ul className="grid gap-3">
            {towns.flatMap((t) => t.councilLinks.map((l) => (
              <li key={l.url}><a className={link} href={l.url}>{area ? l.name : `${t.name}: ${l.name.toLowerCase()}`}</a></li>
            )))}
            <li><a className={link} href="https://democracy.kent.gov.uk/">Kent County Council committees</a></li>
          </ul>
        </Section></div>
      </div>
    </>
  );
}
