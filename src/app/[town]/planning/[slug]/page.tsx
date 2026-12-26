import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LocatorMap, StreetMap } from "@/components/site-map";
import { ArticleHead, Section } from "@/components/ui";
import { findArea, planningSource, type Area } from "@/lib/config";
import { shortDateYear } from "@/lib/format";
import { getNow, getPlanning, getSiteMap } from "@/lib/items";
import { applicationSlug, headlineOf, isWaiting, stateName, summaryOf } from "@/lib/planning";
import { areaFrom } from "@/lib/town";

export const instant = false;

export async function generateStaticParams({ params }: { params: { town: string } }) {
  const area = findArea(params.town);
  const applications = area ? await getPlanning(area) : [];
  // The build needs at least one, even before anything is saved.
  return applications.length ? applications.map((a) => ({ slug: applicationSlug(a) })) : [{ slug: "none" }];
}

const find = async (area: Area, slug: string) => (await getPlanning(area)).find((a) => applicationSlug(a) === slug);

export async function generateMetadata({ params }: PageProps<"/[town]/planning/[slug]">): Promise<Metadata> {
  const application = await find(await areaFrom(params), (await params).slug);
  return application ? { title: summaryOf(application, 60), description: application.description } : { title: "Planning application" };
}

export default async function PlanningApplication({ params }: PageProps<"/[town]/planning/[slug]">) {
  const area = await areaFrom(params);
  const a = await find(area, (await params).slug);
  if (!a) notFound();
  const [map, now] = await Promise.all([getSiteMap(area, a), getNow()]);
  const open = isWaiting(a) && a.commentsBy !== null && a.commentsBy >= now.slice(0, 10);
  const place = a.district ? `in ${a.district}, ${area.name} ${area.council}` : `in the ${area.name} ${area.council}`;
  return (
    <>
      <ArticleHead section="Planning" byline={`Compiled automatically from ${planningSource.publisher} data`} title={headlineOf(a)}>
        {a.decided ? `Decided on ${shortDateYear(a.decided)}` : `Received on ${shortDateYear(a.received)}`}, for a site {place}.
      </ArticleHead>
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <div className="grid min-w-0 content-start gap-14">
          <Section title="What is proposed">
            <p className="max-w-prose font-serif text-xl leading-normal">{a.description}</p>
          </Section>
          <Section title="Where it is">
            {!a.location ? (
              <p className="bg-wash p-4">The data we use gives no location for this application, so there is no map. <a className="underline" href={a.link}>The council&apos;s record</a> gives the address.</p>
            ) : map ? (
              <StreetMap map={map} label={`Map of the streets around the site. ${map.streets.length ? `Nearby: ${map.streets.map((s) => s.name).join(", ")}.` : ""}`} />
            ) : (
              <p className="mb-4 bg-wash p-4">The street map for this site is not drawn yet. The map below shows roughly where it is.</p>
            )}
          </Section>
          {map && (map.places.length > 0 || map.streets.length > 0) && (
            <Section title="Near the site">
              {map.streets.length > 0 && <p className="mb-4">Streets close by include {map.streets.slice(0, 4).map((s) => s.name).join(", ")}.</p>}
              {map.places.length > 0 && (
                <ol className="divide-y divide-line">
                  {map.places.map((p, i) => (
                    <li key={`${p.kind} ${p.name}`} className="flex flex-wrap items-baseline justify-between gap-x-6 py-2.5">
                      <span><span className="mr-2 font-bold tabular-nums">{i + 1}.</span>{p.name} <span className="text-soft">({p.kind.toLowerCase()})</span></span>
                      <span className="tabular-nums">about {p.metres} m</span>
                    </li>
                  ))}
                </ol>
              )}
              <p className="mt-4 text-sm text-soft">Distances are in a straight line. Places come from OpenStreetMap and some may be missing.</p>
            </Section>
          )}
        </div>
        <div className="grid content-start gap-14">
          <Section title="Have your say">
            <div className="grid gap-4">
              <p className="font-semibold">{stateName(a.state)}</p>
              {open && <p>The council lists {shortDateYear(a.commentsBy!)} as the last day for comments.</p>}
              {isWaiting(a) && !open && <p>Check the council&apos;s record to see whether it is still taking comments.</p>}
              <p><a className="font-semibold text-kent-ink underline underline-offset-4" href={a.link}>Read the plans on the council&apos;s website</a></p>
            </div>
          </Section>
          <Section title="Details">
            <dl className="grid gap-4">
              <div><dt className="font-semibold">Reference</dt><dd>{a.id}</dd></div>
              {a.kind && <div><dt className="font-semibold">Type</dt><dd>{a.kind}</dd></div>}
              <div><dt className="font-semibold">Size</dt><dd>{a.size}, as rated by {planningSource.publisher}</dd></div>
              {a.homes && <div><dt className="font-semibold">Homes</dt><dd>{a.homes.toLocaleString("en-GB")}</dd></div>}
              <div><dt className="font-semibold">Received</dt><dd>{shortDateYear(a.received)}</dd></div>
            </dl>
            <p className="mt-6"><Link className="underline" href={`/${area.slug}/planning`}>All larger applications</Link></p>
          </Section>
          {a.location && <Section title="In the wider area"><LocatorMap area={area} location={a.location} /></Section>}
        </div>
      </div>
    </>
  );
}
