import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { HygieneRows } from "@/components/hygiene-list";
import { ArticleHead, Provenance, Rating, Section, Unavailable } from "@/components/ui";
import { businessPath, businessSlug, kindName, ratingWords, scoreWords } from "@/lib/business";
import { findArea, type Area } from "@/lib/config";
import { shortDateYear } from "@/lib/format";
import { getHygiene, getInspections } from "@/lib/items";
import { toSaved } from "@/lib/ratings";
import { areaFrom } from "@/lib/town";

export const instant = false;

const parts = [
  ["hygiene", "Hygienic food handling", "Preparation, cooking, reheating, cooling and storage"],
  ["structural", "Cleanliness and condition", "Layout, ventilation, hand washing and pest control"],
  ["management", "Management of food safety", "Systems and checks that keep food safe to eat"],
] as const;

export async function generateStaticParams({ params }: { params: { town: string } }) {
  const area = findArea(params.town);
  const items = area ? (await getHygiene(area)).items : [];
  // The build needs at least one, even if the source is down.
  return items.length ? items.map((i) => ({ slug: businessSlug(toSaved(i)) })) : [{ slug: "none" }];
}

async function find(area: Area, slug: string) {
  const hygiene = await getHygiene(area);
  const id = slug.match(/\d+$/)?.[0];
  const item = hygiene.items.find((i) => businessSlug(toSaved(i)) === slug)
    ?? hygiene.items.find((i) => toSaved(i).id === id);
  return { hygiene, item };
}

export async function generateMetadata({ params }: PageProps<"/[town]/businesses/[slug]">): Promise<Metadata> {
  const { item } = await find(await areaFrom(params), (await params).slug);
  if (!item) return { title: "Business" };
  const b = toSaved(item);
  return {
    title: `${b.business} food hygiene rating`,
    description: `${b.business} was rated ${b.rating} out of 5 for food hygiene at its inspection on ${shortDateYear(b.date)}.`,
  };
}

export default async function Business({ params }: PageProps<"/[town]/businesses/[slug]">) {
  const area = await areaFrom(params);
  const { slug } = await params;
  const { hygiene, item } = await find(area, slug);
  if (!item) {
    if (hygiene.status !== "unavailable") notFound();
    return (
      <>
        <ArticleHead section="Businesses" results={[hygiene]} title="Business details are unavailable right now" />
        <div className="gutter py-12"><Unavailable result={hygiene} /></div>
      </>
    );
  }
  const b = toSaved(item);
  // An old link, from before the business changed its name.
  if (businessSlug(b) !== slug) permanentRedirect(businessPath(area.slug, b));

  const { scores, newRatingPending } = item.details;
  const earlier = (await getInspections(area)).filter((c) => c.id === b.id);
  const similar = b.locality
    ? hygiene.items.filter((i) => i !== item && i.details.kind === b.kind && i.details.locality === b.locality).slice(0, 6).map(toSaved)
    : [];
  const kind = kindName(b.kind);
  return (
    <>
      <ArticleHead section={kind} results={[hygiene]} title={b.business}>
        Rated {b.rating} out of 5 for food hygiene, {ratingWords[b.rating]}, when inspected on {shortDateYear(b.date)}.
      </ArticleHead>
      <div className="gutter grid gap-14 py-12 lg:grid-cols-[2fr_1fr]">
        <div className="grid content-start gap-14">
          <Section title="Food hygiene">
            <p className="flex items-center gap-4">
              <Rating value={b.rating} />
              <span className="font-semibold first-letter:uppercase">{ratingWords[b.rating]}</span>
            </p>
            {newRatingPending && <p className="mt-4 bg-wash p-4">It has been inspected again, and the new rating is not published yet.</p>}
            {scores && (
              <dl className="mt-6 divide-y divide-line border-y border-line">
                {parts.map(([key, name, covers]) => (
                  <div key={key} className="flex flex-wrap justify-between gap-x-8 py-3">
                    <dt><span className="font-semibold">{name}</span><span className="block text-base text-soft">{covers}</span></dt>
                    <dd>{scoreWords[scores[key]] ?? "Not given"}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-6 max-w-prose">
              The rating describes the day of the inspection, and the business may have improved since. It covers
              hygiene, not the quality of the food or service.
            </p>
            <Provenance result={hygiene} />
          </Section>
          {earlier.length > 0 && (
            <Section title="Earlier ratings">
              <ul className="divide-y divide-line">
                {earlier.map((c) => (
                  <li key={c.previousDate} className="flex items-center gap-4 py-3 first:pt-0">
                    <Rating value={c.previousRating} />
                    <span>Inspected {shortDateYear(c.previousDate)}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {similar.length > 0 && (
            <Section title={`Same type in ${b.locality}`}>
              <HygieneRows town={area.slug} items={similar} />
            </Section>
          )}
        </div>
        <Section title="Details">
          <dl className="grid gap-4">
            <div><dt className="font-semibold">Type</dt><dd>{kind}</dd></div>
            <div><dt className="font-semibold">Area</dt><dd>{b.locality ? `${b.locality}, ${area.name} ${area.council}` : `${area.name} ${area.council}`}</dd></div>
          </dl>
          <p className="mt-6">
            <a className="underline" href={item.link}>See the full record at the Food Standards Agency</a>, which gives
            the address where the agency publishes one.
          </p>
          <p className="mt-6"><Link className="underline" href={`/${area.slug}/businesses`}>All businesses</Link></p>
        </Section>
      </div>
    </>
  );
}
