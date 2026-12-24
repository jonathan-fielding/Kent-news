import { XMLParser } from "fast-xml-parser";
import { area, sources } from "../config";
import { get } from "../http";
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
export function parseCommitteeFeed(xml: string): MeetingItem[] {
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
      source: "ashford-committees" as const,
      area: area.slug,
      type: "meeting" as const,
      date: date.toISOString(),
      title,
      link,
      licence: sources["ashford-committees"].licence,
      details: parseTitle(title),
    }];
  });
}

const ukDate = (d: Date) => d.toISOString().slice(0, 10).split("-").reverse().join("/");

/** The past week by default. The feed also accepts any date range. */
export async function collectCommittees(since?: Date) {
  const url = new URL(area.committeeFeed);
  if (since) url.searchParams.set("DR", `${ukDate(since)}-${ukDate(new Date(Date.now() + 86_400_000))}`);
  return { items: parseCommitteeFeed(await (await get(url.href)).text()) };
}
