import type { Metadata } from "next";
import { BusinessDirectory } from "@/components/business-directory";
import { ArticleHead, Provenance, Section, Unavailable } from "@/components/ui";
import { getHygiene } from "@/lib/items";
import { toSaved } from "@/lib/ratings";
import { areaFrom } from "@/lib/town";

export async function generateMetadata({ params }: PageProps<"/[town]/businesses">): Promise<Metadata> {
  const area = await areaFrom(params);
  return {
    title: "Businesses",
    description: `Food businesses in the ${area.council} of ${area.name}, from restaurants and pubs to shops and caterers, with their food hygiene ratings.`,
  };
}

export default async function Businesses({ params }: PageProps<"/[town]/businesses">) {
  const area = await areaFrom(params);
  const hygiene = await getHygiene(area);
  const businesses = hygiene.items.map(toSaved)
    .sort((a, b) => a.business.localeCompare(b.business, "en-GB", { ignorePunctuation: true, numeric: true }));
  return (
    <>
      <ArticleHead section="Businesses" results={[hygiene]} title={`Food businesses in ${area.name}`}>
        Restaurants, pubs, shops, caterers and anywhere else in the {area.council} with a food hygiene rating.
      </ArticleHead>
      <div className="gutter max-w-5xl py-12">
        <Section title="Directory">
          {hygiene.status === "unavailable" ? <Unavailable result={hygiene} /> : <BusinessDirectory town={area.slug} items={businesses} />}
          <Provenance result={hygiene} />
        </Section>
      </div>
    </>
  );
}
