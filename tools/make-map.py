import math, sys
# Usage: python3 tools/make-map.py web/public/images/amsterdam-map.svg
W, H, CX, CY = 900, 1000, 450, 110
WATER, LAND, PARK, ROAD, ROAD_EDGE = '#a9d4f5', '#f5f3ef', '#cfe8bf', '#ffffff', '#e2ddd4'
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="Helvetica, Arial, sans-serif">',
       f'<rect width="{W}" height="{H}" fill="{LAND}"/>']

def ring(r):
    return f'M {CX-r} 60 L {CX-r} {CY} A {r} {r} 0 0 0 {CX+r} {CY} L {CX+r} 60'

def road(d, w=7, color=ROAD, edge=ROAD_EDGE):
    out.append(f'<path d="{d}" fill="none" stroke="{edge}" stroke-width="{w+3}" stroke-linecap="round"/>')
    out.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round"/>')

def water(d, w):
    out.append(f'<path d="{d}" fill="none" stroke="{WATER}" stroke-width="{w}" stroke-linecap="round"/>')

# Parks
for shape in [
    '<polygon points="215,572 240,598 42,722 18,692"/>',            # Vondelpark
    '<rect x="275" y="600" width="85" height="60" rx="6"/>',        # Museumplein
    '<rect x="512" y="668" width="62" height="36" rx="6"/>',        # Sarphatipark
    '<ellipse cx="805" cy="610" rx="62" ry="44"/>',                 # Oosterpark
    '<ellipse cx="480" cy="905" rx="58" ry="40"/>',                 # Beatrixpark
    '<ellipse cx="70" cy="150" rx="70" ry="40"/>',                  # Westerpark
]:
    out.append(shape.replace('/>', f' fill="{PARK}"/>'))

# Jordaan street grid
for i in range(6):
    road(f'M {40+i*12} {170+i*28} L {200+i*14} {150+i*36}', 3)

# Roads
road(f'M {CX-505} {CY} A 505 505 0 0 0 {CX+505} {CY}', 8)           # Stadhouderskade
road('M 450 90 L 510 290', 7)                                       # Damrak / Rokin
road('M 440 175 L 40 205', 6)                                       # Raadhuisstraat
road('M 401 293 L 210 526', 6)                                      # Leidsestraat
road('M 483 297 L 533 583 L 592 790', 7)                            # Vijzelstraat / Ferdinand Bol
road('M 200 545 L 0 625', 7)                                        # Overtoom
road('M 410 700 L 720 672', 7)                                      # Ceintuurbaan
road('M 125 690 L 125 1000', 7)                                     # Amstelveenseweg
road('M 420 815 L 420 1000', 7)                                     # Beethovenstraat
road('M 0 860 L 900 845', 7)                                        # Stadionweg / Prinses Irenestraat
road('M 690 520 L 820 820', 7)                                      # Wibautstraat

# Water
out.append(f'<rect width="{W}" height="64" fill="{WATER}"/>')       # IJ
for r, w in [(190, 9), (260, 10), (330, 10), (400, 10)]:
    water(ring(r), w)
water(ring(480), 18)                                                # Singelgracht
water('M 515 289 L 560 380 L 620 520 L 680 620 L 722 760 L 752 1000', 30)  # Amstel
water('M 250 805 L 725 795', 12)                                    # Amstelkanaal
water('M 0 760 L 250 805', 12)

# Ring road
road('M 0 985 L 900 975', 12, '#fbdc9c', '#e9b765')

# Centraal Station
out.append('<rect x="405" y="60" width="90" height="28" rx="4" fill="#ddd2c4"/>')

def label(text, x, y, size=22, color='#9a958c', italic=False):
    style = ' font-style="italic"' if italic else ''
    out.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="middle" font-weight="600"'
               f' stroke="{LAND}" stroke-width="5" paint-order="stroke"{style}>{text}</text>')

label('IJ', 200, 44, 24, '#5b9bd1', True)
label('Centraal', 450, 115, 16)
label('Jordaan', 190, 225)
label('Centrum', 470, 215)
label('Oud-Zuid', 250, 770)
label('De Pijp', 615, 640)
label('Oost', 830, 520)
label('Zuidas', 270, 945)
label('Amstel', 700, 900, 18, '#5b9bd1', True)
label('A10', 820, 970, 16, '#b8873a')

out.append('</svg>')
open(sys.argv[1], 'w').write('\n'.join(out))
