import Link from "next/link";
import type { Article } from "@/lib/articles";
import { findArea, site } from "@/lib/config";
import { shortDateYear } from "@/lib/format";

/** The places an article is about, or the county. */
export const placeNames = ({ towns }: Article) => towns.map((t) => findArea(t)?.name ?? t).join(", ") || site.county;

/** Those about one town, along with those about the whole county. */
export const forTown = (articles: Article[], town: string) => articles.filter((a) => !a.towns.length || a.towns.includes(town));

export function ArticleList({ articles }: { articles: Article[] }) {
  if (!articles.length) return <p>No articles yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {articles.map((a) => (
        <li key={a.slug} className="py-4 first:pt-0">
          <h3 className="font-serif text-xl leading-tight font-bold">
            <Link href={`/news/${a.slug}`} className="hover:underline">{a.headline}</Link>
          </h3>
          <p className="mt-1 text-soft">{a.standfirst}</p>
          <p className="mt-1 text-sm text-soft">
            <span className="font-semibold text-kent-ink">{a.section}</span> | {placeNames(a)} |{" "}
            <time dateTime={a.published}>{shortDateYear(a.published)}</time>
          </p>
        </li>
      ))}
    </ul>
  );
}
