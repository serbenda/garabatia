# 3. Repository

## 3.1 Layout

```text
garabatia/
├── index.html              home page (Spanish source)
├── colorear.html           colouring page
├── carne.html              drawing licence (unlocked by the 7 stars)
├── legal.html              legal notice and privacy
├── 404.html                "page not found"
├── sw.js                   service worker (offline support)
├── site.webmanifest        app manifest (installable site)
├── robots.txt, sitemap.xml for search engines
├── favicon.ico, favicon.png, apple-touch-icon.png
├── css/site.css            the only stylesheet
├── js/                     one small script per feature (see 3.3)
├── fonts/                  Young Serif and Comic Relief (WOFF, Latin subset) + their licences
├── img/                    every picture used by the pages (many are generated, see Content)
├── icons/                  app icons (generated)
├── colorear/
│   ├── laminas.json        list of colouring pages: id, Spanish name, English name
│   ├── lineas/<id>.png     line art as a transparent overlay (generated)
│   ├── originales/<id>.png original drawings, NOT published, used to rebuild PDFs
│   └── garabatia-colorear-<id>.pdf   A4 pages to print (generated)
├── i18n/en.json            English text for every data-i18n key
├── design/                 source pictures (logo, Chispa, icon, covers) — NOT published
├── tools/                  scripts (Python and Bash), see 3.4
├── tests/                  unit tests (Python) and a browser smoke test (Playwright)
├── worker/                 the counter: Cloudflare Worker code, schema, tests, wrangler config
├── docs/                   this guide — NOT published
├── .github/                workflows, Dependabot, pull request template
├── Makefile                everyday commands (`make help`)
├── .editorconfig           formatting rules for every editor
├── .lighthouserc.json      Lighthouse report settings used by CI
├── README.md, CHANGELOG.md
```

What is published is decided by `tools/build_site.sh`: it copies the repository **except** `.git`,
`.github`, `tools`, `i18n`, `en`, `design`, `docs`, `tests`, `worker`, `colorear/originales`, the Markdown
files and the configuration files.

## 3.2 Conventions

**General**
- UTF-8, LF line endings, final newline; 2 spaces (4 in Python). `.editorconfig` applies this in any editor.
- Code, comments, commit messages, documentation and file names: English. Visible Spanish text lives in the HTML; visible English text in `i18n/en.json`.
- No libraries, no frameworks, no bundler. Every file is readable as is in the browser.
- Nothing is loaded from other websites except the Cloudflare analytics beacon (enforced by the Content-Security-Policy and by `tools/check_site.py`).

**HTML**
- Every page: `<html lang>`, `<title>`, `<meta name="description">`, the Content-Security-Policy `<meta>`, the header with the logo and the ES/EN switch, the footer.
- Every visible text that changes with the language carries `data-i18n="key"`; translated attributes use `data-i18n-alt`, `data-i18n-aria`, `data-i18n-content`. Pictures that change with the language use `data-en-src` / `data-en-srcset`.
- Links and paths are written **from the site root** (`img/x.webp`, `colorear.html`), never starting with `/`, so they also work from `/en/` after `build_en.py` adds `../`.
- Every `<img>` has `alt` (empty `alt=""` when the picture is decoration), `width` and `height`; large pictures have `srcset` and `sizes`; pictures below the first screen have `loading="lazy"`.
- Interactive things are `<button>` or `<a>`, never a clickable `<div>`.

**CSS**
- One file, `css/site.css`, organised in sections marked by `/* … */` comments; the list of sections, in order, is at the top of the file. Add new rules to the section of the feature they belong to.
- Colours only through the variables in `:root` (`--plum`, `--sun`, the six rainbow colours…).
- Motion is optional: every animation has a `prefers-reduced-motion` fallback.

**JavaScript**
- One feature per file, wrapped in `(function () { 'use strict'; … })();` so nothing leaks into the page.
- `var` and functions in ES5 style for the widest browser support; `fetch`, `Promise` and `URL` are allowed.
- Paths are built from the logo link: `new URL(document.querySelector('.logo').getAttribute('href'), location.href)` gives the site root from any page (Spanish or English).
- `localStorage` is always wrapped in `try/catch` (it can be blocked).
- Texts shown by scripts come from a small `T` object with Spanish and English versions, chosen by `document.documentElement.lang`.

**Python** (tools and tests)
- Python 3.10+, standard library plus Pillow, NumPy and img2pdf where needed. Each script has a docstring that says how to run it, what it reads and what it writes.

## 3.3 Scripts in `js/`

| File | Loaded on | Does |
| --- | --- | --- |
| `time.js` | home (in `<head>`) | adds `night` (20:00–7:00) and `navidad` (1 Dec–6 Jan) classes to `<html>` |
| `magic.js` | home, colouring, licence | counter API, toasts, paper stars, Chispa flying, Christmas snow; creates `window.garabatia` |
| `reveal.js` | home | "bring the colours back" pencil cover on the first visit |
| `sky.js` | home | Lucas's sky: stars and constellations from the counter total |
| `site.js` | every page | language choice, first-visit redirect to `/en/`, service worker, rainbow drawing over the cover |
| `colorear.js` | colouring | paint bucket, pencil, zoom, undo, save, print, sheet picker |
| `carne.js` | licence | locked/unlocked state, draws the licence on a canvas, save and print |

## 3.4 Tools in `tools/`

| Command | Does |
| --- | --- |
| `tools/build_site.sh <game> [version]` | assembles `_site/` exactly as published |
| `python3 tools/build_en.py [out]` | writes the English pages into `out/en/` |
| `python3 tools/check_site.py _site` | fails on broken links, outside loads, missing alt/lang/title/CSP, untranslated text, bad JSON |
| `python3 tools/add_sheet.py <png> <id> "<es>" "<en>"` | adds a colouring page; `--pdfs` rebuilds every PDF |
| `python3 tools/make_images.py [group]` | rebuilds every derived picture from `design/` and the hand-placed pictures |

## 3.5 Branches and pull requests

- `main` is what is published. **Nobody commits to `main`.**
- All work goes to `development`. When ready, open **one** pull request `development → main`. The CI workflow must be green; the owner merges.
- Commits are signed by the owner, `Sergio Santiago Bendaña Quesada <serbenda@gmail.com>`.
- Every visible change gets a line in `CHANGELOG.md` under a new version (`1.3.0 — date`).
- Dependabot opens monthly pull requests against `development` for new versions of the GitHub Actions used.
