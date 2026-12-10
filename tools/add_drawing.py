#!/usr/bin/env python3
"""Add a drawing sent by a family to the "Drawings for Lucas" gallery.

    python3 tools/add_drawing.py <picture> <id> "<Spanish caption>" "<English caption>"

Example:
    python3 tools/add_drawing.py arcoiris.jpg arcoiris-1 "Un arcoíris para Lucas" "A rainbow for Lucas"

Before adding a drawing, make sure the family agreed to publish it. Never put a child's name,
age, school, face or any other personal detail in the caption, the id or the picture.

The script writes:

  galeria/<id>.webp          the drawing, at most 1200 px on its longest side (metadata removed)
  galeria/<id>-400.webp      the thumbnail, 400 px
  galeria/dibujos.json       the new entry, first in the list (newest first)

The gallery section on the home page stays hidden while the list is empty.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
LIST = ROOT / 'galeria' / 'dibujos.json'


def add(src, did, es, en, root=ROOT):
    if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', did):
        raise SystemExit('The id uses lowercase letters, digits and hyphens, e.g. "arcoiris-1".')
    folder = root / 'galeria'
    folder.mkdir(exist_ok=True)
    listing = folder / 'dibujos.json'
    items = json.loads(listing.read_text(encoding='utf-8')) if listing.exists() else []
    if any(i['id'] == did for i in items):
        raise SystemExit(f'There is already a drawing called "{did}".')
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')  # upright, no EXIF/GPS kept
    big = im.copy(); big.thumbnail((1200, 1200), Image.LANCZOS)
    big.save(folder / f'{did}.webp', quality=82, method=6)
    small = im.copy(); small.thumbnail((400, 400), Image.LANCZOS)
    small.save(folder / f'{did}-400.webp', quality=80, method=6)
    items.insert(0, {'id': did, 'es': es, 'en': en, 'w': small.width, 'h': small.height})
    listing.write_text(json.dumps(items, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return items[0]


if __name__ == '__main__':
    if len(sys.argv) != 5:
        print(__doc__)
        sys.exit(1)
    entry = add(Path(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4])
    print(f"Added galeria/{entry['id']}.webp — check it with `make serve`, then open a pull request.")
