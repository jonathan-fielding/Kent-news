import Link from "next/link";
import type { ReactNode } from "react";
import { sourceOf } from "@/lib/config";
import { dateTime, shortDate } from "@/lib/format";
import type { CrimeItem, FloodItem, MeetingItem, RiverItem, SourceResult } from "@/lib/types";

/** Article-style heading: section, headline, standfirst, byline. */
export function ArticleHead({ section, title, results = [], byline, children }: {
  section: string; title: string; results?: SourceResult[]; /** For pages with no live source. */ byline?: string; children?: ReactNode;
}) {
  const names = [...new Set(results.map((r) => sourceOf(r.source, r.area).publisher))].join(" and ");
  return (
    <header className="gutter bg-kent py-10 text-white md:py-12">
      <p className="mb-2 font-semibold">{section}</p>
      <h1 className="max-w-4xl font-serif text-4xl leading-[1.08] font-bold text-balance md:text-5xl">{title}</h1>
      {children && <p className="mt-4 max-w-3xl font-serif text-xl leading-normal">{children}</p>}
      <p className="mt-5 text-sm">
        {results.some((r) => r.status === "sample") && <SampleTag />}
        {byline ?? `Compiled automatically from ${names} data. ${results[0]?.status === "saved" ? "Showing our last saved copy." : results[0] ? `Updated ${dateTime(results[0].checkedAt)}` : ""}`}
      </p>
    </header>
  );
}

export function SampleTag() {
  return <strong className="mr-2 bg-[#ffd9b8] px-1.5 py-0.5 text-sm font-semibold text-[#23121a]">Sample data, not real</strong>;
}

export function Section({ title, href, children }: { title: string; href?: string; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <h2 className="mb-4 border-b border-ink pb-2 font-serif text-2xl font-bold">
        {href ? <Link href={href} className="hover:text-kent-ink hover:underline">{title}</Link> : title}
      </h2>
      {children}
    </section>
  );
}

/** Says where a block came from, and says so plainly when it is not real. */
export function Provenance({ result }: { result: SourceResult }) {
  const source = sourceOf(result.source, result.area);
  return (
    <p className="mt-4 text-sm text-soft">
      {result.status === "sample" && <SampleTag />}
      Source: <a className="underline" href={source.url}>{source.publisher}</a>.{" "}
      {result.status === "saved"
        ? `We could not reach it at ${dateTime(result.checkedAt)}, so this is our last saved copy.`
        : `Checked ${dateTime(result.checkedAt)}.`}
    </p>
  );
}

export function Unavailable({ result }: { result: SourceResult }) {
  const source = sourceOf(result.source, result.area);
  return (
    <p className="bg-wash p-4">
      We could not reach {source.publisher}, so nothing is shown here.{" "}
      <a className="underline" href={source.url}>Check the source directly</a>.
    </p>
  );
}

export function MeetingList({ items, empty = "The council has published no papers in the past week.", whose }: {
  items: MeetingItem[]; empty?: string; /** Each town's council, to name it, on pages covering several. */ whose?: Record<string, string>;
}) {
  if (!items.length) return <p>{empty}</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((m) => (
        <li key={m.id} className="py-3 first:pt-0">
          <a href={m.link} className="font-serif text-lg leading-snug font-bold underline-offset-4 hover:underline">
            {m.details.document === "Meeting" ? m.title : `${m.details.committee}: ${m.details.document.toLowerCase()}`}
          </a>
          <p className="text-base text-soft">
            {whose && `${whose[m.area]}. `}
            {m.details.document === "Meeting" ? `Meeting on ${shortDate(m.date)}` : (
              <>{m.details.meetingDate && `Meeting of ${shortDate(m.details.meetingDate)}. `}Published {shortDate(m.date)}</>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function FloodList({ items }: { items: FloodItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((f) => (
        <li key={f.id} className="flex flex-wrap items-baseline gap-x-4 py-3 first:pt-0">
          <a href={f.link} className="font-serif text-lg font-bold underline-offset-4 hover:underline">{f.title}</a>
          <span className={f.details.level <= 2 ? "bg-kent px-2 font-semibold text-white" : "font-semibold text-water"}>
            {f.details.severity}
          </span>
          <span className="w-full text-base text-soft">Updated {dateTime(f.date)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Each gauge on its own scale: the pale band is its usual range. */
export function RiverGauges({ items }: { items: RiverItem[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-5">
      {items.map((r) => {
        const { level, typicalLow, typicalHigh, state } = r.details;
        const min = Math.min(0, level);
        const max = Math.max(typicalHigh * 1.25, level * 1.05);
        const at = (v: number) => ((v - min) / (max - min)) * 100;
        return (
          <li key={r.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <a href={r.link} className="font-semibold underline-offset-4 hover:underline">{r.title}</a>
              <span>{level.toFixed(2)} m, {state.toLowerCase()}</span>
            </div>
            <div className="relative mt-1.5 h-4 bg-wash" aria-hidden>
              <div className="absolute inset-y-0 bg-water/25" style={{ left: `${at(typicalLow)}%`, right: `${100 - at(typicalHigh)}%` }} />
              <div className="absolute -inset-y-0.5 w-1.5 -translate-x-1/2 bg-water" style={{ left: `${Math.max(at(level), 0.5)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CrimeBars({ item, limit }: { item: CrimeItem; limit?: number }) {
  const rows = item.details.categories.slice(0, limit);
  const max = rows[0]?.count ?? 1;
  return (
    <ul className="grid gap-3">
      {rows.map((c) => (
        <li key={c.name}>
          <div className="flex justify-between gap-4"><span>{c.name}</span><span className="font-semibold tabular-nums">{c.count}</span></div>
          <div className="mt-1 h-2.5 bg-ink" style={{ width: `${(c.count / max) * 100}%` }} aria-hidden />
        </li>
      ))}
    </ul>
  );
}

export function Rating({ value }: { value: string }) {
  const low = Number(value) <= 2;
  return (
    <span className={`inline-grid size-10 shrink-0 place-items-center text-xl font-bold tabular-nums ${low ? "bg-kent text-white" : "bg-wash"}`}>
      <span className="sr-only">Rated </span>{value}
    </span>
  );
}
