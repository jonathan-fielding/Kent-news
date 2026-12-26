import type { CrimeMonth } from "@/lib/collectors/police";
import type { Area } from "@/lib/config";
import { monthName } from "@/lib/format";
import { Section } from "./ui";

/** Monthly totals as columns from zero, with the same figures in a table. */
export function CrimeMonths({ area, months }: { area: Area; months: CrimeMonth[] }) {
  const shown = months.slice(-36);
  if (shown.length < 2) return null;
  const step = 100;
  const top = Math.ceil(Math.max(...shown.map((m) => m.total)) / step) * step;
  const ticks = [top, top / 2, 0];
  return (
    <Section title="Month by month">
      <p className="mb-10 text-soft">Crimes and incidents recorded each month within a mile of the {area.centre}.</p>
      <div aria-hidden className="grid grid-cols-[auto_1fr] gap-x-2 text-sm text-soft">
        <div className="relative w-8 text-right tabular-nums">
          {ticks.map((t) => <span key={t} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>{t}</span>)}
        </div>
        <div className="relative h-52">
          {ticks.map((t) => <div key={t} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${(t / top) * 100}%` }} />)}
          <div className="absolute inset-0 flex">
            {shown.map((m, i) => (
              <div key={m.month} className="group relative flex h-full flex-1 items-end justify-center px-px">
                <div className="w-full max-w-6 rounded-t-sm bg-ink group-hover:bg-kent" style={{ height: `${(m.total / top) * 100}%` }} />
                <p className={`pointer-events-none absolute -top-9 z-10 hidden bg-ink px-2 py-1 whitespace-nowrap text-paper group-hover:block ${i < shown.length / 2 ? "left-0" : "right-0"}`}>
                  {monthName(m.month)}: {m.total.toLocaleString("en-GB")}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="col-start-2 mt-2 flex justify-between">
          <span>{monthName(shown[0].month)}</span><span>{monthName(shown.at(-1)!.month)}</span>
        </div>
      </div>
      <details className="mt-5">
        <summary className="cursor-pointer font-semibold">Show the figures</summary>
        <table className="mt-3 w-full max-w-sm text-left">
          <thead className="text-sm text-soft">
            <tr className="border-b border-line"><th scope="col" className="py-2 font-semibold">Month</th><th scope="col" className="py-2 text-right font-semibold">Total</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {[...shown].reverse().map((m) => (
              <tr key={m.month}><th scope="row" className="py-2 font-normal">{monthName(m.month)}</th><td className="py-2 text-right tabular-nums">{m.total.toLocaleString("en-GB")}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </Section>
  );
}
