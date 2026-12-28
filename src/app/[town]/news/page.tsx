import type { Metadata } from "next";
import { ArticleList, forTown } from "@/components/article-list";
import { ArticleHead } from "@/components/ui";
import { getArticles } from "@/lib/items";
import { areaFrom } from "@/lib/town";

export const metadata: Metadata = { title: "News" };

const SHOWN = 60;

export default async function TownNews({ params }: PageProps<"/[town]/news">) {
  const area = await areaFrom(params);
  const articles = forTown(await getArticles(), area.slug);
  return (
    <>
      <ArticleHead section="News" byline="Written automatically from public data" title={`Latest ${area.name} news`} />
      <div className="gutter py-12"><div className="max-w-3xl"><ArticleList articles={articles.slice(0, SHOWN)} /></div></div>
    </>
  );
}
