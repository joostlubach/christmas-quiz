# The app's backdrop in the style of the teaser collage: a seamless cork tile,
# a repeating string of lights and a sprig of holly. Run from the repo root.
import importlib
import math
import os

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

collage = importlib.import_module('make-collage')


def main():
    os.makedirs(OUT, exist_ok=True)
    cork_tile().save(OUT + 'cork.jpg', quality=82)
    lights_tile().save(OUT + 'lights.png', optimize=True)
    lights_tile(on=False).save(OUT + 'lights-off.png', optimize=True)
    collage.holly(120).save(OUT + 'holly.png', optimize=True)


def cork_tile():
    noise = tiled(Image.effect_noise((CORK // 2, CORK // 2), 60)).resize((CORK * 3, CORK * 3), Image.BICUBIC)
    speckle = tiled(Image.effect_noise((CORK, CORK), 90)).filter(ImageFilter.GaussianBlur(1))
    grain = ImageChops.blend(noise, speckle, 0.5).crop((CORK, CORK, CORK * 2, CORK * 2))
    # Lighter than the collage's board, so dark text stays readable on it.
    return ImageOps.colorize(grain, (166, 120, 76), (236, 198, 150))


# Three by three, so blurring wraps around the edges of the middle one.
def tiled(im):
    out = Image.new(im.mode, (im.width * 3, im.height * 3))
    for x in range(3):
        for y in range(3):
            out.paste(im, (x * im.width, y * im.height))
    return out


def lights_tile(on=True):
    width = SPAN * SPANS
    size = (width * 3, LIGHTS_HEIGHT)
    glow, layer = Image.new('RGBA', size), Image.new('RGBA', size)
    g, d = ImageDraw.Draw(glow), ImageDraw.Draw(layer)
    height = lambda x: 10 + 60 * math.sin(math.pi * (x % SPAN) / SPAN)
    d.line([(x, height(x)) for x in range(0, width * 3, 5)], fill=(30, 60, 32, 255), width=5)
    for n in range(BULBS * 3):
        x = (n + 0.5) * width / BULBS
        y, color = height(x), collage.LIGHT_COLORS[n % len(collage.LIGHT_COLORS)]
        if on:
            g.ellipse((x - 30, y - 12, x + 30, y + 48), fill=color + (150,))
        else:
            color = tuple(c * 2 // 5 for c in color)
        d.rectangle((x - 6, y - 2, x + 6, y + 9), fill=(70, 70, 60, 255))
        d.ellipse((x - 11, y + 6, x + 11, y + 36), fill=color + (255,))
        d.ellipse((x - 5, y + 11, x + 1, y + 19), fill=(255, 255, 255, 200 if on else 70))
    glow = glow.filter(ImageFilter.GaussianBlur(16))
    glow.alpha_composite(layer)
    return glow.crop((width, 0, width * 2, LIGHTS_HEIGHT))


OUT = 'web/public/theme/'
CORK = 960
SPAN, SPANS, BULBS, LIGHTS_HEIGHT = 470, 4, 28, 150

if __name__ == '__main__':
    main()
