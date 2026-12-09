#!/usr/bin/env python3
"""Add a colouring page to the site.

    python3 tools/add_sheet.py <picture> <id> "<Spanish name>" "<English name>"
    python3 tools/add_sheet.py --pdfs        (rebuild every PDF, e.g. after changing the layout)

<picture> is a black-and-white line drawing (square works best; PNG or JPG). The script writes:

  colorear/lineas/<id>.png                the lines as a transparent overlay for colouring on screen
  img/colorear-<id>.webp                  the thumbnail
  colorear/garabatia-colorear-<id>.pdf    the A4 page to print
  colorear/laminas.json                   the new entry (colouring page picker)

<id> uses lowercase letters, digits and hyphens, e.g. "mago".
"""
import io
import json
import re
import sys
from pathlib import Path

import img2pdf
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SIZE = 800
FONTS = ROOT / 'tools' / 'fonts'


def write_pdf(src, sid, title):
    """A4 at 150 dpi: logo and title on top, the drawing in the middle, the address at the bottom."""
    page = Image.new('RGB', (1240, 1754), 'white')
    logo = Image.open(ROOT / 'img' / 'logo-660.webp').convert('RGBA')
    lw = 460
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    page.paste(logo, ((1240 - lw) // 2, 70), logo)
    d = ImageDraw.Draw(page)
    title_font = ImageFont.truetype(str(FONTS / 'YoungSerif-Regular.ttf'), 56)
    small = ImageFont.truetype(str(FONTS / 'ComicRelief-Regular.ttf'), 30)
    d.text((620, 70 + logo.height + 40), title, font=title_font, fill=(91, 46, 116), anchor='mt')
    big = Image.open(src).convert('L')
    side = max(big.size)
    sq = Image.new('L', (side, side), 255)
    sq.paste(big, ((side - big.width) // 2, (side - big.height) // 2))
    page.paste(sq.resize((1080, 1080), Image.LANCZOS).convert('RGB'), (80, 450))
    d.text((620, 1640), 'garabatia.com', font=small, fill=(106, 86, 119), anchor='mt')
    buf = io.BytesIO()
    page.save(buf, 'JPEG', quality=92, dpi=(150, 150))
    (ROOT / 'colorear' / f'garabatia-colorear-{sid}.pdf').write_bytes(img2pdf.convert(buf.getvalue()))


def main():
    if sys.argv[1:] == ['--pdfs']:
        for s in json.loads((ROOT / 'colorear' / 'laminas.json').read_text(encoding='utf-8')):
            write_pdf(ROOT / 'colorear' / 'originales' / f"{s['id']}.png", s['id'], s['es'])
            print('pdf', s['id'])
        return
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    src, sid, es, en = sys.argv[1:]
    if not re.fullmatch(r'[a-z0-9-]+', sid):
        sys.exit('the id may only use lowercase letters, digits and hyphens')
    sheets_file = ROOT / 'colorear' / 'laminas.json'
    sheets = json.loads(sheets_file.read_text(encoding='utf-8'))
    if any(s['id'] == sid for s in sheets):
        sys.exit(f'there is already a page called "{sid}"')

    # square, white background, grey levels only
    im = Image.open(src)
    if im.mode in ('RGBA', 'LA'):
        bg = Image.new('RGBA', im.size, 'white')
        bg.alpha_composite(im.convert('RGBA'))
        im = bg
    g = im.convert('L')
    side = max(g.size)
    sq = Image.new('L', (side, side), 255)
    sq.paste(g, ((side - g.width) // 2, (side - g.height) // 2))
    g = sq.resize((SIZE, SIZE), Image.LANCZOS)

    # transparent overlay: darkness becomes opacity
    alpha = ImageOps.invert(g).point(lambda v: 0 if v < 40 else min(255, int((v - 40) * 1.6)))
    Image.merge('LA', (Image.new('L', g.size, 30), alpha)).save(ROOT / 'colorear' / 'lineas' / f'{sid}.png', optimize=True)

    g.convert('RGB').resize((600, 600), Image.LANCZOS).save(ROOT / 'img' / f'colorear-{sid}.webp', 'WEBP', quality=80, method=6)

    Image.open(src).convert('L').save(ROOT / 'colorear' / 'originales' / f'{sid}.png', optimize=True)
    write_pdf(src, sid, es)

    sheets.append({'id': sid, 'es': es, 'en': en})
    sheets_file.write_text(json.dumps(sheets, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    print(f'added "{sid}": {es} / {en}')


if __name__ == '__main__':
    main()
