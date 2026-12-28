import { Fragment } from "react";
import { ArticleHead, Section } from "@/components/ui";
import { collisionSource, planningSource, sourceOf, type Area } from "@/lib/config";
import { dateTime, shortDate } from "@/lib/format";
import { healthOf } from "@/lib/health";
import { getAll, getCollisionYears, getNow } from "@/lib/items";
import { placeOf } from "@/lib/places";

const rules = [
  ["Open data", "Where a source uses the Open Government Licence, we republish it with attribution."],
  ["Council and police news", "We link to it. We don't copy text or images without permission."],
  ["Crime and collisions", "Totals only. Nothing is generated about identifiable people."],
  ["Personal data", "We leave out names of planning applicants and objectors. We give the site address of larger schemes, without its postcode, and don't write about works to a single home."],
  ["Automation", "Headlines come from fixed templates filled with source data. No AI writes them."],
];

export async function SourcesView({ area }: { area?: Area }) {
  const { towns } = placeOf(area);
  const [feeds, now] = await Promise.all([
    Promise.all(towns.map(async (town) => ({ town, all: await getAll(town), collisions: await getCollisionYears(town) }))), getNow(),
  ]);
  const rows = feeds.flatMap(({ all }) => Object.values(all).map((result) => ({ result, source: sourceOf(result.source, result.area), health: healthOf(result, now) })))
    // A county-wide source is the same for every town, so it is listed once.
    .filter((row, i, list) => list.findIndex((r) => r.source.name === row.source.name && r.source.covers === row.source.covers) === i);
  const extra = feeds.map(({ town, collisions }) => ({ town, newest: collisions.at(-1), closures: sourceOf("road-closures", town) }));
  const working = rows.filter((r) => r.health.ok).length;
  return (
    <>
      <ArticleHead section="Sources" results={rows.map((r) => r.result)} title={working === rows.length ? `All ${rows.length} sources are working` : `${working} of ${rows.length} sources are working`}>
        Where every item comes from, how often we check, and what we are allowed to reuse.
      </ArticleHead>
      <div className="gutter grid gap-14 py-12">
        <Section title="Source health">
          <ul className="divide-y divide-line">
            {rows.map(({ result, source, health }) => (
              <li key={`${source.id} ${source.covers}`} className="grid gap-x-8 gap-y-1 py-4 first:pt-0 md:grid-cols-[1.4fr_1fr_1fr]">
                <div>
                  <a href={source.url} className="text-lg font-semibold underline-offset-4 hover:underline">{source.name}</a>
                  <p className="text-base text-soft">{source.publisher}. {source.covers}.</p>
                </div>
                <div>
                  <p className={health.ok ? "font-semibold" : "font-semibold text-kent-ink"}>{health.label}</p>
                  <p className="text-base text-soft">
                    Checked {dateTime(result.checkedAt)}. {health.newest ? `Newest item ${shortDate(health.newest)}.` : "No items at present."}
                  </p>
                </div>
                <div className="text-base text-soft"><p>{source.refresh}</p><p>{source.licence}</p></div>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Also used on the Roads page">
          <div className="divide-y divide-line">
            {extra.map(({ town, newest, closures }) => (
              <Fragment key={town.slug}>
                <div className="grid gap-x-8 gap-y-1 py-4 first:pt-0 md:grid-cols-[1.4fr_1fr_1fr]">
                  <div>
                    <a href={closures.url} className="text-lg font-semibold underline-offset-4 hover:underline">{closures.name}</a>
                    <p className="text-base text-soft">{closures.publisher}. {closures.covers}.</p>
                  </div>
                  <p className="text-base text-soft">The Roads page shows when we last checked.</p>
                  <div className="text-base text-soft"><p>{closures.refresh}</p><p>{closures.licence}</p></div>
                </div>
                {newest && <div className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-[1.4fr_1fr_1fr]">
                  <div>
                    <a href={collisionSource.url} className="text-lg font-semibold underline-offset-4 hover:underline">{collisionSource.name}</a>
                    <p className="text-base text-soft">{collisionSource.publisher}. {collisionSource.covers(town)}.</p>
                  </div>
                  <p className="text-base text-soft">Newest figures: {newest.provisional ? `January to June ${newest.year}, provisional` : newest.year}.</p>
                  <div className="text-base text-soft"><p>{collisionSource.refresh}</p><p>{collisionSource.licence}</p></div>
                </div>}
              </Fragment>
            ))}
          </div>
        </Section>
        <Section title="Also used on the Planning page">
          <div className="grid gap-x-8 gap-y-1 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <a href={planningSource.url} className="text-lg font-semibold underline-offset-4 hover:underline">{planningSource.name}</a>
              <p className="text-base text-soft">{planningSource.publisher}. Larger schemes put to {new Intl.ListFormat("en-GB").format(towns.map((t) => t.committees.publisher))}.</p>
            </div>
            <p className="text-base text-soft">Street maps are loaded from OpenStreetMap.</p>
            <div className="text-base text-soft"><p>{planningSource.refresh}</p><p>{planningSource.licence}</p></div>
          </div>
        </Section>
        <Section title="How we use them">
          <dl className="grid gap-x-14 gap-y-6 md:grid-cols-2">
            {rules.map(([term, text]) => (
              <div key={term}><dt className="font-semibold">{term}</dt><dd>{text}</dd></div>
            ))}
          </dl>
        </Section>
      </div>
    </>
  );
}
