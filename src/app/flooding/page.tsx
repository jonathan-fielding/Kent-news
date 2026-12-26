import type { Metadata } from "next";
import { CountySection } from "@/components/county-section";
import { FloodList, Provenance, RiverGauges, Section, Unavailable } from "@/components/ui";
import { areas, site } from "@/lib/config";
import { getFloods, getRivers } from "@/lib/items";

export const metadata: Metadata = { title: "Floods" };

export default async function Floods() {
  const towns = await Promise.all(areas.map(async (area) => ({ area, floods: await getFloods(area), rivers: await getRivers(area) })));
  // Every town's check holds the whole county's notices, so one that answered is enough.
  const { floods } = towns.find((t) => t.floods.status !== "unavailable") ?? towns[0];
  return (
    <CountySection
      section="Flooding"
      urgent={
        <div className="gutter pt-8">
          <Section title={`Warnings and alerts in ${site.county}`}>
            <p className="mb-4">
              This page can lag behind events. If you are at risk, use the{" "}
              <a className="underline" href="https://check-for-flooding.service.gov.uk/">official flood service</a> or call Floodline on 0345 988 1188.
            </p>
            {floods.status === "unavailable" ? <Unavailable result={floods} />
              : floods.items.length ? <FloodList items={floods.items} />
              : <p>The Environment Agency lists no severe warnings, warnings or alerts for {site.county}.</p>}
            <Provenance result={floods} />
          </Section>
        </div>
      }
    >
      {towns.map(({ area, rivers }) => (
        <Section key={area.slug} title={`River levels near ${area.name}`} href={`/${area.slug}/flooding`}>
          {rivers.status === "unavailable" ? <Unavailable result={rivers} /> : <RiverGauges items={rivers.items.slice(0, 4)} />}
          <Provenance result={rivers} />
        </Section>
      ))}
    </CountySection>
  );
}
