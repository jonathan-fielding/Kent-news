import type { Area } from "@/lib/config";
import { backgroundOf, position, toMap } from "@/lib/map";
import { HALF_HEIGHT, HALF_WIDTH, type SiteMap } from "@/lib/planning";

const line = { fill: "none", strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" } as const;
const halo = Array(4).fill("0 0 3px var(--wash)").join(", ");
const view = [-HALF_WIDTH, -HALF_HEIGHT, HALF_WIDTH * 2, HALF_HEIGHT * 2] as const;
const at = (x: number, y: number) => ({ left: `${((x + HALF_WIDTH) / (HALF_WIDTH * 2)) * 100}%`, top: `${((y + HALF_HEIGHT) / (HALF_HEIGHT * 2)) * 100}%` });
const RINGS = [200, 400];

const Pin = ({ className = "size-5" }: { className?: string }) => <span className={`block rounded-full border-4 border-paper bg-kent ${className}`} />;

/** The streets around a site. The text on the page gives the same facts, so it is one image to a screen reader. */
export function StreetMap({ map, label }: { map: SiteMap; label: string }) {
  return (
    <figure>
      <div role="img" aria-label={label} className="relative overflow-hidden border border-line bg-wash" style={{ aspectRatio: `${view[2]} / ${view[3]}` }}>
        <svg viewBox={view.join(" ")} className="absolute inset-0 size-full" aria-hidden>
          <path d={map.green} className="fill-[#3f7d4e]/15" />
          <path d={map.water} className="fill-water/30" />
          <path d={map.streams} {...line} className="stroke-water/60" strokeWidth={2} />
          <path d={map.buildings} className="fill-soft/30" />
          <path d={map.lanes} {...line} className="stroke-soft/40" strokeWidth={1} />
          <path d={map.roads} {...line} className="stroke-soft/70" strokeWidth={4} />
          <path d={map.rail} {...line} className="stroke-ink" strokeWidth={2} strokeDasharray="8 5" />
          {RINGS.map((r) => <circle key={r} r={r} {...line} className="stroke-kent-ink" strokeWidth={1.5} strokeDasharray="4 6" />)}
          <circle r={60} className="fill-kent/20" />
        </svg>
        {/* Up and to the right, where even the larger circle is inside the frame. */}
        {RINGS.map((r) => <span key={r} aria-hidden style={{ ...at(r * Math.SQRT1_2, -r * Math.SQRT1_2), textShadow: halo }} className="absolute -translate-1/2 text-xs font-semibold whitespace-nowrap text-kent-ink">{r} m</span>)}
        {map.streets.map((s) => (
          <span key={s.name} aria-hidden style={{ ...at(s.x, s.y), textShadow: halo }} className="absolute hidden -translate-1/2 text-xs font-semibold whitespace-nowrap sm:block">{s.name}</span>
        ))}
        {/* Numbered as in the list beside the map, so a place off the edge leaves a gap. */}
        {map.places.map((p, i) => Math.abs(p.x) < HALF_WIDTH - 20 && Math.abs(p.y) < HALF_HEIGHT - 20 && (
          <span key={`${p.kind} ${p.name}`} aria-hidden style={at(p.x, p.y)} className="absolute grid size-5 -translate-1/2 place-items-center rounded-full bg-water text-xs font-bold text-paper">{i + 1}</span>
        ))}
        <span aria-hidden style={at(0, 0)} className="absolute -translate-1/2"><Pin /></span>
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-soft">
        <span className="flex items-center gap-2"><Pin className="size-4" />The application&apos;s location</span>
        <span>Dashed circles are 200 m and 400 m away</span>
        <span className="w-full">The marker is a single point, not the boundary of the site. Map data © <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</span>
      </figcaption>
    </figure>
  );
}

/** Where the site is in the wider area, on the same background as the closures map. */
export function LocatorMap({ area, location }: { area: Area; location: { lat: number; lng: number } }) {
  const background = backgroundOf(area);
  const { view, sea, a, primary, motorway, towns } = background;
  const point = toMap(area, location.lat, location.lng);
  return (
    <figure>
      <div role="img" aria-label={`Where the site is around ${area.name}`} className="relative overflow-hidden border border-line bg-wash" style={{ aspectRatio: `${view[2]} / ${view[3]}` }}>
        <svg viewBox={view.join(" ")} className="absolute inset-0 size-full" aria-hidden>
          <path d={sea} className="fill-water/20" />
          <path d={a} {...line} className="stroke-soft/40" strokeWidth={1} />
          <path d={primary} {...line} className="stroke-soft/60" strokeWidth={1.5} />
          <path d={motorway} {...line} className="stroke-soft" strokeWidth={2.5} />
        </svg>
        {towns.filter((t) => t.name === area.name).map((t) => (
          <span key={t.name} aria-hidden style={{ ...position(background, [t.x, t.y]), textShadow: halo }} className="absolute -translate-1/2 text-sm font-bold">{t.name}</span>
        ))}
        <span aria-hidden style={position(background, point)} className="absolute -translate-1/2"><Pin className="size-4" /></span>
      </div>
      <figcaption className="mt-2 text-sm text-soft">Contains OS data © Crown copyright and database right 2026.</figcaption>
    </figure>
  );
}
