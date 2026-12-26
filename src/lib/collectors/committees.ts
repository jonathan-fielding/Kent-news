import { XMLParser } from "fast-xml-parser";
import { sourceOf, type Area } from "../config";
import { get, getJson } from "../http";
import type { MeetingItem } from "../types";

type RssItem = { title?: unknown; link?: unknown; pubDate?: unknown };

export function documentKind(title: string): MeetingItem["details"]["document"] {
  if (/minutes/i.test(title)) return "Minutes";
  if (/agenda/i.test(title)) return "Agenda";
  if (/decision/i.test(title)) return "Decision";
  return "Update";
}

const TITLE = /^.+? published(?: - .+?)? ?: Meeting of \w+, (\d{1,2})\w{2} (\w+), (\d{4})[^,]*, (.+)$/;
/** "Decision Published: Ashford Town Centre Market Review; Deputy Chief Executive" */
const DECISION = /^(?:Decision|Issue) Published: (.+?)\.?(?:; [^;]+)?$/;

/** Modern.gov: "Minutes published: Meeting of Thursday, 17th December, 2026 7.00 pm, Council" */
export function parseTitle(title: string): MeetingItem["details"] {
  const match = TITLE.exec(title);
  const day = match ? new Date(`${match[1]} ${match[2]} ${match[3]} UTC`) : null;
  return {
    document: documentKind(title),
    committee: match?.[4] ?? DECISION.exec(title)?.[1] ?? title,
    meetingDate: day && !Number.isNaN(day.getTime()) ? day.toISOString().slice(0, 10) : null,
  };
}

/** Titles and links only: the council's own text is not ours to republish. */
export function parseCommitteeFeed(area: Area, xml: string): MeetingItem[] {
  const parser = new XMLParser({ parseTagValue: false, isArray: (name) => name === "item" });
  const channel = parser.parse(xml)?.rss?.channel;
  if (channel === undefined) throw new Error("Committee feed is not RSS");
  const items: RssItem[] = channel?.item ?? [];
  return items.flatMap((item) => {
    // The feed encodes ampersands twice.
    const title = String(item.title ?? "").replaceAll("&amp;", "&").trim();
    const link = String(item.link ?? "").trim().replace(/^http:/, "https:");
    const date = new Date(String(item.pubDate ?? ""));
    // A meeting taking place is not a paper being published.
    if (title.startsWith("Meeting held:")) return [];
    if (!title || !/^https:\/\//.test(link) || Number.isNaN(date.getTime())) return [];
    return [{
      id: `committee:${link}:${title}`,
      source: area.committees.source,
      area: area.slug,
      type: "meeting" as const,
      date: date.toISOString(),
      title,
      link,
      licence: sourceOf(area.committees.source, area).licence,
      details: parseTitle(title),
    }];
  });
}

const ukDate = (d: Date) => d.toISOString().slice(0, 10).split("-").reverse().join("/");

/** The past week by default. The feed also accepts any date range. */
async function collectPapers(area: Area, since?: Date) {
  const url = new URL(area.committees.feed);
  if (since) url.searchParams.set("DR", `${ukDate(since)}-${ukDate(new Date(Date.now() + 86_400_000))}`);
  return parseCommitteeFeed(area, await (await get(url.href)).text());
}

export type QualigrafMeeting = { title: string; /** "15-12-2026 19:00" */ datum: string; hexkey: string; cancelled: number };

/** Meetings from one day to another, both as YYYY-MM-DD. The next one comes first, then later ones, then past ones, newest first. */
export function parseMeetings(area: Area, data: QualigrafMeeting[], from: string, to: string, today: string): MeetingItem[] {
  const items = data.flatMap((m): MeetingItem[] => {
    const day = /^(\d{2})-(\d{2})-(\d{4})\b/.exec(m.datum);
    if (!day || !m.title || !/^[0-9a-f]+$/.test(m.hexkey)) throw new Error("Meeting list has an entry we cannot read");
    const date = `${day[3]}-${day[2]}-${day[1]}`;
    if (m.cancelled || date < from || date > to) return [];
    const title = m.title.trim();
    return [{
      id: `meeting:${area.slug}:${m.hexkey}`,
      source: area.committees.source,
      area: area.slug,
      type: "meeting",
      date,
      title,
      link: `${new URL(area.committees.feed).origin}/user/agenda/action=view/ag=${m.hexkey}`,
      licence: sourceOf(area.committees.source, area).licence,
      details: { document: "Meeting", committee: title, meetingDate: date },
    }];
  }).sort((a, b) => a.date.localeCompare(b.date));
  return [...items.filter((m) => m.date >= today), ...items.filter((m) => m.date < today).reverse()];
}

/** From 30 days ago, or the date given, to 60 days ahead. The list is served a month at a time. */
async function collectMeetings(area: Area, since?: Date) {
  const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const from = day(since?.getTime() ?? Date.now() - 30 * 86_400_000);
  const to = day(Date.now() + 60 * 86_400_000);
  const months: string[] = [];
  for (const d = new Date(`${from.slice(0, 7)}-01`); day(d.getTime()) <= to; d.setUTCMonth(d.getUTCMonth() + 1))
    months.push(`mn=${d.getUTCMonth() + 1}/yr=${d.getUTCFullYear()}`);
  const data: QualigrafMeeting[] = [];
  for (const month of months) {
    const found = await getJson<QualigrafMeeting[]>(`${area.committees.feed}/${month}`);
    if (!Array.isArray(found)) throw new Error("Meeting list is not a list");
    data.push(...found);
  }
  return parseMeetings(area, data, from, to, day(Date.now()));
}

export async function collectCommittees(area: Area, since?: Date) {
  return { items: await (area.committees.system === "modern.gov" ? collectPapers : collectMeetings)(area, since) };
}
