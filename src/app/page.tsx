import { Shell } from "@/components/shell";
import { ArticleList } from "@/components/article-list";
import { Latest, Lead, OtherPublishers, StoryCard } from "@/components/story";
import { Section } from "@/components/ui";
import { areas, linkOuts } from "@/lib/config";
import { getAll, getArticles, getNow } from "@/lib/items";
import { buildCountyStories, latestCountyUpdates } from "@/lib/stories";

/** Every town's news together. */
export default async function Home() {
  const [feeds, now] = await Promise.all([Promise.all(areas.map(async (area) => ({ area, ...await getAll(area) }))), getNow()]);
  const [lead, ...others] = buildCountyStories(feeds, now);
  const updates = latestCountyUpdates(feeds, 12);
  const updatesAreSample = feeds.some((f) => [f.meetings, f.floods, f.hygiene].some((r) => r.status === "sample"));
  return (
    <Shell>
      <Lead story={lead} now={now} tags />
      <div className="gutter grid gap-x-10 gap-y-12 py-10 lg:grid-cols-[3fr_1fr]">
        <div className="grid content-start gap-x-8 gap-y-10 sm:grid-cols-2">
          {others.map((s) => <StoryCard key={s.id} story={s} tags />)}
        </div>
        <Latest updates={updates} sample={updatesAreSample} tags />
      </div>
      <div className="gutter pb-10">
        <Section title="Latest news" href="/news">
          <div className="max-w-3xl"><ArticleList articles={(await getArticles()).slice(0, 6)} /></div>
        </Section>
      </div>

      <OtherPublishers links={linkOuts(areas)} />
    </Shell>
  );
}
