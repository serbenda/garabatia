#!/usr/bin/env python3
"""Check the assembled site before it is published.

    python3 tools/check_site.py _site

Fails (exit 1) when a page of ours:
  - links to a file that is not in the site (href, src, srcset; the game's own files are not checked)
  - loads anything from another site, except the Cloudflare Web Analytics beacon
  - has an <img> without alt, or no <html lang>, <title> or Content-Security-Policy
  - uses a data-i18n key that i18n/en.json does not have, or still shows Spanish in en/
and when a JSON file does not parse.
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

ALLOWED_HOSTS = {'static.cloudflareinsights.com'}
LOADING = {('script', 'src'), ('img', 'src'), ('img', 'srcset'), ('source', 'srcset'),
           ('link', 'href'), ('iframe', 'src'), ('video', 'src'), ('audio', 'src')}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs = []      # (tag, attr, value, line)
        self.imgs_without_alt = []
        self.lang = None
        self.title = False
        self.csp = False
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        line = self.getpos()[0]
        if tag == 'html':
            self.lang = a.get('lang')
        if tag == 'title':
            self._in_title = True
        if tag == 'meta' and (a.get('http-equiv') or '').lower() == 'content-security-policy':
            self.csp = True
        if tag == 'img' and 'alt' not in a:
            self.imgs_without_alt.append(line)
        if tag == 'link' and a.get('rel') in ('canonical', 'alternate'):
            return          # absolute addresses of our own pages, not loaded
        for attr in ('href', 'src', 'srcset'):
            if a.get(attr):
                self.refs.append((tag, attr, a[attr], line))

    def handle_data(self, data):
        if self._in_title and data.strip():
            self.title = True

    def handle_endtag(self, tag):
        if tag == 'title':
            self._in_title = False


def main():
    site = Path(sys.argv[1] if len(sys.argv) > 1 else '_site').resolve()
    repo = Path(__file__).resolve().parent.parent
    errors = []
    pages = [p for p in site.rglob('*.html') if 'game' not in p.relative_to(site).parts]
    en = json.loads((repo / 'i18n' / 'en.json').read_text(encoding='utf-8'))
    es_text = {}

    for page in sorted(pages):
        rel = page.relative_to(site)
        html = page.read_text(encoding='utf-8')
        p = Page()
        p.feed(html)
        if not p.lang:
            errors.append(f'{rel}: <html> has no lang')
        if not p.title:
            errors.append(f'{rel}: no <title>')
        if not p.csp:
            errors.append(f'{rel}: no Content-Security-Policy')
        for line in p.imgs_without_alt:
            errors.append(f'{rel}:{line}: <img> without alt')
        for key in re.findall(r'data-i18n(?:-alt|-aria|-content)?="([^"]+)"', html):
            if key not in en:
                errors.append(f'{rel}: no English text for "{key}" in i18n/en.json')
        for m in re.finditer(r'<(\w+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>(.*?)</\1>', html, re.S):
            if rel.parts[0] != 'en':
                es_text[m.group(2)] = m.group(3)
        base = '/' if '<base href="/">' in html else None
        for tag, attr, value, line in p.refs:
            urls = [v.strip().split(' ')[0] for v in value.split(',')] if attr == 'srcset' else [value]
            for u in urls:
                parts = urlsplit(u)
                if parts.scheme in ('mailto', 'data', 'blob', 'javascript'):
                    continue
                if parts.scheme in ('http', 'https'):
                    if (tag, attr) in LOADING and parts.hostname not in ALLOWED_HOSTS:
                        errors.append(f'{rel}:{line}: loads {u} from another site')
                    continue
                if not parts.path:
                    continue        # "#section" or "?l=..."
                target = (site / parts.path.lstrip('/')) if (parts.path.startswith('/') or base) else (page.parent / unquote(parts.path))
                target = target.resolve()
                if site not in target.parents and target != site:
                    errors.append(f'{rel}:{line}: {u} points outside the site')
                    continue
                if target.is_dir():
                    target = target / 'index.html'
                if not target.exists():
                    errors.append(f'{rel}:{line}: {u} does not exist')

    # an English page that still carries the Spanish text of an element was not translated
    for page in sorted(site.glob('en/*.html')):
        html = page.read_text(encoding='utf-8')
        for m in re.finditer(r'<(\w+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>(.*?)</\1>', html, re.S):
            key, text = m.group(2), m.group(3)
            if key in es_text and text == es_text[key] and en.get(key) != text:
                errors.append(f'{page.relative_to(site)}: "{key}" is still in Spanish')

    for js in list(site.rglob('*.json')) + list(site.rglob('*.webmanifest')):
        if 'game' in js.relative_to(site).parts:
            continue
        try:
            json.loads(js.read_text(encoding='utf-8'))
        except ValueError as e:
            errors.append(f'{js.relative_to(site)}: not valid JSON ({e})')

    for e in errors:
        print('✗ ' + e)
    print(f'{len(pages)} pages checked, {len(errors)} problems')
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
