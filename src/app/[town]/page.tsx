import Link from "next/link";
import { HygieneRows } from "@/components/hygiene-list";
import { Scene } from "@/components/scene";
import { SectionArt } from "@/components/section-art";
import { CrimeBars, MeetingList, Provenance, RiverGauges, SampleTag, Section, Unavailable } from "@/components/ui";
import { linkOuts } from "@/lib/config";
import { longDate, monthName, shortDate } from "@/lib/format";
import { getAll, getNow } from "@/lib/items";
import { toSaved } from "@/lib/ratings";
import { areaFrom } from "@/lib/town";
import { buildStories, latestUpdates, type Story } from "@/lib/stories";

function Meta({ story }: { story: Story }) {
  return (
    <p className="mt-2 text-sm text-soft">
      {story.sample && <SampleTag />}
      <span className="font-semibold text-kent-ink">{story.section}</span> | {story.dateline}
    </p>
  );
}

function StoryCard({ story }: { story: Story }) {
  return (
    <article className="grid grid-cols-[2fr_3fr] content-start gap-4 sm:block">
      <SectionArt section={story.section} className="block aspect-video w-full sm:mb-3" />
      <div>
        <h2 className="font-serif text-xl leading-tight font-bold">
          <Link href={story.href} className="hover:underline">{story.headline}</Link>
        </h2>
        <p className="mt-2 hidden text-soft sm:block">{story.standfirst}</p>
        <Meta story={story} />
      </div>
    </article>
  );
}

export default async function Home({ params }: PageProps<"/[town]">) {
  const area = await areaFrom(params);
  const [feeds, now] = await Promise.all([getAll(area), getNow()]);
  const stories = { area, ...feeds };
  const { meetings, rivers, hygiene, crime, floods } = feeds;
  const [lead, ...others] = buildStories(stories);
  const updates = latestUpdates(stories, 8);
  const month = crime.items[0];
  const updatesAreSample = [meetings, floods, hygiene].some((r) => r.status === "sample");

  return (
    <>
      <div className="bg-kent text-white">
        <div className="gutter pt-8 pb-6 md:pt-10">
          <p className="mb-5 text-lg">{longDate(now)}</p>
          {lead ? (
            <article>
              <p className="mb-2">
                {lead.sample && <SampleTag />}
                <span className="font-semibold">{lead.section}</span> | {lead.dateline}
              </p>
              <h1 className="max-w-4xl font-serif text-4xl leading-[1.05] font-bold text-balance md:text-[3.25rem]">
                <Link href={lead.href} className="hover:underline">{lead.headline}</Link>
              </h1>
              <p className="mt-3 max-w-3xl font-serif text-xl leading-normal">{lead.standfirst}</p>
            </article>
          ) : (
            <>
              <h1 className="font-serif text-4xl leading-tight font-bold">We can&apos;t reach our sources right now</h1>
              <p className="mt-3 text-lg">We try again every few minutes. Meanwhile, the publishers&apos; own sites are linked below.</p>
            </>
          )}
        </div>
        <Scene area={area} className="block h-48 w-full md:h-72" />
      </div>

      <div className="gutter grid gap-x-10 gap-y-12 py-10 lg:grid-cols-[3fr_1fr]">
        <div className="grid content-start gap-x-8 gap-y-10 sm:grid-cols-3">
          {others.map((s) => <StoryCard key={s.id} story={s} />)}
          <Section title="Council" href={`/${area.slug}/council`}>
            {meetings.status === "unavailable" ? <Unavailable result={meetings} /> : <MeetingList empty="The council lists no recent papers." items={meetings.items.slice(0, 4)} />}
            <Provenance result={meetings} />
          </Section>
          <Section title="Crime" href={`/${area.slug}/crime`}>
            {month ? (
              <>
                <p className="mb-4 text-soft">Largest categories, {monthName(month.details.month)}</p>
                <CrimeBars item={month} limit={5} />
              </>
            ) : <Unavailable result={crime} />}
            <Provenance result={crime} />
          </Section>
          <Section title="Food hygiene" href={`/${area.slug}/food-hygiene`}>
            {hygiene.status === "unavailable" ? <Unavailable result={hygiene} /> : <HygieneRows town={area.slug} items={hygiene.items.slice(0, 4).map(toSaved)} />}
            <Provenance result={hygiene} />
          </Section>
        </div>
        <div className="grid content-start gap-10 sm:grid-cols-2 lg:grid-cols-1">
          <aside className="bg-wash p-5">
            <h2 className="mb-2 font-serif text-2xl font-bold">Latest</h2>
            {updatesAreSample && <SampleTag />}
            {updates.length ? (
              <ol className="divide-y divide-line">
                {updates.map((u) => (
                  <li key={u.id} className="py-2.5 last:pb-0">
                    <p className="text-sm text-soft"><time dateTime={u.date}>{shortDate(u.date)}</time> | {u.section}</p>
                    <Link href={u.link} className="block leading-snug font-semibold hover:underline">{u.text}</Link>
                  </li>
                ))}
              </ol>
            ) : <p>No recent updates.</p>}
          </aside>
          <Section title="River levels" href={`/${area.slug}/flooding`}>
            {rivers.status === "unavailable" ? <Unavailable result={rivers} /> : (
              <>
                <p className="mb-4 text-soft">Shaded band shows the usual range</p>
                <RiverGauges items={rivers.items.slice(0, 3)} />
              </>
            )}
            <Provenance result={rivers} />
          </Section>
        </div>
      </div>

      <div className="bg-wash">
        <div className="gutter py-10">
          <h2 className="mb-4 font-serif text-2xl font-bold">From other publishers</h2>
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {linkOuts(area).map((l) => (
              <li key={l.url}>
                <a href={l.url} className="font-serif text-lg leading-snug font-bold hover:underline">{l.name}</a>
                <p className="text-soft">{l.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
