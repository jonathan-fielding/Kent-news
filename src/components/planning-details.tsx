import Link from "next/link";
import type { Area } from "@/lib/config";
import { planningSource } from "@/lib/config";
import { shortDateYear } from "@/lib/format";
import { getNearby, getNow, getPlanning } from "@/lib/items";
import { isWaiting, stateName } from "@/lib/planning";
import { SiteMap } from "./site-map";
import { Section } from "./ui";

const strong = "font-semibold text-kent-ink underline underline-offset-4";

/** What a planning article shows below its text: where the site is, and how things stand now. */
export async function PlanningDetails({ area, id }: { area: Area; id: string }) {
  const a = (await getPlanning(area)).find((x) => x.id === id);
  if (!a) return null;
  const [nearby, now] = await Promise.all([getNearby(area, a), getNow()]);
  const open = isWaiting(a) && a.commentsBy !== null && a.commentsBy >= now.slice(0, 10);
  return (
    <div className="mt-10 grid gap-10">
      <Section title="Where it is">
        {a.address && <p className="mb-4 text-xl font-semibold">{a.address}{a.district && `, ${a.district}`}</p>}
        {a.location ? (
          <>
            {!a.location.exact && (
              <p className="mb-3 bg-wash p-4">
                <strong>This map is approximate.</strong> We only know the site&apos;s postcode, so the circle marks that
                part of {area.name} {area.council}, not the site itself, which may be outside it.
              </p>
            )}
            <SiteMap lat={a.location.lat} lng={a.location.lng} exact={a.location.exact} places={nearby?.places}
              label={a.location.exact ? `Map of the site and the streets around it` : `Map of the area around the site's postcode`} />
            {a.location.exact && <p className="mt-2 text-sm text-soft">The marker is one point the council gives for the site, not its boundary.</p>}
          </>
        ) : (
          <p className="bg-wash p-4">There is no map, as the data we use gives no position for this site.</p>
        )}
      </Section>
      {nearby && (nearby.places.length > 0 || nearby.streets.length > 0) && (
        <Section title="Near the site">
          {nearby.streets.length > 0 && <p className="mb-4">Streets close by include {new Intl.ListFormat("en-GB").format(nearby.streets)}.</p>}
          {nearby.places.length > 0 && (
            <ol className="divide-y divide-line">
              {nearby.places.map((p, i) => (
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
      <Section title="How it stands">
        <p className="font-semibold">{stateName(a.state)}{a.decided && `, ${shortDateYear(a.decided)}`}</p>
        {open && <p className="mt-2">The council lists {shortDateYear(a.commentsBy!)} as the last day for comments.</p>}
        {isWaiting(a) && !open && <p className="mt-2">Check the council&apos;s record to see whether it is still taking comments.</p>}
        <p className="mt-3"><a className={strong} href={a.link}>Read the plans on the council&apos;s website</a></p>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><dt className="font-semibold">Reference</dt><dd>{a.id}</dd></div>
          {a.kind && <div><dt className="font-semibold">Type</dt><dd>{a.kind}</dd></div>}
          <div><dt className="font-semibold">Size</dt><dd>{a.size}, as rated by <a className="underline" href={planningSource.url}>{planningSource.publisher}</a></dd></div>
          {a.homes && <div><dt className="font-semibold">Homes</dt><dd>{a.homes.toLocaleString("en-GB")}</dd></div>}
          <div><dt className="font-semibold">Received</dt><dd>{shortDateYear(a.received)}</dd></div>
        </dl>
        <p className="mt-6"><Link className="underline" href={`/${area.slug}/planning`}>All larger applications in {area.name}</Link></p>
      </Section>
    </div>
  );
}
