import { FrontPage } from "@/components/front-page";
import { OtherPublishers } from "@/components/other-publishers";
import { Shell } from "@/components/shell";
import { areas, linkOuts, site } from "@/lib/config";
import { getArticles, getFloods, getNow } from "@/lib/items";

/** Every town's news together. */
export default async function Home() {
  const [articles, floods, now] = await Promise.all([getArticles(), Promise.all(areas.map(getFloods)), getNow()]);
  return (
    <Shell>
      {/* Every town's check holds the whole county's notices, so one that answered is enough. */}
      <FrontPage articles={articles} now={now} floods={floods.find((f) => f.status !== "unavailable") ?? floods[0]} county={site.county} />
      <OtherPublishers links={linkOuts(areas)} />
    </Shell>
  );
}
