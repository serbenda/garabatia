#!/usr/bin/env python3
"""Add a colouring page to the site.

    python3 tools/add_sheet.py <picture> <id> "<Spanish name>" "<English name>"

<picture> is a black-and-white line drawing (square works best; PNG or JPG). The script writes:

  colorear/lineas/<id>.png                the lines as a transparent overlay for colouring on screen
  img/colorear-<id>.webp                  the thumbnail
  colorear/garabatia-colorear-<id>.pdf    the A4 page to print
  colorear/laminas.json                   the new entry (colouring page picker)
  index.html                              a new card in "Láminas para colorear"
  i18n/en.json                            the English name

<id> uses lowercase letters, digits and hyphens, e.g. "mago".
"""
import io
import json
import re
import sys
from pathlib import Path

import img2pdf
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SIZE = 800


def main():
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

    # A4 at 150 dpi with the drawing centred
    page = Image.new('RGB', (1240, 1754), 'white')
    big = Image.open(src).convert('L')
    side = max(big.size)
    sq = Image.new('L', (side, side), 255)
    sq.paste(big, ((side - big.width) // 2, (side - big.height) // 2))
    page.paste(sq.resize((1120, 1120), Image.LANCZOS).convert('RGB'), (60, 317))
    buf = io.BytesIO()
    page.save(buf, 'JPEG', quality=92, dpi=(150, 150))
    (ROOT / 'colorear' / f'garabatia-colorear-{sid}.pdf').write_bytes(img2pdf.convert(buf.getvalue()))

    sheets.append({'id': sid, 'es': es, 'en': en})
    sheets_file.write_text(json.dumps(sheets, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    key = f'colour.{sid}'
    tr_file = ROOT / 'i18n' / 'en.json'
    tr = json.loads(tr_file.read_text(encoding='utf-8'))
    tr[key] = en
    tr_file.write_text(json.dumps(tr, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    card = (f'          <article class="sheet"><a href="colorear.html?l={sid}" class="sheet-img" tabindex="-1">'
            f'<img src="img/colorear-{sid}.webp" alt="" width="300" height="300" loading="lazy"></a>'
            f'<h3 data-i18n="{key}">{es}</h3><div>'
            f'<a class="btn btn-plum btn-small" href="colorear.html?l={sid}" data-i18n="colour.here">Colorear aquí</a>'
            f'<a class="btn btn-line btn-small" href="colorear/garabatia-colorear-{sid}.pdf" download data-i18n="print">Imprimir</a>'
            f'</div></article>\n')
    index = ROOT / 'index.html'
    html = index.read_text(encoding='utf-8')
    marker = '        </div>\n      </div>\n    </section>\n\n    <section id="lucas"'
    if marker not in html:
        sys.exit('could not find the end of the colouring section in index.html; add the card by hand')
    index.write_text(html.replace(marker, card + marker, 1), encoding='utf-8')
    print(f'added "{sid}": {es} / {en}')


if __name__ == '__main__':
    main()
