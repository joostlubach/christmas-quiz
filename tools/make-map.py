# Usage: python3 tools/make-map.py osm.json web/public/images/amsterdam-map.jpg
# Renders OpenStreetMap data (an Overpass `out geom` export of the bbox below)
# into a Booking.com-style map, and prints each hotel's position on it.
import json, math, sys
from PIL import Image, ImageDraw, ImageFont

WEST, EAST, SOUTH, NORTH = 4.8606, 4.9194, 52.3385, 52.3775
WIDTH = 1400
SCALE = 2

HOTELS = {
    'Pulitzer': (52.3728089, 4.8834291),
    'The Dylan': (52.3692835, 4.8840074),
    'Waldorf Astoria': (52.3647238, 4.8969202),
    'Hans Brinker': (52.3636183, 4.8881693),
    'Hotel Okura': (52.3486193, 4.8931991),
    'citizenM South': (52.3419129, 4.8759584),
}

LABELS = [
    ('Centrum', 52.3745, 4.8935, 30),
    ('Jordaan', 52.3755, 4.8790, 26),
    ('De Pijp', 52.3545, 4.8945, 30),
    ('Oud-Zuid', 52.3530, 4.8790, 30),
    ('Vondelpark', 52.3575, 4.8735, 22),
    ('Zuidas', 52.3410, 4.8890, 30),
    ('Amstel', 52.3555, 4.9050, 24),
]

LAND, WATER, PARK, BUILDING = '#f3f1ed', '#a3cdf2', '#cfe6c0', '#e6e2dc'
ROADS = {
    'motorway': (22, '#f8c66c', '#e0a548'), 'trunk': (20, '#f8c66c', '#e0a548'),
    'primary': (18, '#fde9a8', '#e8cf7f'), 'secondary': (16, '#ffffff', '#d9d3c9'),
    'tertiary': (14, '#ffffff', '#d9d3c9'), 'residential': (9, '#ffffff', '#e1dcd3'),
    'unclassified': (9, '#ffffff', '#e1dcd3'), 'living_street': (8, '#ffffff', '#e1dcd3'),
    'pedestrian': (8, '#f7f5f2', '#e1dcd3'),
}


def main(osm_path, out):
    elements = json.load(open(osm_path))['elements']
    x0, y0 = mercator(NORTH, WEST)
    x1, y1 = mercator(SOUTH, EAST)
    height = round(WIDTH * (y1 - y0) / (x1 - x0))
    k = WIDTH * SCALE / (x1 - x0)
    project = lambda lat, lon: ((mercator(lat, lon)[0] - x0) * k, (mercator(lat, lon)[1] - y0) * k)

    img = Image.new('RGB', (WIDTH * SCALE, height * SCALE), LAND)
    draw = ImageDraw.Draw(img)

    def areas(match, color):
        for e in elements:
            if match(e.get('tags', {})):
                for ring, outer in rings(e):
                    if len(ring) > 2:
                        draw.polygon([project(p['lat'], p['lon']) for p in ring], fill=color if outer else LAND)

    areas(lambda t: t.get('leisure') in ('park', 'garden') or t.get('landuse') in
          ('grass', 'recreation_ground', 'cemetery', 'village_green'), PARK)
    areas(lambda t: 'building' in t, BUILDING)
    areas(lambda t: t.get('natural') == 'water' or t.get('waterway') == 'riverbank', WATER)

    rails = [e for e in elements if e.get('tags', {}).get('railway') == 'rail']
    for e in rails:
        line(draw, e, project, 6, '#c9c4bd')
    roads = [e for e in elements if 'highway' in e.get('tags', {})]
    rank = list(ROADS)[::-1]
    roads.sort(key=lambda e: rank.index(kind(e)) if kind(e) in rank else -1)
    for edge in (True, False):
        for e in roads:
            width, fill, stroke = ROADS.get(kind(e), ROADS['residential'])
            line(draw, e, project, width + 4 if edge else width, stroke if edge else fill)

    font = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 1)
    for text, lat, lon, size in LABELS:
        f = font.font_variant(size=size * SCALE)
        color = '#4f8fcf' if text == 'Amstel' else '#8c877e'
        draw.text(project(lat, lon), text, font=f, fill=color, anchor='mm', stroke_width=4 * SCALE, stroke_fill=LAND)

    img.resize((WIDTH, height), Image.LANCZOS).save(out, quality=84, optimize=True)
    print(f'aspectRatio: {WIDTH / height:.4f}')
    for name, (lat, lon) in HOTELS.items():
        x, y = project(lat, lon)
        print(f'{name}: x {x / (WIDTH * SCALE):.3f}, y {y / (height * SCALE):.3f}')


def mercator(lat, lon):
    return lon, -math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) * 180 / math.pi


def kind(e):
    return e['tags']['highway'].replace('_link', '')


def line(draw, e, project, width, color):
    if 'geometry' not in e:
        return
    points = [project(p['lat'], p['lon']) for p in e['geometry']]
    draw.line(points, fill=color, width=width * SCALE // 2, joint='curve')
    r = width * SCALE // 4
    for x, y in (points[0], points[-1]):
        draw.ellipse((x - r, y - r, x + r, y + r), fill=color)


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
