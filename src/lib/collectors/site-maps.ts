import { HALF_HEIGHT, HALF_WIDTH, type SiteMap } from "../planning";

/** Public copies of the same service. Each is often too busy to answer, so take them in turn. */
const SERVERS = ["https://overpass.private.coffee", "https://overpass.kumi.systems", "https://overpass-api.de"];
const TRIES = 6;
/** A little more than the corner of the map is from the centre. */
const RADIUS = 650;

type LatLon = { lat: number; lon: number };
export type OsmElement = {
  type: string;
  tags?: Record<string, string>;
  geometry?: LatLon[];
  lat?: number;
  lon?: number;
  bounds?: { minlat: number; minlon: number; maxlat: number; maxlon: number };
};

const query = (lat: number, lng: number) => {
  const near = `(around:${RADIUS},${lat},${lng})`;
  return `[out:json][timeout:25];(way${near}[highway];way${near}[building];way${near}[natural=water];way${near}[waterway~"^(river|stream|canal)$"];way${near}[railway=rail];way${near}[leisure~"^(park|recreation_ground|pitch|playground)$"];way${near}[landuse~"^(recreation_ground|forest|meadow|grass)$"];way${near}[natural=wood];nwr${near}[amenity~"^(school|kindergarten|doctors|hospital)$"];nwr${near}[leisure=park];);out geom;`;
};

const LANES = /^(footway|path|cycleway|bridleway|steps|track|pedestrian|service)$/;
const ROADS = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street)(_link)?$/;
const KINDS: Record<string, string> = { school: "School", kindergarten: "Nursery", doctors: "Doctor's surgery", hospital: "Hospital", park: "Park" };

export function drawSiteMap(lat: number, lng: number, elements: OsmElement[]): SiteMap {
  const east = 111_320 * Math.cos((lat * Math.PI) / 180);
  const toXY = (p: LatLon) => [Math.round((p.lon - lng) * east), Math.round((lat - p.lat) * 111_320)] as const;
  const map: SiteMap = { lat, lng, green: "", water: "", streams: "", buildings: "", lanes: "", roads: "", rail: "", streets: [], places: [] };
  const streets = new Map<string, { x: number; y: number; d: number }>();
  const places = new Map<string, SiteMap["places"][number]>();
  for (const { tags = {}, geometry, ...e } of elements) {
    const points = geometry?.map(toXY) ?? [];
    const kind = KINDS[tags.amenity] ?? KINDS[tags.leisure];
    if (kind && tags.name) {
      const centre = e.bounds ? { lat: (e.bounds.minlat + e.bounds.maxlat) / 2, lon: (e.bounds.minlon + e.bounds.maxlon) / 2 }
        : e.lat !== undefined && e.lon !== undefined ? { lat: e.lat, lon: e.lon } : geometry?.[0];
      if (centre) {
        const [x, y] = toXY(centre);
        const metres = Math.round(Math.hypot(x, y) / 10) * 10;
        const key = `${kind} ${tags.name}`;
        if (metres <= RADIUS && metres < (places.get(key)?.metres ?? Infinity)) places.set(key, { name: tags.name, kind, x, y, metres });
      }
    }
    // Lines with every point off the map add nothing to the drawing.
    if (points.length < 2 || points.every(([x, y]) => Math.abs(x) > HALF_WIDTH + 100 || Math.abs(y) > HALF_HEIGHT + 100)) continue;
    const path = `M${points.map((p) => p.join(" ")).join("L")}`;
    if (tags.building) map.buildings += `${path}Z`;
    else if (tags.natural === "water") map.water += `${path}Z`;
    else if (tags.waterway) map.streams += path;
    else if (tags.railway === "rail") map.rail += path;
    else if (tags.highway) {
      if (LANES.test(tags.highway)) map.lanes += path;
      else if (ROADS.test(tags.highway)) {
        map.roads += path;
        // Name each street at its point nearest the site that is well inside the drawing.
        for (const [x, y] of points) {
          if (!tags.name || Math.abs(x) > HALF_WIDTH - 90 || Math.abs(y) > HALF_HEIGHT - 30) continue;
          const d = Math.hypot(x, y);
          if (d < (streets.get(tags.name)?.d ?? Infinity)) streets.set(tags.name, { x, y, d });
        }
      }
    } else if (tags.leisure || tags.landuse || tags.natural === "wood") map.green += `${path}Z`;
  }
  // The nearest streets, keeping their names apart and clear of the marker.
  for (const [name, { x, y }] of [...streets].sort((a, b) => a[1].d - b[1].d)) {
    const clear = (other: { x: number; y: number }) => Math.abs(other.x - x) > 170 || Math.abs(other.y - y) > 60;
    if (map.streets.length < 7 && clear({ x: 0, y: 0 }) && map.streets.every(clear)) map.streets.push({ name, x, y });
  }
  map.places = [...places.values()].sort((a, b) => a.metres - b.metres).slice(0, 6);
  return map;
}

export async function collectSiteMap(lat: number, lng: number): Promise<SiteMap> {
  let problem = "";
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const server = SERVERS[attempt % SERVERS.length];
    try {
      const res = await fetch(`${server}/api/interpreter`, {
        method: "POST",
        headers: { "User-Agent": "KentPulse-prototype/0.1" },
        body: new URLSearchParams({ data: query(lat, lng) }),
        signal: AbortSignal.timeout(40_000),
      });
      if (!res.ok) throw new Error(`answered ${res.status}`);
      const data = (await res.json()) as { elements: OsmElement[]; remark?: string };
      // A remark means it gave up part way, so the drawing would have gaps.
      if (data.remark) throw new Error(data.remark);
      return drawSiteMap(lat, lng, data.elements);
    } catch (error) {
      problem = `${new URL(server).host}: ${error instanceof Error ? error.message : error}`;
      await new Promise((done) => setTimeout(done, 10_000));
    }
  }
  throw new Error(`No map server answered. Last, ${problem}`);
}
