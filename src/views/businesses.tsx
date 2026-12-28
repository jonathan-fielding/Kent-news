import { BusinessDirectory } from "@/components/business-directory";
import { ArticleHead, Provenance, Section, Unavailable } from "@/components/ui";
import type { Area } from "@/lib/config";
import { getHygiene } from "@/lib/items";
import { placeOf } from "@/lib/places";
import { toSaved } from "@/lib/ratings";

export async function BusinessesView({ area }: { area?: Area }) {
  const { towns, name } = placeOf(area);
  const feeds = await Promise.all(towns.map(async (town) => ({ town, hygiene: await getHygiene(town) })));
  const businesses = feeds.flatMap(({ town, hygiene }) => hygiene.items.map((i) => ({ ...toSaved(i), town: town.slug })))
    .sort((a, b) => a.business.localeCompare(b.business, "en-GB", { ignorePunctuation: true, numeric: true }));
  return (
    <>
      <ArticleHead section="Businesses" results={feeds.map((f) => f.hygiene)} title={`Food businesses in ${name}`}>
        Restaurants, pubs, shops, caterers and anywhere else in the {area ? area.council : `${towns.map((t) => t.name).join(" and ")} areas`} with a food hygiene rating.
      </ArticleHead>
      <div className="gutter max-w-5xl py-12">
        <Section title="Directory">
          {businesses.length > 0 && <BusinessDirectory items={businesses} />}
          {feeds.map(({ town, hygiene }) => hygiene.status === "unavailable"
            ? <Unavailable key={town.slug} result={hygiene} /> : <Provenance key={town.slug} result={hygiene} />)}
        </Section>
      </div>
    </>
  );
}
