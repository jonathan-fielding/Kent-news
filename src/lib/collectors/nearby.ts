import type { Nearby } from "../planning";

/** Public copies of the same service. Each is often too busy to answer, so take them in turn. */
const SERVERS = ["https://overpass.private.coffee", "https://overpass.kumi.systems", "https://overpass-api.de"];
const TRIES = 6;
const RADIUS = 500;

type LatLon = { lat: number; lon: number };
export type OsmElement = {
  tags?: Record<string, string>;
  geometry?: LatLon[];
  lat?: number;
  lon?: number;
  bounds?: { minlat: number; minlon: number; maxlat: number; maxlon: number };
};

const query = (lat: number, lng: number) => {
  const near = `(around:${RADIUS},${lat},${lng})`;
  return `[out:json][timeout:25];(way${near}[highway~"^(trunk|primary|secondary|tertiary|unclassified|residential|living_street)$"][name];nwr${near}[amenity~"^(school|kindergarten|doctors|hospital)$"];nwr${near}[leisure=park];);out geom;`;
};

const KINDS: Record<string, string> = { school: "School", kindergarten: "Nursery", doctors: "Doctor's surgery", hospital: "Hospital", park: "Park" };

export function parseNearby(lat: number, lng: number, elements: OsmElement[]): Nearby {
  const east = 111_320 * Math.cos((lat * Math.PI) / 180);
  const toXY = (p: LatLon) => [Math.round((p.lon - lng) * east), Math.round((lat - p.lat) * 111_320)] as const;
  const streets = new Map<string, number>();
  const places = new Map<string, Nearby["places"][number]>();
  for (const { tags = {}, geometry, ...e } of elements) {
    if (tags.highway && tags.name) {
      const nearest = Math.min(...(geometry ?? []).map((p) => Math.hypot(...toXY(p))));
      if (nearest < (streets.get(tags.name) ?? Infinity)) streets.set(tags.name, nearest);
    }
    const kind = KINDS[tags.amenity] ?? KINDS[tags.leisure];
    if (!kind || !tags.name) continue;
    const centre = e.bounds ? { lat: (e.bounds.minlat + e.bounds.maxlat) / 2, lon: (e.bounds.minlon + e.bounds.maxlon) / 2 }
      : e.lat !== undefined && e.lon !== undefined ? { lat: e.lat, lon: e.lon } : geometry?.[0];
    if (!centre) continue;
    const [x, y] = toXY(centre);
    const metres = Math.round(Math.hypot(x, y) / 10) * 10;
    const key = `${kind} ${tags.name}`;
    if (metres <= RADIUS && metres < (places.get(key)?.metres ?? Infinity)) places.set(key, { name: tags.name, kind, x, y, metres });
  }
  return {
    lat,
    lng,
    streets: [...streets].sort((a, b) => a[1] - b[1]).slice(0, 4).map(([name]) => name),
    places: [...places.values()].sort((a, b) => a.metres - b.metres).slice(0, 6),
  };
}

export async function collectNearby(lat: number, lng: number): Promise<Nearby> {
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
      // A remark means it gave up part way.
      if (data.remark) throw new Error(data.remark);
      return parseNearby(lat, lng, data.elements);
    } catch (error) {
      problem = `${new URL(server).host}: ${error instanceof Error ? error.message : error}`;
      await new Promise((done) => setTimeout(done, 10_000));
    }
  }
  throw new Error(`No map server answered. Last, ${problem}`);
}
