"""Makes the background for the closures map: src/lib/maps/<town>.json.

Only needed for a new town, or to refresh the roads. Needs: pip install pyshp pyproj shapely
Download "OS VectorMap District" shapefiles for the grid squares you need from
https://osdatahub.os.uk/downloads/open/VectorMapDistrict and unzip them into one folder.

Usage: python scripts/make-map.py <folder> src/lib/maps/<town>.json
The file name picks the settings from MAPS below.
"""
import json, math, sys
from pathlib import Path

import shapefile
from pyproj import Transformer
from shapely import transform
from shapely.geometry import LineString, Point, box, shape
from shapely.ops import linemerge, unary_union

# Kilometres shown west, south, east and north of the centre.
# How far to move each name off its town centre, to keep it clear of roads: units of 10 m, right and down.
# Where to name each road: the point on it nearest this many km east and north of the centre.
MAPS = {
    "ashford": {
        # Keep each centre the same as in src/lib/config.ts.
        "centre": (51.1465, 0.875),
        "view": (-25, -24, 25, 21),
        "towns": {
            "Ashford": (-420, 170), "Canterbury": (0, -130), "Faversham": (0, -100), "Folkestone": (-120, 230), "Hythe": (60, 420),
            "New Romney": (-150, 170), "Rye": (-190, 0), "Tenterden": (0, 110), "Headcorn": (-100, 0), "Charing": (-60, 130),
        },
        "roads": {"M20": (-12, 9), "M2": (-8, 19), "A28": (6, 6), "A2": (15, 11), "A2070": (3, -8), "A259": (8, -15), "A251": (1, 9), "A229": (-22, -4)},
    },
    "canterbury": {
        "centre": (51.279, 1.08),
        "view": (-25, -24, 25, 21),
        "towns": {
            "Canterbury": (-420, -130), "Whitstable": (-60, -110), "Herne Bay": (0, -130), "Faversham": (0, 170), "Ashford": (-150, 170),
            "Folkestone": (-200, -170), "Dover": (60, 190), "Deal": (-170, 0), "Sandwich": (-60, -120), "Margate": (-60, -110),
            "Ramsgate": (-300, 130),
        },
        "roads": {"M2": (-18, 2), "M20": (-9, -19), "A2": (8, -8), "A28": (-7, -6), "A299": (9, 9), "A256": (16, -7), "A257": (9, 0), "A260": (7, -14)},
    },
}
TOWN = MAPS[Path(sys.argv[2]).stem]
(LAT, LNG), VIEW, TOWNS, ROADS = TOWN["centre"], TOWN["view"], TOWN["towns"], TOWN["roads"]

to_latlng = Transformer.from_crs(27700, 4326, always_xy=True)
to_grid = Transformer.from_crs(4326, 27700, always_xy=True)


def to_map(points):
    """Same sum as toMap in src/lib/map.ts: units of 10 m from the centre, y pointing down."""
    lng, lat = to_latlng.transform(points[:, 0], points[:, 1])
    points = points.copy()
    points[:, 0] = (lng - LNG) * 11120 * math.cos(math.radians(LAT))
    points[:, 1] = -(lat - LAT) * 11120
    return points


view = box(VIEW[0] * 100, -VIEW[3] * 100, VIEW[2] * 100, -VIEW[1] * 100)
cx, cy = to_grid.transform(LNG, LAT)
near = (cx - 30000, cy - 30000, cx + 30000, cy + 30000)


def read(folder, layer):
    for file in sorted(Path(folder).rglob(f"*_{layer}.shp")):
        with shapefile.Reader(str(file), encoding="latin1") as r:
            yield from r.iterShapeRecords(bbox=near)


def lines(g):
    return [x for x in getattr(g, "geoms", [g]) if isinstance(x, LineString)]


def path(points, close=False):
    """A compact SVG path of whole-number steps."""
    pts = [(round(x), round(y)) for x, y in points]
    out, (px, py) = f"M{pts[0][0]} {pts[0][1]}", pts[0]
    for x, y in pts[1:]:
        if (x, y) != (px, py):
            out += f"l{x - px} {y - py}"
            px, py = x, y
    return out + ("z" if close else "")


def main(folder, target):
    kinds = {"motorway": {}, "primary": {}, "a": {}}
    for s in read(folder, "Road"):
        c = s.record["CLASSIFICA"]
        kind = "motorway" if c.startswith("Motorway") else "primary" if c.startswith("Primary") else "a" if c.startswith("A Road") else None
        if kind:
            kinds[kind].setdefault(s.record["ROADNUMBER"], []).append(shape(s.shape.__geo_interface__))

    named, out = {}, {"view": [VIEW[0] * 100, -VIEW[3] * 100, (VIEW[2] - VIEW[0]) * 100, (VIEW[3] - VIEW[1]) * 100]}
    for kind, roads in kinds.items():
        d = []
        for name, parts in roads.items():
            merged = unary_union([transform(p, to_map) for p in parts])
            merged = merged if isinstance(merged, LineString) else linemerge(merged)
            merged = merged.intersection(view)
            named[name] = unary_union([named[name], merged]) if name in named else merged
            # Drop crumbs under 100 m, such as roundabout arms, and wiggles under 40 m.
            d += [path(x.simplify(4).coords) for x in lines(merged) if x.length > 10]
        out[kind] = "".join(d)

    sea = unary_union([transform(shape(s.shape.__geo_interface__).buffer(0), to_map) for s in read(folder, "TidalWater")])
    # Closing and reopening the shape removes narrow creeks.
    sea = sea.buffer(-8).buffer(8).intersection(view).simplify(6)
    # Squares that are all sea have no data, so they look like land. Real land has roads.
    network = unary_union(list(named.values()))
    land = view.difference(sea)
    sea = unary_union([sea.buffer(1), *(p.buffer(1) for p in getattr(land, "geoms", [land]) if not p.intersects(network))]).intersection(view)
    out["sea"] = "".join(path(ring.coords, True) for p in getattr(sea, "geoms", [sea]) if p.area > 2500 for ring in [p.exterior, *p.interiors])

    places = {}
    for s in read(folder, "NamedPlace"):
        # Larger towns are in capitals.
        name = next((t for t in TOWNS if t.upper() == s.record["DISTNAME"].upper()), None)
        at = transform(Point(s.shape.points[0]), to_map)
        # Points aren't filtered on reading, and there is another Ashford near Heathrow.
        if name and view.contains(at) and s.record["CLASSIFICA"] == "Populated Place":
            size = ["Small", "Medium", "Large", "Extra Large"].index(s.record["FONTHEIGHT"])
            if name not in places or size > places[name][0]:
                places[name] = (size, at)
    missing = [t for t in TOWNS if t not in places] + [r for r in ROADS if r not in named]
    if missing:
        sys.exit(f"Not found: {', '.join(missing)}")
    out["towns"] = [{"name": t, "x": round(places[t][1].x + dx), "y": round(places[t][1].y + dy)} for t, (dx, dy) in TOWNS.items()]
    out["roads"] = []
    for name, (east, north) in ROADS.items():
        at = named[name].interpolate(named[name].project(Point(east * 100, -north * 100)))
        out["roads"].append({"name": name, "x": round(at.x), "y": round(at.y)})

    Path(target).parent.mkdir(parents=True, exist_ok=True)
    Path(target).write_text(json.dumps(out, indent=1) + "\n")
    print({k: len(v) for k, v in out.items()})


main(*sys.argv[1:3])
