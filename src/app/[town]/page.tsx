import { forTown } from "@/components/article-list";
import { FrontPage } from "@/components/front-page";
import { OtherPublishers } from "@/components/other-publishers";
import { linkOuts } from "@/lib/config";
import { getArticles, getFloods } from "@/lib/items";
import { areaFrom } from "@/lib/town";

export default async function TownHome({ params }: PageProps<"/[town]">) {
  const area = await areaFrom(params);
  const [articles, floods] = await Promise.all([getArticles(), getFloods(area)]);
  return (
    <>
      <FrontPage articles={forTown(articles, area.slug)} floods={floods} county={area.county} area={area} />
      <OtherPublishers links={linkOuts([area])} />
    </>
  );
}
