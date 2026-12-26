import { HygieneRows } from "@/components/hygiene-list";
import { ArticleList, forTown } from "@/components/article-list";
import { Latest, Lead, OtherPublishers, StoryCard } from "@/components/story";
import { CrimeBars, MeetingList, Provenance, RiverGauges, Section, Unavailable } from "@/components/ui";
import { linkOuts } from "@/lib/config";
import { monthName } from "@/lib/format";
import { getAll, getArticles, getNow } from "@/lib/items";
import { toSaved } from "@/lib/ratings";
import { areaFrom } from "@/lib/town";
import { buildStories, latestUpdates } from "@/lib/stories";

export default async function TownHome({ params }: PageProps<"/[town]">) {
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
      <Lead story={lead} now={now} area={area} />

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
          <Latest updates={updates} sample={updatesAreSample} />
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

      <div className="gutter pb-10">
        <Section title="Latest news" href={`/${area.slug}/news`}>
          <div className="max-w-3xl"><ArticleList articles={(forTown(await getArticles(), area.slug)).slice(0, 6)} /></div>
        </Section>
      </div>

      <OtherPublishers links={linkOuts([area])} />
    </>
  );
}
