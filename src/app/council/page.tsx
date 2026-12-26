import type { Metadata } from "next";
import { CountySection } from "@/components/county-section";
import { MeetingList, Provenance, Section, Unavailable } from "@/components/ui";
import { areas } from "@/lib/config";
import { getMeetings } from "@/lib/items";

export const metadata: Metadata = { title: "Council" };

export default async function Council() {
  const towns = await Promise.all(areas.map(async (area) => ({ area, meetings: await getMeetings(area) })));
  return (
    <CountySection section="Council">
      {towns.map(({ area, meetings }) => (
        <Section key={area.slug} title={area.name} href={`/${area.slug}/council`}>
          {meetings.status === "unavailable" ? <Unavailable result={meetings} /> : <MeetingList empty="The council lists no recent papers." items={meetings.items.slice(0, 5)} />}
          <Provenance result={meetings} />
        </Section>
      ))}
    </CountySection>
  );
}
