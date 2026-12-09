#!/usr/bin/env python3
"""Rebuild every derived image of the site from its source.

    python3 tools/make_images.py            # everything
    python3 tools/make_images.py logo       # only one group: covers, logo, icons, chispa, og, sizes, cursor

Needs Pillow and NumPy (pip install pillow numpy). The results are committed; the deploy does not run this.

Sources
  design/portada.jpg   day cover (book scene 03), at least 1920 px wide
  design/noche.jpg     night cover (book scene 33), at least 1920 px wide
  design/logo.png      full-colour logo with transparent background
  design/chispa.png    Chispa with transparent background
  design/icono.png     square app icon, 512 px or more
  img/<name>.webp      hand-placed pictures (videos, game screenshots, book covers, signature, Lucas scene):
                       their smaller versions for srcset are made here

Outputs (all in img/ unless said otherwise)
  covers   portada{,-1280,-960}.webp  noche-{1920,1280,960}.webp  lapiz-{dia,noche}-{1280,960}.webp
  logo     logo.webp (900) logo-660 logo-440 logo-300
  icons    icons/icon-192.png icons/icon-512.png icons/icon-maskable-512.png
           apple-touch-icon.png favicon.png favicon.ico (repository root)
  chispa   chispa.webp (200)
  og       og.jpg og-colorear.jpg (1200 x 630, for link previews)
  sizes    video-*-480 juego-640 juego-en-640 lucas-800 libro-{es,en}-440 firma-{es,en}-560
  cursor   lapiz.png (32 x 32 pencil cursor)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / 'img'
DESIGN = ROOT / 'design'
RAINBOW = [(228, 87, 75), (243, 154, 61), (245, 200, 66), (125, 190, 92), (77, 143, 214), (142, 92, 194)]
PLUM = (91, 46, 116)


def resized(im, width):
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def webp(im, path, quality=80, alpha=None):
    kwargs = {'quality': quality, 'method': 6}
    if alpha is not None:
        kwargs['alpha_quality'] = alpha
    im.save(path, 'WEBP', **kwargs)
    print(f'  {path.relative_to(ROOT)}  {im.width}x{im.height}  {path.stat().st_size // 1024} KB')


def pencil(im):
    """Pencil-sketch version of a picture: grey dodge blend on warm paper."""
    g = ImageOps.grayscale(im)
    blur = ImageOps.invert(g).filter(ImageFilter.GaussianBlur(radius=im.width / 180))
    a = np.asarray(g).astype('float32')
    b = np.asarray(blur).astype('float32')
    d = np.clip(a * 255.0 / np.maximum(1, 255.0 - b), 0, 255)
    d = np.clip((d - 40) * 1.15, 0, 255)
    sketch = ImageEnhance.Contrast(Image.fromarray(d.astype('uint8'))).enhance(1.25)
    paper = Image.new('RGB', sketch.size, (248, 244, 236))
    return ImageChops.multiply(paper, Image.merge('RGB', (sketch, sketch, sketch)))


def covers():
    print('covers')
    day = Image.open(DESIGN / 'portada.jpg').convert('RGB')
    night = Image.open(DESIGN / 'noche.jpg').convert('RGB')
    webp(resized(day, 1920), IMG / 'portada.webp', 78)
    for w in (1280, 960):
        webp(resized(day, w), IMG / f'portada-{w}.webp', 78)
        webp(pencil(resized(day, w)), IMG / f'lapiz-dia-{w}.webp', 58)
        webp(pencil(resized(night, w)), IMG / f'lapiz-noche-{w}.webp', 58)
    for w in (1920, 1280, 960):
        webp(resized(night, w), IMG / f'noche-{w}.webp', 76 if w == 1920 else 78)


def logo():
    print('logo')
    src = Image.open(DESIGN / 'logo.png').convert('RGBA')
    src = src.crop(src.getbbox())
    webp(resized(src, 900), IMG / 'logo.webp', 80, 90)
    for w in (660, 440, 300):
        webp(resized(src, w), IMG / f'logo-{w}.webp', 82, 90)


def icons():
    print('icons')
    ic = Image.open(DESIGN / 'icono.png').convert('RGBA')
    (ROOT / 'icons').mkdir(exist_ok=True)
    for s in (192, 512):
        ic.resize((s, s), Image.LANCZOS).save(ROOT / 'icons' / f'icon-{s}.png', optimize=True)
    mask = Image.new('RGBA', (512, 512), PLUM + (255,))
    mask.alpha_composite(ic.resize((400, 400), Image.LANCZOS), (56, 56))
    mask.save(ROOT / 'icons' / 'icon-maskable-512.png', optimize=True)
    ic.resize((180, 180), Image.LANCZOS).save(ROOT / 'apple-touch-icon.png', optimize=True)
    ic.resize((64, 64), Image.LANCZOS).save(ROOT / 'favicon.png', optimize=True)
    ic.save(ROOT / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
    print('  icons/, apple-touch-icon.png, favicon.png, favicon.ico')


def chispa():
    print('chispa')
    c = Image.open(DESIGN / 'chispa.png').convert('RGBA')
    c = c.crop(c.getbbox())
    c.thumbnail((200, 200))
    webp(c, IMG / 'chispa.webp', 85, 90)


def stripe(draw, width, height, thickness):
    for i, colour in enumerate(RAINBOW):
        draw.rectangle([i * width // 6, height - thickness, (i + 1) * width // 6, height], fill=colour)


def og():
    print('og')
    W, H = 1200, 630
    src = Image.open(DESIGN / 'logo.png').convert('RGBA')
    src = src.crop(src.getbbox())
    cover = Image.open(DESIGN / 'portada.jpg').convert('RGB')
    s = max(W / cover.width, H / cover.height)
    cover = cover.resize((round(cover.width * s), round(cover.height * s)), Image.LANCZOS)
    left, top = (cover.width - W) // 2, (cover.height - H) // 2
    card = cover.crop((left, top, left + W, top + H)).convert('RGBA')
    shade = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(shade)
    for y in range(H):
        d.line([(0, y), (W, y)], fill=(53, 34, 63, int(120 * max(0, (y - 260) / (H - 260)))))
    card.alpha_composite(shade)
    lg = resized(src, 760)
    card.alpha_composite(lg, ((W - lg.width) // 2, H - lg.height - 40))
    stripe(ImageDraw.Draw(card), W, H, 14)
    card.convert('RGB').save(IMG / 'og.jpg', quality=86)

    sheet = Image.new('RGBA', (W, H), (246, 241, 250, 255))
    d = ImageDraw.Draw(sheet)
    d.rectangle([0, 0, W, 230], fill=PLUM)
    lg = resized(src, 560)
    sheet.alpha_composite(lg, ((W - lg.width) // 2, (230 - lg.height) // 2))
    for i, name in enumerate(['garabato', 'dragon', 'torre', 'amigos']):
        t = Image.open(IMG / f'colorear-{name}.webp').convert('RGB').resize((250, 250), Image.LANCZOS)
        x, y = 60 + i * 275, 250
        d.rounded_rectangle([x - 8, y - 8, x + 258, y + 258], radius=18, fill='white')
        sheet.paste(t, (x, y))
    stripe(d, W, H, 18)
    sheet.convert('RGB').save(IMG / 'og-colorear.jpg', quality=85)
    print('  img/og.jpg, img/og-colorear.jpg')


def sizes():
    print('sizes')
    plan = {'video-pelicula': 480, 'video-precuela': 480, 'video-dormir': 480, 'juego': 640, 'juego-en': 640,
            'lucas': 800, 'libro-es': 440, 'libro-en': 440, 'firma-es': 560, 'firma-en': 560}
    for name, w in plan.items():
        im = Image.open(IMG / f'{name}.webp')
        webp(resized(im, w), IMG / f'{name}-{w}.webp', 80)


def cursor():
    print('cursor')
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ink = (53, 34, 63, 255)
    d.polygon([(6, 22), (22, 6), (27, 11), (11, 27)], fill=(245, 200, 66, 255), outline=ink)
    d.polygon([(22, 6), (25, 3), (30, 8), (27, 11)], fill=(228, 140, 150, 255), outline=ink)
    d.polygon([(6, 22), (11, 27), (2, 30)], fill=(246, 220, 180, 255), outline=ink)
    d.polygon([(4, 26), (6, 28), (2, 30)], fill=PLUM + (255,))
    im.save(IMG / 'lapiz.png', optimize=True)
    print('  img/lapiz.png (hot spot 2,30)')


GROUPS = {'covers': covers, 'logo': logo, 'icons': icons, 'chispa': chispa, 'og': og, 'sizes': sizes, 'cursor': cursor}

if __name__ == '__main__':
    wanted = sys.argv[1:] or list(GROUPS)
    for name in wanted:
        if name not in GROUPS:
            sys.exit(f'unknown group "{name}"; use one of: {", ".join(GROUPS)}')
        GROUPS[name]()
