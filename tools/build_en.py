#!/usr/bin/env python3
"""Build the English pages in en/ from the Spanish ones.

The Spanish HTML is the source. Elements carry data-i18n keys and i18n/en.json holds the English
text for each key, so a change to the layout is made once and both languages get it.

  data-i18n="k"          the element's text
  data-i18n-alt="k"      its alt text
  data-i18n-aria="k"     its aria-label
  data-i18n-content="k"  a <meta>'s content
  data-en-src / -srcset / -href / -content   attribute value to use in English (paths written
                                             from the site root, like every other link)

Relative links get a "../" so they still point to the site root from en/.

Usage: python3 tools/build_en.py [output_root]   (default: the repository root)
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ['index.html', 'legal.html', 'colorear.html', 'carne.html']


def up(v):
    """A link written from the site root, as seen from en/."""
    if re.match(r'^(https?:|mailto:|data:|#|/|\?)', v) or v == '':
        return v
    if v.startswith('./'):
        v = v[2:]
    return '../' + v


def build(html, en):
    used = set()

    def text(m):
        key = m.group(3)
        if key not in en:
            raise KeyError(f'missing English text for "{key}"')
        used.add(key)
        return m.group(1) + en[key] + m.group(5)

    # 1. element text (elements marked with data-i18n hold plain text only)
    html = re.sub(r'(<(\w+)\b[^>]*?\sdata-i18n="([^"]+)"[^>]*>)(.*?)(</\2>)', text, html, flags=re.S)

    # 2. relative URLs one level up
    def rel(m):
        attr, val = m.group(1), m.group(2)
        if attr == 'srcset':
            parts = [p.strip() for p in val.split(',')]
            return f'{attr}="' + ', '.join(up(p) for p in parts) + '"'
        return f'{attr}="{up(val)}"'

    html = re.sub(r'(?<![-\w])(src|href|srcset)="([^"]*)"', rel, html)

    # 3. per-tag attribute swaps
    def tag(m):
        t = m.group(0)
        for kind, attr in (('alt', 'alt'), ('aria', 'aria-label'), ('content', 'content')):
            k = re.search(rf'\sdata-i18n-{kind}="([^"]+)"', t)
            if k:
                key = k.group(1)
                if key not in en:
                    raise KeyError(f'missing English text for "{key}"')
                used.add(key)
                t = re.sub(rf'(\s{attr}=")[^"]*(")', lambda x: x.group(1) + en[key].replace('"', '&quot;') + x.group(2), t, count=1)
        for attr in ('src', 'srcset', 'href', 'content'):
            k = re.search(rf'\sdata-en-{attr}="([^"]*)"', t)
            if k:
                val = k.group(1)
                if attr == 'srcset':
                    val = ', '.join(up(v.strip()) for v in val.split(','))
                elif attr != 'content':
                    val = up(val)
                t = re.sub(rf'(\s{attr}=")[^"]*(")', lambda x: x.group(1) + val + x.group(2), t, count=1)
        return t

    html = re.sub(r'<[a-zA-Z][^>]*>', tag, html)

    # 4. language of the document and of the language switch
    html = html.replace('<html lang="es">', '<html lang="en">', 1)
    html = html.replace('data-lang="es" hreflang="es" lang="es" aria-current="true"', 'data-lang="es" hreflang="es" lang="es"')
    html = html.replace('data-lang="en" hreflang="en" lang="en"', 'data-lang="en" hreflang="en" lang="en" aria-current="true"')
    return html, used


def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT
    en = json.loads((ROOT / 'i18n' / 'en.json').read_text(encoding='utf-8'))
    (out / 'en').mkdir(parents=True, exist_ok=True)
    used = set()
    for page in PAGES:
        html, u = build((ROOT / page).read_text(encoding='utf-8'), en)
        used |= u
        (out / 'en' / page).write_text(html, encoding='utf-8')
        print(f'en/{page}')
    unused = sorted(set(en) - used)
    if unused:
        print('unused keys in i18n/en.json: ' + ', '.join(unused))


if __name__ == '__main__':
    main()
