import { forTown } from "@/components/article-list";
import { FrontPage } from "@/components/front-page";
import { OtherPublishers } from "@/components/other-publishers";
import { Scene } from "@/components/scene";
import { linkOuts } from "@/lib/config";
import { getArticles, getFloods, getNow } from "@/lib/items";
import { areaFrom } from "@/lib/town";

export default async function TownHome({ params }: PageProps<"/[town]">) {
  const area = await areaFrom(params);
  const [articles, floods, now] = await Promise.all([getArticles(), getFloods(area), getNow()]);
  return (
    <>
      <div className="bg-kent"><Scene area={area} className="block h-48 w-full md:h-72" /></div>
      <FrontPage articles={forTown(articles, area.slug)} now={now} floods={floods} county={area.county} area={area} />
      <OtherPublishers links={linkOuts([area])} />
    </>
  );
}
