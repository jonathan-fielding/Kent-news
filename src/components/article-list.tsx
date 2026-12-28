import Link from "next/link";
import type { Article } from "@/lib/articles";
import { findArea, site } from "@/lib/config";
import { shortDateYear } from "@/lib/format";
import { sectionLabel } from "@/lib/sections";
import { SectionArt } from "./section-art";

/** The places an article is about, or the county. */
export const placeNames = ({ towns }: Article) => towns.map((t) => findArea(t)?.name ?? t).join(", ") || site.county;

/** Those about one town, along with those about the whole county. */
export const forTown = (articles: Article[], town: string) => articles.filter((a) => !a.towns.length || a.towns.includes(town));

function Meta({ article: a }: { article: Article }) {
  return (
    <p className="mt-2 text-sm text-soft">
      <span className="font-semibold text-kent-ink">{sectionLabel(a.section)}</span> | {placeNames(a)} |{" "}
      <time dateTime={a.published}>{shortDateYear(a.published)}</time>
    </p>
  );
}

const Headline = ({ article }: { article: Article }) => (
  <Link href={`/news/${article.slug}`} className="hover:underline">{article.headline}</Link>
);

/** The biggest story on a page: picture beside a large headline. */
export function LeadArticle({ article, level: Heading = "h1" }: { article: Article; level?: "h1" | "h2" }) {
  return (
    <article className="grid items-start gap-7 md:grid-cols-[3fr_2fr]">
      <SectionArt section={article.section} className="block aspect-video w-full" />
      <div>
        <Heading className="font-serif text-4xl leading-[1.08] font-bold text-balance md:text-[2.75rem]"><Headline article={article} /></Heading>
        <p className="mt-3 font-serif text-xl leading-normal">{article.standfirst}</p>
        <Meta article={article} />
      </div>
    </article>
  );
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article>
      <SectionArt section={article.section} className="mb-3 block aspect-video w-full" />
      <h2 className="font-serif text-xl leading-tight font-bold"><Headline article={article} /></h2>
      <p className="mt-2 text-soft">{article.standfirst}</p>
      <Meta article={article} />
    </article>
  );
}

/** Headlines one under another, with standfirsts unless `brief`. */
export function ArticleList({ articles, brief, columns }: { articles: Article[]; brief?: boolean; columns?: boolean }) {
  if (!articles.length) return <p>No articles yet.</p>;
  return (
    <ul className={columns ? "grid gap-x-8 md:grid-cols-2" : ""}>
      {articles.map((a) => (
        <li key={a.slug} className={`border-b border-line py-4 first:pt-0 ${columns ? "md:[&:nth-child(2)]:pt-0" : ""}`}>
          <h3 className={`font-serif leading-snug font-bold ${brief ? "text-lg" : "text-xl"}`}><Headline article={a} /></h3>
          {!brief && <p className="mt-1 text-soft">{a.standfirst}</p>}
          <Meta article={a} />
        </li>
      ))}
    </ul>
  );
}
