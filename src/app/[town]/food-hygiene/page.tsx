import type { Metadata } from "next";
import Link from "next/link";
import { SectionStories } from "@/components/section-stories";
import { HygieneExplorer, RatingChanges } from "@/components/hygiene-list";
import { ArticleHead, Provenance, Section, Unavailable } from "@/components/ui";
import { getHygiene, getRatingChanges } from "@/lib/items";
import { toSaved } from "@/lib/ratings";
import { areaFrom } from "@/lib/town";

export const metadata: Metadata = { title: "Food hygiene" };

export default async function FoodHygiene({ params }: PageProps<"/[town]/food-hygiene">) {
  const area = await areaFrom(params);
  const [hygiene, changes] = await Promise.all([getHygiene(area), getRatingChanges(area)]);
  const counts = hygiene.counts;
  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0;
  return (
    <>
      <ArticleHead section="Food hygiene" results={[hygiene]} title={`Food hygiene ratings in ${area.name}`}>
        Inspection scores for places serving or selling food in the {area.council}. Ratings run from 0 (urgent improvement needed) to 5 (very good). They describe the day of the inspection, and a
        business may have improved since.
      </ArticleHead>
      <SectionStories section="Food hygiene" area={area} />
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <Section title="Find a business">
          {hygiene.status === "unavailable" ? <Unavailable result={hygiene} /> : <HygieneExplorer town={area.slug} items={hygiene.items.map(toSaved)} />}
          <Provenance result={hygiene} />
          <p className="mt-4"><Link className="font-semibold text-kent-ink underline underline-offset-4" href={`/${area.slug}/businesses`}>Business directory</Link></p>
        </Section>
        <div className="grid content-start gap-14">
          {counts && total > 0 && (
            <Section title={`Ratings across the ${area.council}`}>
              <p className="mb-4">{Math.round(((counts["5"] ?? 0) / total) * 100)}% of rated food businesses have the top score.</p>
              <ul className="grid gap-3">
                {["5", "4", "3", "2", "1", "0"].map((r) => (
                  <li key={r}>
                    <div className="flex justify-between"><span>Rated {r}</span><span className="font-semibold tabular-nums">{(counts[r] ?? 0).toLocaleString("en-GB")}</span></div>
                    <div className={`mt-1 h-2.5 ${Number(r) <= 2 ? "bg-kent" : "bg-ink"}`} style={{ width: `${((counts[r] ?? 0) / total) * 100}%` }} aria-hidden />
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {changes.length > 0 && (
            <Section title="Changed ratings">
              <p className="mb-4 text-soft">Businesses whose score changed at their latest inspection, since we began keeping records.</p>
              <RatingChanges town={area.slug} changes={changes.slice(0, 20)} />
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
