import type { Metadata } from "next";
import Link from "next/link";
import { CountySection } from "@/components/county-section";
import { Section } from "@/components/ui";
import { areas, collisionSource } from "@/lib/config";
import { getCollisionYears } from "@/lib/items";

export const metadata: Metadata = { title: "Travel" };

export default async function Travel() {
  const towns = await Promise.all(areas.map(async (area) => ({ area, years: await getCollisionYears(area) })));
  return (
    <CountySection section="Roads">
      {towns.map(({ area, years }) => {
        const latest = years.findLast((y) => !y.provisional);
        return (
          <Section key={area.slug} title={area.name} href={`/${area.slug}/roads`}>
            <p className="mb-4">
              {latest
                ? `${latest.total.toLocaleString("en-GB")} collisions injured someone in the ${area.council} in ${latest.year}: ${latest.fatal} fatal, ${latest.serious} serious and ${latest.slight} slight.`
                : "Collision figures are unavailable right now."}
            </p>
            <p><Link className="font-semibold text-kent-ink underline underline-offset-4" href={`/${area.slug}/roads`}>Planned closures and road figures for {area.name}</Link></p>
            <p className="mt-4 text-sm text-soft">Source: <a className="underline" href={collisionSource.url}>{collisionSource.publisher}</a>.</p>
          </Section>
        );
      })}
    </CountySection>
  );
}
