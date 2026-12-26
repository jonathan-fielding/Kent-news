import Link from "next/link";
import type { Article } from "@/lib/articles";
import type { Area } from "@/lib/config";
import { clockTime, plural } from "@/lib/format";
import { sections } from "@/lib/sections";
import type { FloodItem, SourceResult } from "@/lib/types";
import { ArticleCard, ArticleList, LeadArticle } from "./article-list";
import { Section, SampleTag } from "./ui";

const DAY = 86_400_000;

/** Removes and returns the first few that match. */
function take(from: Article[], count: number, match: (a: Article) => boolean = () => true) {
  const found = from.filter(match).slice(0, count);
  for (const a of found) from.splice(from.indexOf(a), 1);
  return found;
}

/**
 * A recent flood article leads. Otherwise council papers, which are frequent and short, give way to other news, as long
 * as it is from the past month.
 */
export function arrange(articles: Article[], now: string) {
  const rest = [...articles];
  const notCouncil = (a: Article) => a.section !== "Council" && Date.parse(now) - Date.parse(a.published) < 30 * DAY;
  const recentFlood = (a: Article) => a.section === "Flooding" && Date.parse(now) - Date.parse(a.published) < 2 * DAY;
  const [lead] = [recentFlood, notCouncil, () => true].reduce<Article[]>((found, match) => found.length ? found : take(rest, 1, match), []);
  const cards = take(rest, 3, notCouncil);
  cards.push(...take(rest, 3 - cards.length));
  const latest = take(rest, 5);
  const blocks = sections.map((s) => ({ ...s, articles: take(rest, 4, (a) => a.section === s.section) })).filter((b) => b.articles.length);
  return { lead, cards, latest, blocks };
}

/** What is in force now, from the live source. Articles only say what was issued. */
function FloodBanner({ floods, county, href }: { floods: SourceResult<FloodItem>; county: string; href: string }) {
  const active = floods.items.filter((f) => f.details.level <= 3).length;
  if (floods.status !== "unavailable" && !active) return null;
  return (
    <p className="gutter border-b border-line bg-wash py-3 font-semibold">
      {floods.status === "sample" && <SampleTag />}
      <Link href={href} className="underline underline-offset-4">
        {active ? `${plural(active, "flood notice")} in force in ${county}` : "We can't check flood warnings right now"}
      </Link>
      {active > 0 && <span className="font-normal text-soft"> Checked {clockTime(floods.checkedAt)}</span>}
    </p>
  );
}

/** The news for a town, or for the whole county without `area`. */
export function FrontPage({ articles, now, floods, county, area }: {
  articles: Article[]; now: string; floods: SourceResult<FloodItem>; county: string; area?: Area;
}) {
  const base = area ? `/${area.slug}` : "";
  const { lead, cards, latest, blocks } = arrange(articles, now);
  return (
    <>
      <FloodBanner floods={floods} county={county} href={`${base}/flooding`} />
      <div className="gutter grid gap-12 py-8">
        {lead ? <LeadArticle article={lead} /> : <h1 className="font-serif text-4xl font-bold">No news yet</h1>}
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-[3fr_1fr]">
          <div className="grid content-start gap-8 sm:grid-cols-3">
            {cards.map((a) => <ArticleCard key={a.slug} article={a} />)}
          </div>
          <aside className="bg-wash p-5">
            <h2 className="mb-4 border-b border-ink pb-2 font-serif text-2xl font-bold">Latest</h2>
            <ArticleList articles={latest} brief />
            <p className="mt-4"><Link href={`${base}/news`} className="font-semibold text-kent-ink underline underline-offset-4">All news</Link></p>
          </aside>
        </div>
        {blocks.map((b) => (
          <Section key={b.path} title={b.label} href={`${base}/${b.path}`}>
            <ArticleList articles={b.articles} brief columns />
          </Section>
        ))}
      </div>
    </>
  );
}
