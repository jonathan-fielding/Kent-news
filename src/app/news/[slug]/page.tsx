import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleList, placeNames } from "@/components/article-list";
import { PlanningDetails } from "@/components/planning-details";
import { SectionArt } from "@/components/section-art";
import { Shell } from "@/components/shell";
import { Section } from "@/components/ui";
import { findArea } from "@/lib/config";
import { longDate } from "@/lib/format";
import { getArticles } from "@/lib/items";
import { sectionLabel, sections } from "@/lib/sections";

/** Every page is finished before it is sent, so an unknown article is a real 404. */
export const ensureStatic = "navigation";
export const instant = false;

export async function generateStaticParams() {
  const articles = await getArticles();
  // The build needs at least one, even before any article is written.
  return articles.length ? articles.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = (await getArticles()).find((a) => a.slug === slug);
  return article ? { title: article.headline, description: article.standfirst } : {};
}

export default async function ArticlePage({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  const articles = await getArticles();
  const article = articles.find((a) => a.slug === slug) ?? notFound();
  const area = article.towns.length === 1 ? findArea(article.towns[0]) : undefined;
  const more = articles.filter((a) => a !== article && a.section === article.section).slice(0, 4);
  return (
    <Shell area={area} section={sections.find((s) => s.section === article.section)!.path}>
      <div className="gutter grid gap-x-10 gap-y-12 py-10 lg:grid-cols-[2fr_1fr]">
        <article className="min-w-0 max-w-3xl">
          <p className="mb-3 text-sm text-soft">
            <Link href={area ? `/${area.slug}/news` : "/news"} className="underline">News</Link> / {sectionLabel(article.section)} / {placeNames(article)}
          </p>
          <h1 className="font-serif text-4xl leading-[1.1] font-bold text-balance md:text-5xl">{article.headline}</h1>
          <p className="mt-4 font-serif text-xl text-soft">{article.standfirst}</p>
          <p className="mt-4 border-b border-line pb-4 text-sm text-soft">
            Written automatically from data published by {article.source.name} | Published{" "}
            <time dateTime={article.published}>{longDate(article.published)}</time>
          </p>
          {article.corrections?.map((c) => (
            <p key={c.date + c.figure} className="mt-4 bg-wash p-4">
              <strong>Correction, {longDate(c.date)}:</strong> {c.note}
            </p>
          ))}
          {/* A planning story has a map, which says more than a picture would. */}
          {!article.application && <SectionArt section={article.section} className="mt-6 block aspect-video w-full" />}
          {article.body.map((p) => <p key={p} className="mt-5 font-serif text-xl leading-relaxed">{p}</p>)}
          {article.application && area && <PlanningDetails area={area} id={article.application} />}
          <p className="mt-8">
            <a href={article.source.url} className="font-semibold text-kent-ink underline underline-offset-4">
              See the source at {article.source.name}
            </a>
          </p>
        </article>
        {more.length > 0 && <Section title={`More ${sectionLabel(article.section).toLowerCase()} stories`}><ArticleList articles={more} /></Section>}
      </div>
    </Shell>
  );
}
