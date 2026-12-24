# Teaser collage: fragments of some story photos, pinned to a Christmassy cork board.
import math
import os
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps


def main():
    random.seed(SEED)
    board = cork()
    draw_lights(board)
    for kind, x, y, size, angle in DECORATIONS_BELOW:
        decorate(board, kind, x, y, size, angle)
    for (name, cx, cy, crop), (shape, x, y, size, angle, fastening) in zip(PHOTOS, LAYOUT):
        card = SHAPES[shape](name, cx, cy, crop, size)
        card = card.rotate(angle, resample=Image.BICUBIC, expand=True)
        left, top = x - card.width // 2, y - card.height // 2
        drop_shadow(board, card, left, top)
        board.alpha_composite(card, (left, top))
        if fastening == 'tape':
            tape(board, x, top + 18)
        elif fastening == 'hook':
            hook(board, x, top + 6)
        else:
            pin(board, x, top + (size // 4 if shape == 'heart' else 30), random.choice(PIN_COLORS))
    title_card(board)
    for kind, x, y, size, angle in DECORATIONS_ABOVE:
        decorate(board, kind, x, y, size, angle)
    board.convert('RGB').save(IMAGES + 'collage.jpg', quality=88)


# Photo shapes. Each returns an RGBA card.

def polaroid(name, cx, cy, crop, side):
    border, bottom = side // 16, side // 5
    card = Image.new('RGBA', (side + 2 * border, side + border + bottom), PAPER)
    card.paste(fragment(name, cx, cy, crop, 1).resize((side, side), Image.LANCZOS), (border, border))
    return card


def snapshot(name, cx, cy, crop, width):
    height, border = width * 3 // 4, width // 24
    card = Image.new('RGBA', (width + 2 * border, height + 2 * border), PAPER)
    card.paste(fragment(name, cx, cy, crop, 4 / 3).resize((width, height), Image.LANCZOS), (border, border))
    return card


def bauble(name, cx, cy, crop, diameter):
    rim = diameter // 18
    full = diameter + 2 * rim
    card = Image.new('RGBA', (full, full + full // 6), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    top = full // 6
    d.ellipse((0, top, full - 1, top + full - 1), fill=GOLD)
    photo = fragment(name, cx, cy, crop, 1).resize((diameter, diameter), Image.LANCZOS)
    card.paste(photo, (rim, top + rim), circle_mask(diameter))
    cap_w = full // 4
    d.rounded_rectangle((full // 2 - cap_w // 2, top - full // 10, full // 2 + cap_w // 2, top + rim * 2), 6, fill=GOLD_DARK)
    for gx in range(full // 2 - cap_w // 2 + 8, full // 2 + cap_w // 2 - 4, 12):
        d.line((gx, top - full // 10 + 4, gx, top + rim * 2 - 4), fill=GOLD, width=3)
    d.ellipse((full // 2 - 12, top - full // 10 - 20, full // 2 + 12, top - full // 10 + 4), outline=GOLD_DARK, width=5)
    shine = Image.new('RGBA', card.size, (0, 0, 0, 0))
    ImageDraw.Draw(shine).ellipse((full * 0.2, top + full * 0.12, full * 0.38, top + full * 0.3), fill=(255, 255, 255, 120))
    card.alpha_composite(shine.filter(ImageFilter.GaussianBlur(full // 30)))
    return card


def heart(name, cx, cy, crop, side):
    border = side // 18
    full = side + 2 * border
    card = Image.new('RGBA', (full, full), (0, 0, 0, 0))
    card.paste(Image.new('RGBA', (full, full), RED + (255,)), (0, 0), heart_mask(full))
    photo = fragment(name, cx, cy, crop, 1).resize((side, side), Image.LANCZOS)
    card.paste(photo, (border, border + border // 2), heart_mask(side))
    return card


def fragment(name, cx, cy, size, aspect):
    im = ImageOps.exif_transpose(Image.open(IMAGES + name)).convert('RGB')
    h = size * min(im.size)
    w = h * aspect
    x, y = cx * im.width - w / 2, cy * im.height - h / 2
    return im.crop((round(x), round(y), round(x + w), round(y + h)))


def circle_mask(side):
    mask = Image.new('L', (side * 4, side * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, side * 4 - 1, side * 4 - 1), fill=255)
    return mask.resize((side, side), Image.LANCZOS)


def heart_mask(side):
    big = side * 4
    points = []
    for i in range(360):
        t = math.radians(i)
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        points.append((big / 2 + x * big / 34, big * 0.44 - y * big / 34))
    mask = Image.new('L', (big, big), 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask.resize((side, side), Image.LANCZOS)


def title_card(board):
    title, subtitle = font(TITLE_FONT, 104), font(SUBTITLE_FONT, 58)
    w, h = 1000, 250
    card = Image.new('RGBA', (w, h), PAPER)
    d = ImageDraw.Draw(card)
    d.rectangle((10, 10, w - 11, h - 11), outline=RED + (255,), width=3)
    d.text((w / 2, 96), TITLE, font=title, fill=RED + (255,), anchor='mm')
    d.text((w / 2, 186), SUBTITLE, font=subtitle, fill=LEAF_DARK + (255,), anchor='mm')
    card = card.rotate(-2, resample=Image.BICUBIC, expand=True)
    x, y = WIDTH // 2 - card.width // 2, TITLE_Y - card.height // 2
    drop_shadow(board, card, x, y)
    board.alpha_composite(card, (x, y))
    tape(board, x + 40, y + 30)
    tape(board, x + card.width - 40, y + card.height - 30)


def font(candidates, size):
    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default(size)


# Board and fastenings.

def cork():
    noise = Image.effect_noise((WIDTH // 2, HEIGHT // 2), 60).resize((WIDTH, HEIGHT), Image.BICUBIC)
    speckle = Image.effect_noise((WIDTH, HEIGHT), 90).filter(ImageFilter.GaussianBlur(1))
    grain = ImageChops.blend(noise, speckle, 0.5)
    board = ImageOps.colorize(grain, (120, 78, 42), (214, 165, 110)).convert('RGBA')
    d = ImageDraw.Draw(board)
    d.rectangle((0, 0, WIDTH - 1, HEIGHT - 1), outline=(92, 58, 30, 255), width=28)
    d.rectangle((24, 24, WIDTH - 25, HEIGHT - 25), outline=(60, 36, 18, 255), width=4)
    return board


def draw_lights(board):
    layer = Image.new('RGBA', board.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    sag, y0, span = 60, 60, 470
    points = [(x, y0 + sag * math.sin(math.pi * ((x - 40) % span) / span)) for x in range(40, WIDTH - 39, 6)]
    d.line(points, fill=(30, 60, 32, 255), width=5)
    glow = Image.new('RGBA', board.size, (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    for n, (x, y) in enumerate(points[::11]):
        color = LIGHT_COLORS[n % len(LIGHT_COLORS)]
        g.ellipse((x - 30, y - 12, x + 30, y + 48), fill=color + (150,))
        d.rectangle((x - 6, y - 2, x + 6, y + 9), fill=(70, 70, 60, 255))
        d.ellipse((x - 11, y + 6, x + 11, y + 36), fill=color + (255,))
        d.ellipse((x - 5, y + 11, x + 1, y + 19), fill=(255, 255, 255, 200))
    board.alpha_composite(glow.filter(ImageFilter.GaussianBlur(16)))
    board.alpha_composite(layer)


def drop_shadow(board, card, x, y, offset=(10, 14), blur=9):
    shadow = Image.new('RGBA', board.size, (0, 0, 0, 0))
    mask = card.getchannel('A').point(lambda a: a * 0.55)
    shadow.paste((20, 10, 0, 255), (x + offset[0], y + offset[1]), mask)
    board.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(blur)))


def pin(board, x, y, color):
    layer = Image.new('RGBA', board.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse((x - 13, y - 5, x + 21, y + 29), fill=(0, 0, 0, 90))
    layer = layer.filter(ImageFilter.GaussianBlur(4))
    d = ImageDraw.Draw(layer)
    dark = tuple(int(c * 0.6) for c in color)
    d.ellipse((x - 17, y - 17, x + 17, y + 17), fill=dark + (255,))
    d.ellipse((x - 15, y - 16, x + 13, y + 12), fill=color + (255,))
    d.ellipse((x - 9, y - 11, x - 1, y - 3), fill=(255, 255, 255, 190))
    board.alpha_composite(layer)


def hook(board, x, y):
    d = ImageDraw.Draw(board)
    d.line((x, y, x, y - 70), fill=RED + (255,), width=4)
    pin(board, x, y - 70, GOLD[:3])


def tape(board, x, y):
    w, h = 150, 44
    strip = Image.new('RGBA', (w, h), RED + (170,))
    d = ImageDraw.Draw(strip)
    for sx in range(-h, w, 22):
        d.line((sx, h, sx + h, 0), fill=(255, 255, 255, 70), width=8)
    strip = strip.rotate(random.uniform(-12, 12), resample=Image.BICUBIC, expand=True)
    board.alpha_composite(strip, (x - strip.width // 2, y - strip.height // 2))


# Decorations, drawn on their own canvas, then rotated and dropped with a shadow.

def decorate(board, kind, x, y, size, angle):
    item = DECORATION_KINDS[kind](size).rotate(angle, resample=Image.BICUBIC, expand=True)
    left, top = x - item.width // 2, y - item.height // 2
    if kind != 'snowflake':
        drop_shadow(board, item, left, top, (6, 9), 6)
    board.alpha_composite(item, (left, top))


def holly(size):
    c = Image.new('RGBA', (size * 2, size * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    o = size
    for base_angle, shade in ((-150, LEAF_DARK), (-30, LEAF), (-95, LEAF_LIGHT)):
        a = math.radians(base_angle)
        leaf(d, o, o, a, size * 0.95, size * 0.32, shade)
    r = size // 9
    for bx, by in ((-0.12, 0.02), (0.1, 0.05), (0, -0.1)):
        cx, cy = o + bx * size, o + by * size
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(150, 10, 20, 255))
        d.ellipse((cx - r + 2, cy - r + 1, cx + r - 3, cy + r - 4), fill=(215, 25, 40, 255))
        d.ellipse((cx - r * 0.5, cy - r * 0.6, cx - r * 0.1, cy - r * 0.2), fill=(255, 255, 255, 200))
    return c


def leaf(d, x, y, angle, length, width, color):
    ca, sa = math.cos(angle), math.sin(angle)
    point = lambda u, v: (x + u * ca - v * sa, y + u * sa + v * ca)
    outline = []
    for side in (1, -1):
        ts = [i / 40 for i in range(41)]
        for t in (ts if side == 1 else reversed(ts)):
            w = width * math.sin(math.pi * t) ** 0.7 * (1 - 0.3 * abs(math.sin(4 * math.pi * t)))
            outline.append(point(t * length, side * w))
    d.polygon(outline, fill=color + (255,))
    d.line([point(0, 0), point(length * 0.95, 0)], fill=tuple(min(255, c + 50) for c in color) + (255,), width=3)


def candy_cane(size):
    c = Image.new('RGBA', (size, size * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    r, w = size * 0.28, max(10, size // 6)
    cx, cy = size * 0.5, size * 0.42
    path = [(cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a))) for a in range(0, 181, 6)][::-1]
    path += [(cx + r, cy + t) for t in range(6, int(size * 1.45), 6)]
    d.line(path, fill=(250, 250, 250, 255), width=w, joint='curve')
    for i in range(0, len(path) - 1, 4):
        d.line(path[i:i + 2], fill=RED + (255,), width=w)
    for p in (path[0], path[-1]):
        d.ellipse((p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2), fill=(250, 250, 250, 255))
    return c


def star(size):
    c = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    o = size / 2
    points = [(o + (o if i % 2 == 0 else o * 0.42) * math.sin(math.pi * i / 5),
               o - (o if i % 2 == 0 else o * 0.42) * math.cos(math.pi * i / 5)) for i in range(10)]
    d = ImageDraw.Draw(c)
    d.polygon(points, fill=GOLD, outline=GOLD_DARK, width=3)
    d.polygon([((x - o) * 0.55 + o, (y - o) * 0.55 + o - size * 0.04) for x, y in points], fill=(250, 220, 120, 255))
    return c


def snowflake(size):
    c = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    o, r, white = size / 2, size / 2 - 2, (255, 255, 255, 220)
    for k in range(6):
        a = math.pi * k / 3
        tip = (o + r * math.cos(a), o + r * math.sin(a))
        d.line((o, o) + tip, fill=white, width=4)
        for f in (0.45, 0.7):
            bx, by = o + r * f * math.cos(a), o + r * f * math.sin(a)
            for s in (-1, 1):
                b = a + s * math.pi / 4
                d.line((bx, by, bx + r * 0.25 * math.cos(b), by + r * 0.25 * math.sin(b)), fill=white, width=3)
    return c


def bow(size):
    c = Image.new('RGBA', (size * 2, size * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    o = size
    dark = (140, 15, 25, 255)
    d.polygon([(o, o), (o - size * 0.35, o + size * 0.9), (o - size * 0.15, o + size * 0.85)], fill=dark)
    d.polygon([(o, o), (o + size * 0.35, o + size * 0.9), (o + size * 0.15, o + size * 0.85)], fill=dark)
    for s in (-1, 1):
        d.ellipse((o + s * size * 0.05 - (size * 0.75 if s < 0 else 0), o - size * 0.35,
                   o + s * size * 0.05 + (size * 0.75 if s > 0 else 0), o + size * 0.3), fill=RED + (255,))
        d.ellipse((o + s * size * 0.2 - (size * 0.35 if s < 0 else 0), o - size * 0.15,
                   o + s * size * 0.2 + (size * 0.35 if s > 0 else 0), o + size * 0.1), fill=dark)
    d.ellipse((o - size * 0.16, o - size * 0.16, o + size * 0.16, o + size * 0.16), fill=RED + (255,), outline=dark, width=3)
    return c


SHAPES = {'polaroid': polaroid, 'snapshot': snapshot, 'bauble': bauble, 'heart': heart}
DECORATION_KINDS = {'holly': holly, 'candy_cane': candy_cane, 'star': star, 'snowflake': snowflake, 'bow': bow}

IMAGES = 'web/public/images/'
WIDTH, HEIGHT = 1920, 1440
SEED = 7
PAPER = (250, 247, 240, 255)
RED = (200, 30, 45)
GOLD = (222, 178, 60, 255)
GOLD_DARK = (150, 110, 30, 255)
LEAF, LEAF_DARK, LEAF_LIGHT = (30, 110, 50), (20, 80, 38), (45, 135, 62)
TITLE, SUBTITLE, TITLE_Y = 'Joey & Mary', 'A Queer Christmas Miracle', 760
# The app's Playfair Display when installed, else Georgia.
TITLE_FONT = [os.path.expanduser('~/Library/Fonts/nuFlD-vYSZviVYUb_rj3ij__anPXBYf9lW4e5j5hNKc.ttf'), '/System/Library/Fonts/Supplemental/Georgia Bold.ttf']
SUBTITLE_FONT = [os.path.expanduser('~/Library/Fonts/nuFkD-vYSZviVYUb_rj3ij__anPXDTnogkk7yRZrPA.ttf'), '/System/Library/Fonts/Supplemental/Georgia Italic.ttf']
PIN_COLORS = [(200, 30, 45), (30, 130, 60), (220, 175, 40)]
LIGHT_COLORS = [(255, 70, 60), (255, 200, 60), (80, 200, 110), (90, 160, 255)]

# Photo, centre x and y (fractions of the photo), crop height (fraction of its short side).
PHOTOS = [
    ('joey-mary.jpeg', 0.52, 0.55, 0.30),
    ('hammock.jpg', 0.58, 0.50, 0.30),
    ('internet-cafe.jpg', 0.63, 0.50, 0.38),
    ('prik.jpeg', 0.55, 0.66, 0.30),
    ('penny-wise.jpeg', 0.50, 0.86, 0.26),
    ('joey-baby.jpg', 0.55, 0.78, 0.30),
    ('fairy.jpeg', 0.51, 0.635, 0.24),
    ('church.jpg', 0.80, 0.62, 0.28),
]

# Shape, centre on the board, size, rotation, fastening (pin, tape or hook); same order as PHOTOS.
LAYOUT = [
    ('polaroid', 330, 430, 330, 6, 'pin'),
    ('snapshot', 820, 390, 440, -4, 'tape'),
    ('bauble', 1290, 430, 330, 0, 'hook'),
    ('polaroid', 1630, 500, 290, -7, 'pin'),
    ('heart', 420, 1110, 400, -5, 'pin'),
    ('snapshot', 920, 1090, 420, 3, 'tape'),
    ('polaroid', 1340, 1110, 290, 8, 'tape'),
    ('bauble', 1680, 1160, 280, 0, 'hook'),
]

# Kind, centre, size, rotation.
DECORATIONS_BELOW = [
    ('snowflake', 150, 790, 46, 10),
    ('snowflake', 1790, 790, 60, 20),
    ('snowflake', 690, 1370, 44, 5),
    ('star', 1080, 220, 70, 12),
    ('star', 1160, 1360, 54, -10),
    ('candy_cane', 1560, 800, 100, -25),
    ('candy_cane', 120, 1250, 100, 20),
]
DECORATIONS_ABOVE = [
    ('holly', 120, 160, 120, 10),
    ('holly', 1810, 1340, 120, 190),
    ('holly', 650, 1340, 85, -40),
    ('holly', 470, 690, 95, 200),
    ('holly', 1440, 850, 80, 20),
    ('bow', 1630, 250, 60, 8),
    ('star', 590, 640, 46, 20),
]

if __name__ == '__main__':
    main()
