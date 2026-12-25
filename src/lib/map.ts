import type { Area } from "./config";
import ashford from "./maps/ashford.json";
import canterbury from "./maps/canterbury.json";
import type { ClosureItem, Point } from "./types";

type Background = typeof ashford;

const backgrounds: Record<string, Background> = { ashford, canterbury };
export function backgroundOf(area: Area) {
  const background = backgrounds[area.slug];
  if (!background) throw new Error(`No map for ${area.name}. Make one with scripts/make-map.py`);
  return background;
}

/** Places a point on the map. scripts/make-map.py uses the same sum for the background. */
export const toMap = (area: Area, lat: number, lng: number): Point => [
  Math.round((lng - area.lng) * 11120 * Math.cos((area.lat * Math.PI) / 180)),
  Math.round(-(lat - area.lat) * 11120),
];

/** Where a point sits, for placing text over the drawing at any size. */
export const position = ({ view: [left, top, width, height] }: Background, [x, y]: Point) => ({ left: `${((x - left) / width) * 100}%`, top: `${((y - top) / height) * 100}%` });

/** Markers closer than this would touch on a phone. */
const GAP = 380;
const EDGE = 200;
/** Whether a marker would cover a town name on a phone, where a letter is about 90 wide. */
const coversName = (background: Background, [x, y]: Point) =>
  background.towns.some((t) => Math.abs(t.x - x) < t.name.length * 45 + 190 && Math.abs(t.y - y) < 270);
const inside = ({ view: [left, top, width, height] }: Background, [x, y]: Point, edge = 0) => x >= left + edge && x <= left + width - edge && y >= top + edge && y <= top + height - edge;
const apart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Puts each number on its closure, or beside it when another number or a town name is in the way. */
export function placeMarkers(background: Background, items: ClosureItem[]) {
  const placed: { at: Point; on: Point }[] = [];
  for (const { details } of items) {
    const points = details.lines.flat().filter((p) => inside(background, p));
    if (!points.length) {
      placed.push({ at: [0, 0], on: [0, 0] });
      continue;
    }
    const mean: Point = [points.reduce((sum, p) => sum + p[0], 0) / points.length, points.reduce((sum, p) => sum + p[1], 0) / points.length];
    const on = points.reduce((best, p) => (apart(p, mean) < apart(best, mean) ? p : best));
    // Look further and further out, clockwise from the top.
    const spots: Point[] = [on];
    for (const ring of [1, 1.5, 2, 3]) {
      for (let turn = 0; turn < 12; turn++) {
        const angle = (turn * Math.PI) / 6;
        spots.push([Math.round(on[0] + Math.sin(angle) * GAP * ring), Math.round(on[1] - Math.cos(angle) * GAP * ring)]);
      }
    }
    const free = spots.filter((s) => inside(background, s, EDGE) && placed.every((p) => apart(p.at, s) >= GAP));
    const at = free.find((s) => !coversName(background, s)) ?? free[0] ?? on;
    placed.push({ at, on });
  }
  return placed;
}
