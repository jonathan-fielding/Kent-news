import { site, type Area } from "@/lib/config";
import { getArticles } from "@/lib/items";
import { sectionLabel } from "@/lib/sections";
import type { Article } from "@/lib/articles";
import { ArticleList, forTown, LeadArticle } from "./article-list";
import { Section } from "./ui";

/** A section's stories, above its data. */
export async function SectionStories({ section, area }: { section: Article["section"]; area?: Area }) {
  const all = (await getArticles()).filter((a) => a.section === section);
  const [lead, ...more] = area ? forTown(all, area.slug) : all;
  const label = sectionLabel(section).toLowerCase();
  if (!lead) return <p className="gutter pt-10">There are no {label} stories for {area?.name ?? site.county} yet.</p>;
  return (
    <div className="gutter grid gap-10 pt-10">
      <LeadArticle article={lead} level="h2" />
      {more.length > 0 && <Section title={`More ${label} stories`}><ArticleList articles={more.slice(0, 8)} brief columns /></Section>}
    </div>
  );
}
