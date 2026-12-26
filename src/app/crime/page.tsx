import type { Metadata } from "next";
import { CountySection } from "@/components/county-section";
import { CrimeBars, Provenance, Section, Unavailable } from "@/components/ui";
import { areas } from "@/lib/config";
import { monthName } from "@/lib/format";
import { getCrime } from "@/lib/items";

export const metadata: Metadata = { title: "Crime" };

export default async function Crime() {
  const towns = await Promise.all(areas.map(async (area) => ({ area, crime: await getCrime(area) })));
  return (
    <CountySection section="Crime">
      {towns.map(({ area, crime }) => {
        const item = crime.items[0];
        return (
          <Section key={area.slug} title={area.name} href={`/${area.slug}/crime`}>
            {item ? (
              <>
                <p className="mb-4 text-soft">
                  {item.details.total.toLocaleString("en-GB")} crimes and incidents within a mile of the {area.centre} in {monthName(item.details.month)}
                </p>
                <CrimeBars item={item} limit={5} />
              </>
            ) : <Unavailable result={crime} />}
            <Provenance result={crime} />
          </Section>
        );
      })}
    </CountySection>
  );
}
