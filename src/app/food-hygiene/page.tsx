import type { Metadata } from "next";
import Link from "next/link";
import { CountySection } from "@/components/county-section";
import { HygieneRows } from "@/components/hygiene-list";
import { Provenance, Section, Unavailable } from "@/components/ui";
import { areas } from "@/lib/config";
import { getHygiene } from "@/lib/items";
import { toSaved } from "@/lib/ratings";

export const metadata: Metadata = { title: "Food" };

export default async function Food() {
  const towns = await Promise.all(areas.map(async (area) => ({ area, hygiene: await getHygiene(area) })));
  return (
    <CountySection section="Food hygiene">
      {towns.map(({ area, hygiene }) => (
        <Section key={area.slug} title={area.name} href={`/${area.slug}/food-hygiene`}>
          {hygiene.status === "unavailable" ? <Unavailable result={hygiene} /> : (
            <>
              <p className="mb-4 text-soft">Latest inspections</p>
              <HygieneRows town={area.slug} items={hygiene.items.slice(0, 5).map(toSaved)} />
              <p className="mt-4"><Link className="font-semibold text-kent-ink underline underline-offset-4" href={`/${area.slug}/businesses`}>All food businesses in {area.name}</Link></p>
            </>
          )}
          <Provenance result={hygiene} />
        </Section>
      ))}
    </CountySection>
  );
}
