import { businessPath } from "./business";
import type { Area } from "./config";
import { monthName, plural, shortDate } from "./format";
import { previousMonth } from "./collectors/police";
import { toSaved } from "./ratings";
import type { CrimeItem, FloodItem, HygieneItem, MeetingItem, RiverItem, SourceResult } from "./types";

export type Story = {
  id: string;
  section: "Council" | "Flooding" | "Food hygiene" | "Crime";
  href: string;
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
};

/** Never claims all is well unless the source answered. */
function floodStory({ area, floods, rivers }: Feeds): Story | null {
  const base = { id: "flooding", section: "Flooding" as const, href: `/${area.slug}/flooding`, sample: [floods, rivers].some((r) => r.status === "sample") };
  const active = floods.items.filter((f) => f.details.level <= 3);
  const top = active.find((f) => f.details.local) ?? active[0];
  if (top) {
    return {
      ...base,
      headline: `${top.details.severity} in force: ${top.title}`,
      standfirst: `The Environment Agency has ${plural(active.length, "flood notice")} in force in ${area.county}. Check its website for the latest advice.`,
      dateline: `Updated ${shortDate(top.date)}`,
      weight: 100,
    };
  }
  if (floods.status === "unavailable") return null;
  const high = rivers.items.filter((r) => r.details.state === "Above usual");
  if (high.length) {
    return {
      ...base,
      headline: `${high[0].title} is above its usual level`,
      standfirst: `No flood warnings are in force in ${area.county}.`,
      dateline: `Reading on ${shortDate(high[0].date)}`,
      weight: 80,
    };
  }
  return {
    ...base,
    headline: `No flood warnings in force in ${area.county}`,
    standfirst: rivers.items.length ? `None of the ${rivers.items.length} river gauges we follow near ${area.name} is above its usual range.` : "",
    dateline: `Checked ${shortDate(floods.checkedAt)}`,
    weight: 20,
  };
}

function crimeStory({ area, crime }: Feeds): Story | null {
  const item = crime.items[0];
  if (!item) return null;
  const { month, total, previousTotal, categories } = item.details;
  const change = previousTotal === null ? null : total - previousTotal;
  const before = monthName(previousMonth(month));
  return {
    id: "crime",
    section: "Crime",
    href: `/${area.slug}/crime`,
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
    id: "hygiene",
    section: "Food hygiene",
    href: `/${area.slug}/food-hygiene`,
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
  const base = { id: "council", section: "Council" as const, href: `/${area.slug}/council`, weight: 40, sample: meetings.status === "sample" };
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

export const buildStories = (feeds: Feeds): Story[] =>
  [floodStory(feeds), crimeStory(feeds), hygieneStory(feeds), councilStory(feeds)]
    .filter((s): s is Story => s !== null)
    .sort((a, b) => b.weight - a.weight);

export type Update = { id: string; date: string; section: string; text: string; link: string };

/** Newest dated items from the feeds that publish often, mixed together. */
export function latestUpdates({ area, meetings, floods, hygiene }: Feeds, limit: number): Update[] {
  return [
    ...floods.items.map((f) => ({ id: f.id, date: f.date, section: "Flooding", text: `${f.title}: ${f.details.severity.toLowerCase()}`, link: f.link })),
    ...meetings.items.filter((m) => !isUpcoming(m, meetings.checkedAt)).map((m) => ({ id: m.id, date: m.date, section: "Council", text: `${m.details.committee}: ${m.details.document === "Meeting" ? "agenda and papers" : `${m.details.document.toLowerCase()} published`}`, link: m.link })),
    ...hygiene.items.slice(0, Math.ceil(limit / 2)).map((h) => ({ id: h.id, date: h.date, section: "Food hygiene", text: h.title, link: businessPath(area.slug, toSaved(h)) })),
  ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, limit);
}
