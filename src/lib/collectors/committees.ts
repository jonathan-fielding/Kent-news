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

const TITLE = /^.+? published: Meeting of \w+, (\d{1,2})\w{2} (\w+), (\d{4})[^,]*, (.+)$/;

/** Modern.gov: "Minutes published: Meeting of Thursday, 17th December, 2026 7.00 pm, Council" */
export function parseTitle(title: string): MeetingItem["details"] {
  const match = TITLE.exec(title);
  const day = match ? new Date(`${match[1]} ${match[2]} ${match[3]} UTC`) : null;
  return {
    document: documentKind(title),
    committee: match?.[4] ?? title,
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
    const title = String(item.title ?? "").trim();
    const link = String(item.link ?? "").trim().replace(/^http:/, "https:");
    const date = new Date(String(item.pubDate ?? ""));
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

export const collectCommittees = async () => ({
  items: parseCommitteeFeed(await (await get(area.committeeFeed)).text()),
});
