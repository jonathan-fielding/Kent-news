import type { Metadata } from "next";
import { ArticleHead, FloodList, Provenance, RiverGauges, Section, Unavailable } from "@/components/ui";
import { area } from "@/lib/config";
import { getFloods, getRivers } from "@/lib/items";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Flooding" };

export default async function Flooding() {
  const [floods, rivers] = await Promise.all([getFloods(), getRivers()]);
  const active = floods.items.filter((f) => f.details.level <= 3).length;
  const title = floods.status === "unavailable" ? "Flood warnings are unavailable right now"
    : active ? `${plural(active, "flood notice")} in force in ${area.county}`
    : `No flood warnings in force in ${area.county}`;
  return (
    <>
      <ArticleHead section="Flooding" results={[floods, rivers]} title={title}>
        This page can lag behind events. If you are at risk, use the{" "}
        <a className="underline" href="https://check-for-flooding.service.gov.uk/">official flood service</a> or
        call Floodline on 0345 988 1188.
      </ArticleHead>
      <div className="gutter grid gap-14 py-12 lg:grid-cols-2">
        <Section title="Warnings and alerts">
          {floods.status === "unavailable" ? <Unavailable result={floods} />
            : floods.items.length ? <FloodList items={floods.items} />
            : <p>The Environment Agency lists no severe warnings, warnings or alerts for {area.county}.</p>}
          <Provenance result={floods} />
        </Section>
        <Section title={`River levels near ${area.name}`}>
          {rivers.status === "unavailable" ? <Unavailable result={rivers} /> : (
            <>
              <p className="mb-5">The shaded band is each gauge&apos;s usual range. The solid mark is the latest reading.</p>
              <RiverGauges items={rivers.items} />
            </>
          )}
          <Provenance result={rivers} />
        </Section>
      </div>
    </>
  );
}
