"""Regenerate the service locator's small, self-hosted SVG paths.

Optional maintenance only. Install pyshp 2.3 and Shapely 2.x in a local
environment. Run from the repository with a directory for the source ZIPs:
    python3 scripts/generate_la_basemap.py /tmp/shaffer-la-census

Public domain U.S. Census Bureau cartographic boundary and TIGER/Line files.
The simplified geometry is context for local coverage, not navigation.
"""
from collections import defaultdict
import json
from math import asinh, degrees, radians, tan
from pathlib import Path
import sys
from urllib.request import urlretrieve

import shapefile
from shapely.geometry import box, shape
from shapely.ops import linemerge, unary_union


SOURCES = {
    "land": "GENZ2024/shp/cb_2024_us_county_500k.zip",
    "urban": "GENZ2020/shp/cb_2020_us_ua20_500k.zip",
    "roads": "TIGER2024/PRISECROADS/tl_2024_06_prisecroads.zip",
}
WEST, SOUTH, EAST, NORTH = -120.2, 33.15, -116.45, 35.1
EXTENT = box(WEST, SOUTH, EAST, NORTH)
SCALE = 10000  # integer points per degree, approximately 10 m
OUTPUT = Path(__file__).resolve().parents[1] / "site/app/components/la-basemap.json"


def mercator_y(lat):
    return degrees(asinh(tan(radians(lat))))


def point(x, y):
    return round(SCALE * (x - WEST)), round(SCALE * (mercator_y(NORTH) - mercator_y(y)))


def shapes(cache, layer):
    url = "https://www2.census.gov/geo/tiger/" + SOURCES[layer]
    path = cache / Path(url).name
    if not path.is_file():
        urlretrieve(url, path)
    with shapefile.Reader(str(path)) as data:
        for row in data.iterShapeRecords(bbox=EXTENT.bounds):
            if row.shape.points:
                geom = shape(row.shape.__geo_interface__)
                if geom.intersects(EXTENT):
                    yield row.record.as_dict(), geom.intersection(EXTENT)


def draw(geom):
    """Encode relative line segments and omit sub-pixel islands."""
    if geom.is_empty:
        return ""
    if hasattr(geom, "geoms"):
        return "".join(draw(g) for g in geom.geoms)
    if geom.geom_type == "Polygon":
        if geom.area < 0.000025:
            return ""
        return draw(geom.exterior)
    if geom.length < 0.003:
        return ""
    coords = [point(*xy) for xy in geom.coords]
    (x, y) = coords[0]
    parts = [f"M{x} {y}l"]
    for px, py in coords[1:]:
        if (px, py) != (x, y):
            parts.append(f"{px-x} {py-y}")
            x, y = px, py
    if len(parts) == 1:
        return ""
    return " ".join(parts).replace(" -", "-") + ("Z" if geom.is_ring else "")


def main(cache):
    cache.mkdir(parents=True, exist_ok=True)
    width, height = point(EAST, SOUTH)
    data = {"bounds": [[SOUTH, WEST], [NORTH, EAST]], "viewBox": f"0 0 {width} {height}"}
    for key in ["land", "urban"]:
        area = unary_union([g for _, g in shapes(cache, key)])
        data[key] = draw(area.simplify(0.0014, preserve_topology=False))
    roads = defaultdict(list)
    for record, geom in shapes(cache, "roads"):
        key = "highways" if record["MTFCC"] == "S1100" else "streets"
        roads[key].append(geom)
    for key, paths in roads.items():
        data[key] = draw(linemerge(unary_union(paths)).simplify(0.0008))
    OUTPUT.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Provide a directory to cache the source ZIP files.")
    main(Path(sys.argv[1]))
