import type { Metadata } from "next";
import Link from "next/link";
import { ArticleHead, Section } from "@/components/ui";
import { planningSource } from "@/lib/config";
import { shortDateYear } from "@/lib/format";
import { getPlanning } from "@/lib/items";
import { applicationPath, stateName, summaryOf } from "@/lib/planning";
import { areaFrom } from "@/lib/town";

export const metadata: Metadata = { title: "Planning" };

export default async function Planning({ params }: PageProps<"/[town]/planning">) {
  const area = await areaFrom(params);
  const applications = await getPlanning(area);
  return (
    <>
      <ArticleHead section="Planning" byline={`Compiled automatically from ${planningSource.publisher} data`} title={`Larger building plans around ${area.name}`}>
        New applications to {area.committees.publisher} that could change the area, and what was decided.
      </ArticleHead>
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <Section title="Newest applications">
          {applications.length ? (
            <ul className="divide-y divide-line">
              {applications.map((a) => (
                <li key={a.id} className="py-4 first:pt-0">
                  <h3 className="font-serif text-xl leading-snug font-bold">
                    <Link href={applicationPath(area.slug, a)} className="underline-offset-4 hover:underline">{summaryOf(a, 140)}</Link>
                  </h3>
                  <p className="mt-1 text-base text-soft">
                    <span className="font-semibold text-kent-ink">{stateName(a.state)}</span>
                    {" | "}Received {shortDateYear(a.received)}
                    {a.district && ` | ${a.district}`}
                    {!a.location && " | No map"}
                  </p>
                </li>
              ))}
            </ul>
          ) : <p>We have no larger applications saved yet.</p>}
        </Section>
        <Section title="What is listed">
          <div className="grid gap-4">
            <p>Applications for full or outline permission that PlanIt rates Medium or Large in size.</p>
            <p>We leave out works to a single home, such as extensions, and requests to change or confirm an earlier permission.</p>
            <p>PlanIt can be some days behind the council. The {area.council} council&apos;s register is the official record.</p>
            <p className="text-sm text-soft">Source: <a className="underline" href={planningSource.url}>{planningSource.publisher}</a>.</p>
          </div>
        </Section>
      </div>
    </>
  );
}
