import type { Area } from "@/lib/config";
import { backgroundOf, placeMarkers, position } from "@/lib/map";
import type { ClosureItem } from "@/lib/types";

/** Solid for a closed road, outlined for closed lanes, so they differ by more than colour. */
export function Marker({ number, closed }: { number?: number; closed: boolean }) {
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full border-2 border-kent text-sm ${number ? "size-6" : "size-4"} leading-none font-bold tabular-nums ${closed ? "bg-kent text-white" : "bg-paper text-kent-ink"}`}>
      {number}
    </span>
  );
}

const line = { fill: "none", strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" } as const;

/** Keeps names readable where they cross a road. */
const halo = Array(4).fill("0 0 3px var(--wash)").join(", ");

/** The list below it holds the same facts, so the map is one image to a screen reader. */
export function ClosureMap({ area, items }: { area: Area; items: ClosureItem[] }) {
  const background = backgroundOf(area);
  const markers = placeMarkers(background, items);
  const { view, sea, a, primary, motorway, towns, roads } = background;
  return (
    <figure className="mb-6">
      <div role="img" aria-label={`Map of planned closures around ${area.name}. The numbered list has the details.`}
        className="relative overflow-hidden border border-line bg-wash" style={{ aspectRatio: `${view[2]} / ${view[3]}` }}>
        <svg viewBox={view.join(" ")} className="absolute inset-0 size-full" aria-hidden>
          <path d={sea} className="fill-water/20" />
          <path d={a} {...line} className="stroke-soft/50" strokeWidth={1} />
          <path d={primary} {...line} className="stroke-soft/70" strokeWidth={2} />
          <path d={motorway} {...line} className="stroke-soft" strokeWidth={3.5} />
          {items.map((c) => (
            <path key={c.id} d={c.details.lines.map((l) => `M${l.map((p) => p.join(" ")).join("L")}`).join("")} {...line}
              className="stroke-kent-ink" strokeWidth={c.details.closed ? 7 : 3} />
          ))}
          {markers.map(({ at, on }, i) => at !== on && (
            <path key={items[i].id} d={`M${on.join(" ")}L${at.join(" ")}`} {...line} className="stroke-kent-ink" strokeWidth={1.5} />
          ))}
        </svg>
        {roads.map((r) => (
          <span key={r.name} aria-hidden style={position(background, [r.x, r.y])}
            className="absolute -translate-1/2 bg-paper px-1 text-[0.6875rem] leading-tight font-semibold text-soft">{r.name}</span>
        ))}
        {towns.map((t) => (
          <span key={t.name} aria-hidden style={{ ...position(background, [t.x, t.y]), textShadow: halo }}
            className={`absolute -translate-1/2 whitespace-nowrap ${t.name === area.name ? "text-base font-bold" : "text-xs sm:text-sm"}`}>{t.name}</span>
        ))}
        {markers.map(({ at }, i) => (
          <span key={items[i].id} className="absolute -translate-1/2" style={position(background, at)}><Marker number={i + 1} closed={items[i].details.closed} /></span>
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-soft">
        <span className="flex items-center gap-2"><Marker closed />Road or slip road closed</span>
        <span className="flex items-center gap-2"><Marker closed={false} />Lane closed or other works</span>
        <span className="w-full">Contains OS data © Crown copyright and database right 2026.</span>
      </figcaption>
    </figure>
  );
}
