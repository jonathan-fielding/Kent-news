import Link from "next/link";
import { HygieneExplorer, RatingChanges } from "@/components/hygiene-list";
import { SectionStories } from "@/components/section-stories";
import { ArticleHead, Provenance, Section, Unavailable } from "@/components/ui";
import type { Area } from "@/lib/config";
import { getHygiene, getRatingChanges } from "@/lib/items";
import { placeOf } from "@/lib/places";
import { toSaved } from "@/lib/ratings";

export async function FoodHygieneView({ area }: { area?: Area }) {
  const { towns, name, base } = placeOf(area);
  const feeds = await Promise.all(towns.map(async (town) => ({ town, hygiene: await getHygiene(town), changes: await getRatingChanges(town) })));
  const items = feeds.flatMap(({ town, hygiene }) => hygiene.items.map((i) => ({ ...toSaved(i), town: town.slug })))
    .sort((a, b) => b.date.localeCompare(a.date));
  const changes = feeds.flatMap(({ town, changes }) => changes.map((c) => ({ ...c, town: town.slug }))).sort((a, b) => b.date.localeCompare(a.date));
  const counts: Record<string, number> = {};
  for (const [rating, n] of feeds.flatMap((f) => Object.entries(f.hygiene.counts ?? {}))) counts[rating] = (counts[rating] ?? 0) + n;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const where = area ? area.council : `${towns.map((t) => t.name).join(" and ")} areas`;
  return (
    <>
      <ArticleHead section="Food hygiene" results={feeds.map((f) => f.hygiene)} title={`Food hygiene ratings in ${name}`}>
        Inspection scores for places serving or selling food in the {where}. Ratings run from 0 (urgent improvement needed) to 5 (very good). They describe the day of the inspection, and a
        business may have improved since.
      </ArticleHead>
      <SectionStories section="Food hygiene" area={area} />
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <Section title="Find a business">
          {items.length > 0 && <HygieneExplorer items={items} />}
          {feeds.map(({ town, hygiene }) => hygiene.status === "unavailable"
            ? <Unavailable key={town.slug} result={hygiene} /> : <Provenance key={town.slug} result={hygiene} />)}
          <p className="mt-4"><Link className="font-semibold text-kent-ink underline underline-offset-4" href={`${base}/businesses`}>Business directory</Link></p>
        </Section>
        <div className="grid content-start gap-14">
          {total > 0 && (
            <Section title={`Ratings across ${area ? `the ${area.council}` : where}`}>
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
              <RatingChanges changes={changes.slice(0, 20)} />
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
