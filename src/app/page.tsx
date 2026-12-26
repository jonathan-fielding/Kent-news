import { FrontPage } from "@/components/front-page";
import { OtherPublishers } from "@/components/other-publishers";
import { Scene } from "@/components/scene";
import { Shell } from "@/components/shell";
import { areas, linkOuts, site } from "@/lib/config";
import { getArticles, getFloods } from "@/lib/items";

/** Every town's news together. */
export default async function Home() {
  const [articles, floods] = await Promise.all([getArticles(), Promise.all(areas.map(getFloods))]);
  return (
    <Shell>
      <div className="bg-kent"><Scene className="block h-48 w-full md:h-72" /></div>
      {/* Every town's check holds the whole county's notices, so one that answered is enough. */}
      <FrontPage articles={articles} floods={floods.find((f) => f.status !== "unavailable") ?? floods[0]} county={site.county} />
      <OtherPublishers links={linkOuts(areas)} />
    </Shell>
  );
}
