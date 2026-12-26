import { businessPath } from "./business";
import { site, type Area } from "./config";
import { applicationPath, headlineOf, newsDate, stateName, summaryOf, type Application } from "./planning";
import { monthName, plural, shortDate } from "./format";
import { previousMonth } from "./collectors/police";
import { toSaved } from "./ratings";
import type { CrimeItem, FloodItem, HygieneItem, MeetingItem, RiverItem, SourceResult } from "./types";

export type Story = {
  id: string;
  section: "Council" | "Flooding" | "Food hygiene" | "Crime" | "Planning";
  href: string;
  /** The towns it is about. None means the whole county. */
  towns: Area[];
  headline: string;
  standfirst: string;
  /** What the story is based on, such as "Figures for October 2026". */
  dateline: string;
  /** Higher leads the front page. */
  weight: number;
  sample: boolean;
};

type Feeds = {
  area: Area;
  meetings: SourceResult<MeetingItem>;
  floods: SourceResult<FloodItem>;
  rivers: SourceResult<RiverItem>;
  hygiene: SourceResult<HygieneItem>;
  crime: SourceResult<CrimeItem>;
  planning: Application[];
};

/** What a flood story is about, and where to read more. */
type Place = Pick<Story, "href" | "towns">;

/** Never claims all is well unless the source answered. */
function floodStory({ county, near, floods, rivers, lead, place }: {
  county: string;
  /** Which gauges we follow, such as " near Ashford". */
  near: string;
  floods: Feeds["floods"];
  rivers: Feeds["rivers"];
  /** The notice to put in the headline, if any is in force. */
  lead: (active: FloodItem[]) => FloodItem | undefined;
  place: (item?: FloodItem | RiverItem) => Place;
}): Story | null {
  const base = { id: "flooding", section: "Flooding" as const, sample: [floods, rivers].some((r) => r.status === "sample") };
  const active = floods.items.filter((f) => f.details.level <= 3);
  const top = lead(active);
  if (top) {
    return {
      ...base,
      ...place(top),
      headline: `${top.details.severity} in force: ${top.title}`,
      standfirst: `The Environment Agency has ${plural(active.length, "flood notice")} in force in ${county}. Check its website for the latest advice.`,
      dateline: `Updated ${shortDate(top.date)}`,
      weight: 100,
    };
  }
  if (floods.status === "unavailable") return null;
  const high = rivers.items.filter((r) => r.details.state === "Above usual");
  if (high.length) {
    return {
      ...base,
      ...place(high[0]),
      headline: `${high[0].title} is above its usual level`,
      standfirst: `No flood warnings are in force in ${county}.`,
      dateline: `Reading on ${shortDate(high[0].date)}`,
      weight: 80,
    };
  }
  return {
    ...base,
    ...place(),
    headline: `No flood warnings in force in ${county}`,
    standfirst: rivers.items.length ? `None of the ${rivers.items.length} river gauges we follow${near} is above its usual range.` : "",
    dateline: `Checked ${shortDate(floods.checkedAt)}`,
    weight: 20,
  };
}

const townFloodStory = ({ area, floods, rivers }: Feeds) => floodStory({
  county: area.county, near: ` near ${area.name}`, floods, rivers,
  lead: (active) => active.find((f) => f.details.local) ?? active[0],
  place: () => ({ href: `/${area.slug}/flooding`, towns: [area] }),
});

/** One result from every town's, keeping each item once. Prefers the newest check that answered. */
function merge<T extends FloodItem | RiverItem>(results: SourceResult<T>[]): SourceResult<T> {
  const newest = results.toSorted((a, b) =>
    Number(a.status === "unavailable") - Number(b.status === "unavailable") || b.checkedAt.localeCompare(a.checkedAt));
  const items = new Map<string, T>();
  for (const item of newest.flatMap((r) => r.items)) if (!items.has(item.id)) items.set(item.id, item);
  return { ...newest[0], status: results.find((r) => r.status === "sample")?.status ?? newest[0].status, items: [...items.values()] };
}

/** Every town's feed holds the whole county's notices, so there is one story, about the towns it affects. */
function countyFloodStory(feeds: Feeds[]): Story | null {
  const townsOf = (item: FloodItem | RiverItem) => feeds.filter(({ floods, rivers }) =>
    floods.items.some((f) => f.id === item.id && f.details.local) || rivers.items.some((r) => r.id === item.id)).map((f) => f.area);
  return floodStory({
    county: site.county, near: "", floods: merge(feeds.map((f) => f.floods)), rivers: merge(feeds.map((f) => f.rivers)),
    // The most serious first, then those that affect our towns.
    lead: (active) => active.toSorted((a, b) =>
      a.details.level - b.details.level ||
      Number(townsOf(b).length > 0) - Number(townsOf(a).length > 0) ||
      b.date.localeCompare(a.date))[0],
    place: (item) => {
      const towns = item ? townsOf(item) : [];
      return { towns, href: towns.length ? `/${towns[0].slug}/flooding` : item?.link ?? "https://check-for-flooding.service.gov.uk/" };
    },
  });
}

function crimeStory({ area, crime }: Feeds): Story | null {
  const item = crime.items[0];
  if (!item) return null;
  const { month, total, previousTotal, categories } = item.details;
  const change = previousTotal === null ? null : total - previousTotal;
  const before = monthName(previousMonth(month));
  return {
    id: `crime:${area.slug}`,
    section: "Crime",
    href: `/${area.slug}/crime`,
    towns: [area],
    headline: `Police record ${total.toLocaleString("en-GB")} crimes and incidents in central ${area.name}`,
    standfirst: [
      change === null ? "" : change === 0 ? `The total is the same as in ${before}.` : `That is ${Math.abs(change)} ${change > 0 ? "more" : "fewer"} than in ${before}.`,
      categories[0] ? `The largest category was ${categories[0].name.toLowerCase()}, with ${categories[0].count}.` : "",
    ].filter(Boolean).join(" "),
    dateline: `Figures for ${monthName(month)}`,
    weight: 60,
    sample: crime.status === "sample",
  };
}

function hygieneStory({ area, hygiene }: Feeds): Story | null {
  if (!hygiene.items.length) return null;
  const counts = hygiene.counts;
  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0;
  const top = counts?.["5"] ?? 0;
  const low = ["0", "1", "2"].reduce((sum, r) => sum + (counts?.[r] ?? 0), 0);
  return {
    id: `hygiene:${area.slug}`,
    section: "Food hygiene",
    href: `/${area.slug}/food-hygiene`,
    towns: [area],
    headline: total
      ? `${Math.round((top / total) * 100)}% of ${area.name} food businesses hold the top hygiene rating`
      : `Latest food hygiene ratings published for ${area.name}`,
    standfirst: total
      ? `${top.toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")} rated businesses score 5, and ${low} score 2 or below.`
      : "See how recently inspected businesses scored.",
    dateline: `Latest inspection ${shortDate(hygiene.items[0].date)}`,
    weight: 50,
    sample: hygiene.status === "sample",
  };
}

/** Meetings are dated by day, so one held today still counts as upcoming. */
export const isUpcoming = (m: MeetingItem, now: string) => m.details.document === "Meeting" && m.date >= now.slice(0, 10);

function councilStory({ area, meetings }: Feeds): Story | null {
  const m = meetings.items[0];
  if (!m) return null;
  const base = { id: `council:${area.slug}`, section: "Council" as const, href: `/${area.slug}/council`, towns: [area], weight: 40, sample: meetings.status === "sample" };
  const { committee, document, meetingDate } = m.details;
  if (document === "Meeting") {
    const next = isUpcoming(m, meetings.checkedAt);
    return {
      ...base,
      headline: next ? `Next at the council: ${committee}` : `Agenda and papers: ${committee}`,
      standfirst: next ? `${area.committees.publisher} has published the agenda for the meeting on ${shortDate(m.date)}.` : `Read the papers from the meeting on ${shortDate(m.date)}.`,
      dateline: `Meeting on ${shortDate(m.date)}`,
    };
  }
  const name = committee === "Council" ? "full council" : committee;
  const doc = { Agenda: "the agenda", Minutes: "minutes", Decision: "a decision", Update: "an update" }[document];
  return {
    ...base,
    headline: `Council publishes ${doc} for ${name}`,
    standfirst: [
      meetingDate ? `The papers cover the meeting on ${shortDate(meetingDate)}.` : "",
      `${plural(meetings.items.length, "document")} published in the past week.`,
    ].filter(Boolean).join(" "),
    dateline: `Published ${shortDate(m.date)}`,
  };
}

/** How long an application or decision stays on a front page. */
const NEWS_DAYS = 21;
const isNews = (a: Application, now: string) => Date.parse(now) - Date.parse(newsDate(a)) < NEWS_DAYS * 86_400_000;
/** Large schemes first, then the newest. */
const planningNews = ({ planning }: Feeds, now: string) => planning.filter((a) => isNews(a, now))
  .sort((a, b) => Number(b.size === "Large") - Number(a.size === "Large") || newsDate(b).localeCompare(newsDate(a)));

const planningStories = (feeds: Feeds, now: string): Story[] => planningNews(feeds, now).slice(0, 2).map((a) => ({
  id: `planning:${feeds.area.slug}:${a.id}`,
  section: "Planning",
  href: applicationPath(feeds.area.slug, a),
  towns: [feeds.area],
  headline: headlineOf(a),
  standfirst: [
    `${stateName(a.state)}.`,
    a.district ? `The site is in ${a.district}.` : "",
    a.location ? "See it on a map." : "",
  ].filter(Boolean).join(" "),
  dateline: a.decided ? `Decided ${shortDate(a.decided)}` : `Received ${shortDate(a.received)}`,
  weight: a.size === "Large" ? 70 : 45,
  sample: false,
}));

/** Stories about one town only. */
const townStories = (feeds: Feeds, now: string) => [crimeStory(feeds), hygieneStory(feeds), councilStory(feeds), ...planningStories(feeds, now)];

const byWeight = (stories: (Story | null)[]) =>
  stories.filter((s): s is Story => s !== null).sort((a, b) => b.weight - a.weight);

export const buildStories = (feeds: Feeds, now: string): Story[] => byWeight([townFloodStory(feeds), ...townStories(feeds, now)]);

/** Every town's stories together. Towns take turns by day to come first among stories of equal weight. */
export function buildCountyStories(feeds: Feeds[], now: string): Story[] {
  const first = Math.floor(Date.parse(now) / 86_400_000) % feeds.length;
  const turns = [...feeds.slice(first), ...feeds.slice(0, first)];
  return byWeight([countyFloodStory(feeds), ...turns.flatMap((f) => townStories(f, now))]);
}

export type Update = { id: string; date: string; section: string; text: string; link: string; /** As for a story. */ towns: Area[] };

function updatesOf({ area, meetings, floods, hygiene, planning }: Feeds, ratings: number): Update[] {
  const towns = [area];
  return [
    ...[...planning].sort((a, b) => newsDate(b).localeCompare(newsDate(a))).slice(0, 3).map((a) => ({ id: `${area.slug}:planning:${a.id}`, date: newsDate(a), section: "Planning", text: `${stateName(a.state)}: ${summaryOf(a, 60)}`, link: applicationPath(area.slug, a), towns })),
    ...floods.items.map((f) => ({ id: f.id, date: f.date, section: "Flooding", text: `${f.title}: ${f.details.severity.toLowerCase()}`, link: f.link, towns: f.details.local ? towns : [] })),
    ...meetings.items.filter((m) => !isUpcoming(m, meetings.checkedAt)).map((m) => ({ id: `${area.slug}:${m.id}`, date: m.date, section: "Council", text: `${m.details.committee}: ${m.details.document === "Meeting" ? "agenda and papers" : `${m.details.document.toLowerCase()} published`}`, link: m.link, towns })),
    ...hygiene.items.slice(0, ratings).map((h) => ({ id: `${area.slug}:${h.id}`, date: h.date, section: "Food hygiene", text: h.title, link: businessPath(area.slug, toSaved(h)), towns })),
  ];
}

const newest = (updates: Update[], limit: number) => updates.sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, limit);

/** Newest dated items from the feeds that publish often, mixed together. */
export const latestUpdates = (feeds: Feeds, limit: number) => newest(updatesOf(feeds, Math.ceil(limit / 2)), limit);

/** The same for every town. A flood notice is in every town's feed, so it is listed once with all the towns it affects. */
export function latestCountyUpdates(feeds: Feeds[], limit: number): Update[] {
  const updates = new Map<string, Update>();
  for (const u of feeds.flatMap((f) => updatesOf(f, Math.ceil(limit / 2 / feeds.length)))) {
    const seen = updates.get(u.id);
    updates.set(u.id, seen ? { ...seen, towns: [...seen.towns, ...u.towns] } : u);
  }
  return newest([...updates.values()], limit);
}
