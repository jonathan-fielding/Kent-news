import { clockTime, dateTime, shortDate } from "@/lib/format";
import type { ClosureItem } from "@/lib/types";

const DAY = 86_400_000;

/** One line for each set of nights that share the same hours. */
function hours(times: ClosureItem["details"]["times"]) {
  const lines = new Map<string, string[]>();
  for (const { from, to } of times) {
    const long = new Date(to).getTime() - new Date(from).getTime() >= DAY;
    if (long) lines.set(`${dateTime(from)} to ${dateTime(to)}`, []);
    else {
      const key = `${clockTime(from)} to ${clockTime(to)}`;
      lines.set(key, [...(lines.get(key) ?? []), shortDate(from)]);
    }
  }
  const list = new Intl.ListFormat("en-GB");
  return [...lines].map(([key, days]) => (days.length ? `${key}, starting ${list.format(days)}` : key));
}

export function ClosureList({ items }: { items: ClosureItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((c) => (
        <li key={c.id} className="py-3 first:pt-0">
          <p className="font-serif text-lg leading-snug font-bold">{c.title}</p>
          {c.details.where && <p className="text-base">{c.details.where}</p>}
          {hours(c.details.times).map((line) => <p key={line} className="text-base text-soft">{line}</p>)}
        </li>
      ))}
    </ul>
  );
}
