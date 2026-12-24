import Link from "next/link";
import { HygieneRows } from "@/components/hygiene-list";
import { Scene } from "@/components/scene";
import { SectionArt } from "@/components/section-art";
import { CrimeBars, MeetingList, Provenance, RiverGauges, SampleTag, Section, Unavailable } from "@/components/ui";
import { linkOuts } from "@/lib/config";
import { monthName, shortDate } from "@/lib/format";
import { getAll } from "@/lib/items";
import { buildStories, latestUpdates, type Story } from "@/lib/stories";

function Meta({ story }: { story: Story }) {
  return (
    <p className="mt-2 text-sm text-soft">
      {story.sample && <SampleTag />}
      <span className="font-semibold text-kent-ink">{story.section}</span> | {story.dateline}
    </p>
  );
}

function Lead({ story }: { story: Story }) {
  return (
    <article>
      <Link href={story.href} className="group block">
        <Scene className="mb-4 block aspect-[16/9] w-full" />
        <h1 className="font-serif text-4xl leading-[1.08] font-bold text-balance group-hover:underline md:text-[2.75rem]">{story.headline}</h1>
      </Link>
      <p className="mt-3 font-serif text-xl leading-normal text-soft">{story.standfirst}</p>
      <Meta story={story} />
    </article>
  );
}

function Secondary({ story }: { story: Story }) {
  return (
    <article className="grid grid-cols-[2fr_3fr] gap-4 border-t border-line pt-5 first:border-0 first:pt-0 md:block">
      <SectionArt section={story.section} className="mb-3 block aspect-video w-full " />
      <div>
        <h2 className="font-serif text-xl leading-tight font-bold">
          <Link href={story.href} className="hover:underline">{story.headline}</Link>
        </h2>
        <p className="mt-2 hidden text-soft md:block">{story.standfirst}</p>
        <Meta story={story} />
      </div>
    </article>
  );
}

/** Fills the space under the lead with an image beside the text. */
function Wide({ story }: { story: Story }) {
  return (
    <article className="grid grid-cols-[2fr_3fr] gap-4 border-t border-line pt-5">
      <SectionArt section={story.section} className="block aspect-video w-full" />
      <div>
        <h2 className="font-serif text-xl leading-tight font-bold">
          <Link href={story.href} className="hover:underline">{story.headline}</Link>
        </h2>
        <p className="mt-2 hidden text-soft md:block">{story.standfirst}</p>
        <Meta story={story} />
      </div>
    </article>
  );
}

export default async function Home() {
  const feeds = await getAll();
  const { meetings, rivers, hygiene, crime, floods } = feeds;
  const [lead, ...others] = buildStories(feeds);
  const updates = latestUpdates(feeds, 8);
  const month = crime.items[0];
  const updatesAreSample = [meetings, floods, hygiene].some((r) => r.status === "sample");

  return (
    <div className="gutter">
      <div className="grid gap-x-8 gap-y-10 py-8 md:grid-cols-[2fr_1fr] lg:grid-cols-[2.2fr_1fr_1fr]">
        {lead ? (
          <div className="grid content-start gap-6">
            <Lead story={lead} />
            {others.slice(2).map((s) => <Wide key={s.id} story={s} />)}
          </div>
        ) : (
          <div>
            <h1 className="font-serif text-4xl leading-tight font-bold">We can&apos;t reach our sources right now</h1>
            <p className="mt-3 text-lg">We try again every few minutes. Meanwhile, the publishers&apos; own sites are linked below.</p>
          </div>
        )}
        <div className="grid content-start gap-5 md:border-l md:border-line md:pl-8">
          {others.slice(0, 2).map((s) => <Secondary key={s.id} story={s} />)}
        </div>
        <aside className="border-t-4 border-kent pt-2 md:col-span-2 lg:col-span-1">
          <h2 className="mb-3 font-serif text-2xl font-bold">Latest</h2>
          {updatesAreSample && <SampleTag />}
          {updates.length ? (
            <ol className="divide-y divide-line md:columns-2 md:gap-8 lg:columns-1">
              {updates.map((u) => (
                <li key={u.id} className="break-inside-avoid py-2.5">
                  <p className="text-sm text-soft"><time dateTime={u.date}>{shortDate(u.date)}</time> | {u.section}</p>
                  <a href={u.link} className="leading-snug font-semibold hover:underline">{u.text}</a>
                </li>
              ))}
            </ol>
          ) : <p>No recent updates.</p>}
        </aside>
      </div>

      <div className="grid gap-x-8 gap-y-10 pb-10 md:grid-cols-2 lg:grid-cols-4">
        <Section title="Council" href="/council">
          {meetings.status === "unavailable" ? <Unavailable result={meetings} /> : <MeetingList items={meetings.items.slice(0, 4)} />}
          <Provenance result={meetings} />
        </Section>
        <Section title="Crime" href="/crime">
          {month ? (
            <>
              <p className="mb-4 text-soft">Largest categories, {monthName(month.details.month)}</p>
              <CrimeBars item={month} limit={5} />
            </>
          ) : <Unavailable result={crime} />}
          <Provenance result={crime} />
        </Section>
        <Section title="Food hygiene" href="/food-hygiene">
          {hygiene.status === "unavailable" ? <Unavailable result={hygiene} /> : <HygieneRows items={hygiene.items.slice(0, 4)} />}
          <Provenance result={hygiene} />
        </Section>
        <Section title="River levels" href="/flooding">
          {rivers.status === "unavailable" ? <Unavailable result={rivers} /> : (
            <>
              <p className="mb-4 text-soft">Shaded band shows the usual range</p>
              <RiverGauges items={rivers.items.slice(0, 4)} />
            </>
          )}
          <Provenance result={rivers} />
        </Section>
      </div>

      <div className="pb-8">
        <Section title="From other publishers">
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {linkOuts.map((l) => (
              <li key={l.url}>
                <a href={l.url} className="font-serif text-lg leading-snug font-bold hover:underline">{l.name}</a>
                <p className="text-soft">{l.note}</p>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}
