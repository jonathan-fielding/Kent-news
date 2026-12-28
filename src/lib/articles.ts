/**
 * News articles written from saved data with fixed sentences. One event makes one article, which is never
 * rewritten: if a source revises a figure, the article gains a correction.
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { readArchive } from "./archive";
import type { CollisionYear } from "./collectors/collisions";
import type { CrimeMonth } from "./collectors/police";
import { previousMonth } from "./collectors/police";
import { areas, collisionSource, hygieneSource, site, type Area } from "./config";
import { monthName, plural, shortDateYear } from "./format";
import { readCollisionYears, readCrimeMonths } from "./history";
import { decisionWord, summaryOf, type Application } from "./planning";
import { readApplications } from "./planning-store";
import { readInspections, type RatingChange } from "./ratings";
import type { FloodItem, MeetingItem } from "./types";

export type Article = {
  /** The address, under /news. Never changes. */
  slug: string;
  /** The event it reports, so it is only written once. */
  key: string;
  section: "Council" | "Crime" | "Flooding" | "Food hygiene" | "Roads" | "Planning";
  /** Town slugs. None means the whole county. */
  towns: string[];
  /** ISO date-time. */
  published: string;
  headline: string;
  standfirst: string;
  body: string[];
  source: { name: string; url: string };
  /** Planning only: the reference of the application, whose map and status the page shows. */
  application?: string;
  /** The number a revision would change. */
  figure?: number;
  /** Flood notices only: the places covered and how serious (1 is worst). */
  places?: string[];
  level?: number;
  corrections?: { date: string; figure: number; note: string }[];
};

type Draft = Omit<Article, "slug">;

const DAY = 86_400_000;
/** How far back to write up council papers and flood notices. */
const BACKFILL_DAYS = 90;

const n = (value: number) => value.toLocaleString("en-GB");
const list = (items: string[]) => new Intl.ListFormat("en-GB").format(items);

/* Council */

export function councilDrafts(area: Area, items: MeetingItem[], now: string): Draft[] {
  const since = new Date(Date.parse(now) - BACKFILL_DAYS * DAY).toISOString();
  const recent = items.filter((i) => i.date >= since.slice(0, 10) && i.date <= now);
  const day = (i: MeetingItem) => i.date.slice(0, 10);
  // Modern.gov lists an "issue" alongside each decision. They are one event.
  const decided = new Set(recent.filter((i) => i.details.document === "Decision").map((i) => `${i.details.committee}|${day(i)}`));
  return recent.flatMap((i): Draft[] => {
    const { document, committee, meetingDate } = i.details;
    if (document === "Update" && decided.has(`${committee}|${day(i)}`)) return [];
    const council = area.committees.publisher;
    const base = {
      key: `council:${area.slug}:${i.id}`,
      section: "Council" as const,
      towns: [area.slug],
      published: new Date(i.date).toISOString(),
      source: { name: council, url: i.link },
    };
    const readIt = "The council's own page has the full details.";
    if (document === "Meeting") {
      return [{
        ...base,
        headline: `${area.name} council meeting: ${committee}, ${shortDateYear(i.date)}`,
        standfirst: `${council} listed a meeting of its ${committee} on ${shortDateYear(i.date)}.`,
        body: [`The council published an agenda for the meeting. ${readIt}`],
      }];
    }
    const meeting = meetingDate ? ` for the meeting on ${shortDateYear(meetingDate)}` : "";
    const [headline, standfirst] = {
      Decision: [`${area.name} council publishes decision: ${committee}`, `${council} has published a decision on ${committee}.`],
      Update: [`${area.name} council publishes notice: ${committee}`, `${council} has published a notice about ${committee}.`],
      Agenda: [`${area.name} council publishes agenda: ${committee}`, `${council} has published agenda papers for ${committee}${meeting}.`],
      Minutes: [`${area.name} council publishes minutes: ${committee}`, `${council} has published minutes of ${committee}${meeting}.`],
    }[document];
    return [{ ...base, headline: meetingDate ? `${headline}, ${shortDateYear(meetingDate)}` : headline, standfirst, body: [readIt] }];
  });
}

/* Planning */

/** One article when an application arrives, and another when it is decided or withdrawn. */
export function planningDrafts(area: Area, applications: Application[]): Draft[] {
  const council = area.committees.publisher;
  return applications.flatMap((a): Draft[] => {
    const base = { section: "Planning" as const, towns: [area.slug], application: a.id, source: { name: council, url: a.link } };
    const at = a.address ? ` at ${a.address}` : ` in the ${area.council}`;
    const key = `planning:${area.slug}:${a.id}`;
    const received: Draft = {
      ...base,
      key,
      published: new Date(a.received).toISOString(),
      headline: `Plans submitted: ${summaryOf(a)}`,
      standfirst: `${council} has received an application for a site${at}.`,
      body: [`The application says: “${a.description.replace(/\.$/, "")}.”`],
    };
    const word = decisionWord(a);
    if (!word || !a.decided) return [received];
    const outcome = word === "Withdrawn" ? "has been withdrawn" : `was ${word.toLowerCase()}`;
    return [received, {
      ...base,
      key: `${key}:decision`,
      published: new Date(a.decided).toISOString(),
      headline: `${word}: ${summaryOf(a)}`,
      standfirst: `An application for a site${at} ${outcome}, ${council}'s records show.`,
      body: [`The application said: “${a.description.replace(/\.$/, "")}.”`],
    }];
  });
}

/* Crime */

const crimeKey = (area: Area, month: string) => `crime:${area.slug}:${month}`;

export function crimeDraft(area: Area, months: CrimeMonth[], month: string): Draft {
  const current = months.find((m) => m.month === month)!;
  const before = months.find((m) => m.month === previousMonth(month));
  const change = before ? current.total - before.total : null;
  const verb = change === null ? "" : change < 0 ? "falls" : change > 0 ? "rises" : "is unchanged";
  const [first, ...rest] = current.categories;
  return {
    key: crimeKey(area, month),
    section: "Crime",
    towns: [area.slug],
    published: `${current.released}T00:00:00.000Z`,
    headline: verb
      ? `Recorded crime ${verb} in central ${area.name} in ${monthName(month)}`
      : `Police record ${n(current.total)} crimes and incidents in central ${area.name}`,
    standfirst: `${n(current.total)} crimes and incidents were recorded in ${monthName(month)}${
      change === null ? "." : change === 0 ? `, the same as the month before.` : `, ${n(Math.abs(change))} ${change < 0 ? "fewer" : "more"} than the month before.`}`,
    body: [
      `Police recorded ${n(current.total)} crimes and anti-social incidents within a mile of ${area.name} ${area.centre} in ${monthName(month)}.${
        before ? ` The figure for ${monthName(before.month)} was ${n(before.total)}.` : ""}`,
      first ? `The largest category was ${first.name.toLowerCase()}, with ${n(first.count)}.${
        rest.length ? ` Next came ${list(rest.slice(0, 2).map((c) => `${c.name.toLowerCase()} (${n(c.count)})`))}.` : ""}` : "",
      "Single months go up and down, so one change is not a trend.",
    ].filter(Boolean),
    source: { name: "data.police.uk", url: "https://data.police.uk/" },
    figure: current.total,
  };
}

/* Road collisions */

const collisionKey = (area: Area, year: number) => `collisions:${area.slug}:${year}`;

export function collisionDraft(area: Area, years: CollisionYear[], year: number): Draft {
  const current = years.find((y) => y.year === year)!;
  const before = years.find((y) => y.year === year - 1 && !y.provisional);
  return {
    key: collisionKey(area, year),
    section: "Roads",
    towns: [area.slug],
    published: `${current.released}T00:00:00.000Z`,
    headline: `${n(current.total)} injury collisions recorded in ${area.name} ${area.council} in ${year}`,
    standfirst: `${plural(current.fatal, "collision was", "collisions were")} fatal and ${n(current.serious)} caused serious injury.`,
    body: [
      `Police recorded ${n(current.total)} collisions that injured someone in the ${area.council} in ${year}: ${n(current.fatal)} fatal, ${n(current.serious)} serious and ${n(current.slight)} slight.`,
      before ? `The total for ${before.year} was ${n(before.total)}.` : "",
    ].filter(Boolean),
    source: { name: collisionSource.publisher, url: collisionSource.url },
    figure: current.total,
  };
}

/* Flooding */

/** One article for the notices of one severity on one day, leaving out places reported in the past three days. */
export function floodDrafts(notices: (FloodItem & { area: string })[], written: Article[], now: string): Draft[] {
  const since = new Date(Date.parse(now) - BACKFILL_DAYS * DAY).toISOString();
  const reported: { place: string; level: number; at: number }[] =
    written.flatMap((a) => (a.places ?? []).map((place) => ({ place, level: a.level!, at: Date.parse(a.published) })));
  const groups = Map.groupBy(
    notices.filter((f) => f.details.level <= 3 && f.date >= since).sort((a, b) => a.date.localeCompare(b.date)),
    (f) => `${f.date.slice(0, 10)}:${f.details.level}`,
  );
  return [...groups].flatMap(([group, items]): Draft[] => {
    const fresh = items.filter((f) => !reported.some((r) =>
      r.place === f.title && r.level <= f.details.level && Math.abs(Date.parse(f.date) - r.at) < 3 * DAY));
    if (!fresh.length) return [];
    const places = [...new Set(fresh.map((f) => f.title))];
    const { level, severity } = fresh[0].details;
    const published = fresh.at(-1)!.date;
    reported.push(...places.map((place) => ({ place, level, at: Date.parse(published) })));
    const where = places.length === 1 ? places[0] : `${places.length} areas of ${site.county}`;
    return [{
      key: `flood:${group}:${places[0]}`,
      section: "Flooding",
      // Each town saves the county's notices, marked with whether they are near it.
      towns: [...new Set(items.filter((f) => f.details.local && places.includes(f.title)).map((f) => f.area))].sort(),
      published,
      headline: `${severity} issued for ${where}`,
      standfirst: `The Environment Agency issued a ${severity.toLowerCase()} on ${shortDateYear(published)}.`,
      body: [
        `The notice covers ${list(places)}.`,
        "This article records the notice when it was issued. It may have changed or been lifted since, so check what is in force now.",
      ],
      source: { name: "Environment Agency", url: places.length === 1 ? fresh[0].link : "https://check-for-flooding.service.gov.uk/" },
      places,
      level,
    }];
  });
}

/* Food hygiene */

const monday = (date: string) => {
  const d = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};

/** A round-up of each finished week's new ratings. Low scorers are counted, never named. */
export function hygieneDrafts(area: Area, changes: RatingChange[], now: string): Draft[] {
  const weeks = Map.groupBy(changes.filter((c) => c.seen && monday(c.seen) < monday(now)), (c) => monday(c.seen!));
  return [...weeks].map(([week, rows]) => {
    const up = rows.filter((c) => c.rating === "5" && c.previousRating !== "5").map((c) => c.business).sort();
    const top = rows.filter((c) => c.rating === "5").length;
    return {
      key: `hygiene:${area.slug}:${week}`,
      section: "Food hygiene" as const,
      towns: [area.slug],
      published: now,
      headline: `${plural(rows.length, "new food hygiene rating")} in ${area.name}`,
      standfirst: `${n(top)} of the ratings published in the week from ${shortDateYear(week)} were the top score of 5.`,
      body: [
        `We found ${plural(rows.length, "new rating")} for food businesses in the ${area.council} in the week from ${shortDateYear(week)}.`,
        up.length ? `Newly rated 5: ${list(up)}.` : "",
        "A rating describes the day of the inspection, and the business may have changed since.",
      ].filter(Boolean),
      source: { name: hygieneSource.publisher, url: hygieneSource.url },
    };
  });
}

/* Revisions */

/** A correction if the source's figure no longer matches what the article last said. */
export function correct(article: Article, figure: number, now: string): Article {
  const last = article.corrections?.at(-1)?.figure ?? article.figure;
  if (last === undefined || figure === last) return article;
  const note = `The source has revised its figures. The total is now ${n(figure)}, not ${n(last)}.`;
  return { ...article, corrections: [...(article.corrections ?? []), { date: now, figure, note }] };
}

/* Saving */

const folder = () => path.join(process.cwd(), "data", "articles");
const newestFirst = (a: Article, b: Article) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug);

/** Every article, newest first. */
export async function readArticles(): Promise<Article[]> {
  const files = await readdir(folder()).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const months = await Promise.all(files.filter((f) => f.endsWith(".json")).map(async (f) =>
    JSON.parse(await readFile(path.join(folder(), f), "utf8")) as Article[]));
  return months.flat().sort(newestFirst);
}

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "");

/**
 * Drafts with months or years we have not written up: everything newer than the last one written,
 * or only the newest when none has been, so a first run doesn't publish years of old figures as news.
 */
function unwritten<T extends string | number>(periods: T[], keyOf: (p: T) => string, written: Map<string, Article>) {
  const last = periods.findLastIndex((p) => written.has(keyOf(p)));
  return last < 0 ? periods.slice(-1) : periods.slice(last + 1);
}

/** Writes articles for anything new in data/. Returns how many were added and corrected. */
export async function writeArticles(now = new Date().toISOString()) {
  const saved = await readArticles();
  const written = new Map(saved.map((a) => [a.key, a]));
  const drafts: Draft[] = [];
  const revised = new Map<string, Article>();
  const revise = (key: string, figure: number) => {
    const article = written.get(key);
    const next = article && correct(article, figure, now);
    if (next && next !== article) revised.set(key, next);
  };
  const notices: FloodItem[] = [];

  for (const area of areas) {
    drafts.push(...councilDrafts(area, await readArchive<MeetingItem>(area, "council"), now));
    drafts.push(...planningDrafts(area, await readApplications(area)));
    drafts.push(...hygieneDrafts(area, await readInspections(area), now));
    notices.push(...await readArchive<FloodItem>(area, "floods"));

    const months = await readCrimeMonths(area);
    for (const m of months) revise(crimeKey(area, m.month), m.total);
    // Figures wait for their publishing date: an article is never dated by when we fetched them.
    for (const month of unwritten(months.map((m) => m.month), (m) => crimeKey(area, m), written))
      if (months.find((m) => m.month === month)!.released) drafts.push(crimeDraft(area, months, month));

    const years = (await readCollisionYears(area)).filter((y) => !y.provisional);
    for (const y of years) revise(collisionKey(area, y.year), y.total);
    for (const year of unwritten(years.map((y) => y.year), (y) => collisionKey(area, y), written))
      if (years.find((y) => y.year === year)!.released) drafts.push(collisionDraft(area, years, year));
  }
  drafts.push(...floodDrafts(notices, saved, now));

  const slugs = new Set(saved.map((a) => a.slug));
  const added: Article[] = [];
  for (const draft of drafts.sort((a, b) => a.published.localeCompare(b.published) || a.key.localeCompare(b.key))) {
    if (written.has(draft.key)) continue;
    // Flood headlines repeat, so their addresses carry the date.
    const base = slugify(`${draft.headline} ${draft.section === "Flooding" ? draft.published.slice(0, 10) : ""}`);
    let slug = base;
    for (let i = 2; slugs.has(slug); i++) slug = `${base}-${i}`;
    slugs.add(slug);
    const article = { slug, ...draft };
    written.set(draft.key, article);
    added.push(article);
  }

  const all = [...saved.map((a) => revised.get(a.key) ?? a), ...added];
  await mkdir(folder(), { recursive: true });
  for (const month of new Set([...added, ...revised.values()].map((a) => a.published.slice(0, 7)))) {
    const rows = all.filter((a) => a.published.startsWith(month)).sort(newestFirst);
    await writeFile(path.join(folder(), `${month}.json`), `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
  }
  return { added: added.length, corrected: revised.size };
}
