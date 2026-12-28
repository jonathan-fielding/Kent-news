import type { Metadata } from "next";
import { ArticleList } from "@/components/article-list";
import { Shell } from "@/components/shell";
import { ArticleHead } from "@/components/ui";
import { site } from "@/lib/config";
import { getArticles } from "@/lib/items";

export const metadata: Metadata = { title: "News" };

const SHOWN = 60;

export default async function News() {
  const articles = await getArticles();
  return (
    <Shell>
      <ArticleHead section="News" byline="Written automatically from public data" title={`Latest ${site.county} news`} />
      <div className="gutter py-12"><div className="max-w-3xl"><ArticleList articles={articles.slice(0, SHOWN)} /></div></div>
    </Shell>
  );
}
