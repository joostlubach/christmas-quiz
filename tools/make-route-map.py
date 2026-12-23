# Usage: python3 tools/make-route-map.py osm.json web/public/images/route-map.svg
# Renders OpenStreetMap data (an Overpass `out geom` export of the bbox below)
# into an SVG of the streets between Taboo and Club Church.
import json, math, sys
from xml.sax.saxutils import escape


def main(osm_path, out):
    elements = json.load(open(osm_path))['elements']
    x0, y0 = mercator(NORTH, WEST)
    x1, y1 = mercator(SOUTH, EAST)
    k = WIDTH / (x1 - x0)
    height = round((y1 - y0) * k)

    def project(lat, lon):
        x, y = mercator(lat, lon)
        return (x - x0) * k, (y - y0) * k

    def points(geometry):
        return ' '.join(f'{x:.1f},{y:.1f}' for x, y in (project(p['lat'], p['lon']) for p in geometry))

    svg = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {height}" width="{WIDTH}" height="{height}">',
        f'<rect width="{WIDTH}" height="{height}" fill="{LAND}"/>',
    ]

    def areas(layer, match, color):
        svg.append(f'<g id="{layer}">')
        for e in elements:
            if match(e.get('tags', {})):
                for ring, outer in rings(e):
                    if len(ring) > 2:
                        svg.append(f'<polygon points="{points(ring)}" fill="{color if outer else LAND}"/>')
        svg.append('</g>')

    areas('water', lambda t: t.get('natural') == 'water' or t.get('waterway') == 'riverbank', WATER)
    areas('parks', lambda t: t.get('leisure') in ('park', 'garden') or t.get('landuse') == 'grass', PARK)
    areas('buildings', lambda t: 'building' in t, BUILDING)

    roads = [e for e in elements if kind(e) in ROADS and 'geometry' in e]
    rank = list(ROADS)[::-1]
    roads.sort(key=lambda e: rank.index(kind(e)))
    for layer, edge in (('road-edges', True), ('roads', False)):
        svg.append(f'<g id="{layer}" fill="none" stroke-linecap="round" stroke-linejoin="round">')
        for e in roads:
            width, fill, stroke = ROADS[kind(e)]
            svg.append(
                f'<polyline points="{points(e["geometry"])}" stroke="{stroke if edge else fill}" '
                f'stroke-width="{width + 3 if edge else width}"/>'
            )
        svg.append('</g>')

    svg.append(f'<g id="labels" font-family="Helvetica, Arial, sans-serif" font-size="13" fill="{LABEL}" '
               f'text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="{LAND}" stroke-width="3">')
    for name, geometry in longest_by_name(roads).items():
        mid = len(geometry) // 2
        (ax, ay), (bx, by) = project(**geometry[mid - 1]), project(**geometry[mid])
        angle = math.degrees(math.atan2(by - ay, bx - ax))
        if angle > 90:
            angle -= 180
        elif angle < -90:
            angle += 180
        svg.append(f'<text transform="translate({(ax + bx) / 2:.1f} {(ay + by) / 2:.1f}) rotate({angle:.1f})">{escape(name)}</text>')
    svg.append('</g>')

    svg.append('<g id="places" font-family="Helvetica, Arial, sans-serif" font-size="16" font-weight="bold">')
    for name, (lat, lon) in PLACES.items():
        x, y = project(lat, lon)
        svg.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="9" fill="{MARKER}" stroke="white" stroke-width="3"/>')
        svg.append(f'<text x="{x:.1f}" y="{y - 16:.1f}" text-anchor="middle" fill="{MARKER}" '
                   f'paint-order="stroke" stroke="white" stroke-width="4">{name}</text>')
    svg.append('</g>')

    svg.append('<g id="routes"></g>')
    svg.append('</svg>')
    open(out, 'w').write('\n'.join(svg))
    print(f'{WIDTH}x{height}')


WEST, EAST, SOUTH, NORTH = 4.8815, 4.8955, 52.3615, 52.3690
WIDTH = 1200

PLACES = {
    'Taboo': (52.3664557, 4.8909886),
    'Church': (52.3652055, 4.8856002),
}

LAND, WATER, PARK, BUILDING = '#f3f1ed', '#a3cdf2', '#cfe6c0', '#e6e2dc'
LABEL, MARKER = '#6f6a62', '#c3202f'
ROADS = {
    'primary': (14, '#fde9a8', '#e8cf7f'), 'secondary': (13, '#ffffff', '#d9d3c9'),
    'tertiary': (12, '#ffffff', '#d9d3c9'), 'residential': (9, '#ffffff', '#e1dcd3'),
    'unclassified': (9, '#ffffff', '#e1dcd3'), 'living_street': (8, '#ffffff', '#e1dcd3'),
    'pedestrian': (8, '#f7f5f2', '#e1dcd3'), 'cycleway': (4, '#ffffff', '#e1dcd3'),
}


def mercator(lat, lon):
    return lon, -math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) * 180 / math.pi


def kind(e):
    return e.get('tags', {}).get('highway', '').replace('_link', '')


def longest_by_name(roads):
    best = {}
    for e in roads:
        name = e['tags'].get('name')
        if name and len(e['geometry']) > 1 and len(e['geometry']) > len(best.get(name, [])):
            best[name] = e['geometry']
    return best


# Closed rings of a way or multipolygon, with whether each is an outer ring.
def rings(e):
    if e['type'] == 'way':
        geometry = e.get('geometry', [])
        return [(geometry, True)] if geometry and geometry[0] == geometry[-1] else []
    result = []
    for role in ('outer', 'inner'):
        parts = [m['geometry'] for m in e.get('members', []) if m.get('role') == role and m.get('geometry')]
        result += [(ring, role == 'outer') for ring in stitch(parts)]
    return result


def stitch(parts):
    parts = [list(p) for p in parts]
    done = []
    while parts:
        ring = parts.pop(0)
        changed = True
        while ring[0] != ring[-1] and changed:
            changed = False
            for i, p in enumerate(parts):
                if p[0] == ring[-1]:
                    ring += p[1:]
                elif p[-1] == ring[-1]:
                    ring += p[::-1][1:]
                elif p[-1] == ring[0]:
                    ring = p[:-1] + ring
                elif p[0] == ring[0]:
                    ring = p[::-1][:-1] + ring
                else:
                    continue
                parts.pop(i)
                changed = True
                break
        done.append(ring)
    return done


main(sys.argv[1], sys.argv[2])
