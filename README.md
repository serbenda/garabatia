# Garabatia

The website of [garabatia.com](https://garabatia.com): a world where everything you draw comes to life, made in memory of Lucas.

**Full documentation:** [docs/](docs/README.md) — architecture diagrams, every DNS record and Cloudflare setting, deployment, operations runbook, decisions and a rebuild-from-scratch checklist.

| Path | What it is |
| --- | --- |
| `/` | Home page: game, videos, book, characters, colouring pages, dedication |
| `/en/` | The same pages in English, generated at build time |
| `/colorear.html` | Colouring pages to fill in on screen (`?l=<id>`, 17 pages listed in `colorear/laminas.json`) |
| `/carne.html` | Printable drawing licence, unlocked by the hidden stars |
| `/legal.html` | Legal notice and privacy |
| `/game/` | The game **Garabatos / Scribbles**, copied from [serbenda/garabatos](https://github.com/serbenda/garabatos) at build time |
| `/colorear/` | Printable A4 colouring pages (PDF) and the line art used on screen |

## How it is published

`tools/build_site.sh` assembles `_site/`: this repository, the English pages, and the game from
`serbenda/garabatos` in `_site/game/` (without its `CNAME`, tests, tools and docs).
`tools/check_site.py` then checks it. `.github/workflows/pages.yml` runs both and deploys to GitHub Pages.

It runs on every push to `main`, by hand (*Actions › Deploy › Run workflow*), every 6 hours, and on a
`repository_dispatch` of type `game-updated` that the game repository sends when its `main` changes.

| Workflow | When | What |
| --- | --- | --- |
| `pages.yml` (Deploy) | push to `main`, game update, every 6 h | builds, checks and publishes |
| `ci.yml` (CI) | every pull request | builds and checks the site, Lighthouse report as an artifact |
| `uptime.yml` (Uptime) | every 30 min | opens an issue labelled `web-caida` if a page fails, closes it when it is back |

The custom domain is set in *Settings › Pages*; with an Actions deployment no `CNAME` file is needed.

## Languages

The Spanish pages are the source. Every translatable element carries a `data-i18n` key and
`i18n/en.json` holds its English text; `tools/build_en.py` writes the English pages to `en/`
(the workflow runs it on every deploy, and `en/` is not committed). Run it locally to preview:
`python3 tools/build_en.py`.

The language is stored under the `garabatos-lang` key, the same one the game uses, so both open in
the same language. A first visit from a browser that is not in Spanish goes to `/en/` once.

## Privacy and security

No cookies and no ads. The fonts (`fonts/`, SIL OFL) and images are served from this repository.
Visits are counted with Cloudflare Web Analytics (cookieless beacon), the only thing loaded from
another site. Every page carries a Content-Security-Policy that allows nothing else. What visitors
draw or colour stays in their browser.

`sw.js` keeps the site working offline once visited; it never touches `/game/`, which updates on its own.

## Rainbows for Lucas, day and night, stars

- `worker/` is the counter behind “rainbows for Lucas”: a Cloudflare Worker at `https://api.garabatia.com/arcoiris`
  with a D1 database (`garabatia`, EU jurisdiction). It keeps the total and, for one day, an anonymous hash per
  connection to cap abuse at 40 a day. The live Worker (`garabatia-api`) was set up in the Cloudflare dashboard;
  `worker/wrangler.toml` lets you redeploy it with wrangler. The page shows the number once it passes 100.
- `js/time.js` switches the cover to the night sky from 20:00 to 7:00 on the visitor's clock; the star in the sky
  leads to the dedication.
- `js/reveal.js`: on the first visit the cover is a pencil drawing (`img/lapiz-*.webp`) and drawing over it brings the colour back.
- `js/sky.js`: each counted rainbow is a star over the dedication; stars complete constellations at 50, 200, 500 and 1,500.
- Christmas (1 December to 6 January, set in `js/time.js`): falling paper stars and Chispa's hat.
- `js/magic.js`: Chispa flies past now and then; seven paper stars (five on the home page, one on the colouring
  page, one for catching Chispa) unlock `carne.html`, a drawing licence drawn on the visitor's screen.

## Adding a colouring page

    python3 tools/add_sheet.py drawing.png mago "El mago" "The wizard"

Writes the overlay (`colorear/lineas/`), thumbnail, original (`colorear/originales/`, not published) and the
A4 PDF with the logo and title, and adds the page to `colorear/laminas.json`, which the colouring page reads.
The home page shows four pages and links to the rest. `python3 tools/add_sheet.py --pdfs` rebuilds every PDF.
Use a clean black-and-white line drawing with closed shapes, so the paint bucket fills each area.

## Working on it

Plain HTML, CSS and JavaScript; the only build step is the English pages. `make help` lists the tasks: `make serve` (build and serve at <http://localhost:8000>), `make test`, `make check`, `make e2e`. The `/game/` link only works once deployed. See [docs/04-local-development.md](docs/04-local-development.md).

Changes go to `development` and reach `main` through a pull request.

## Rights

Story, characters and artwork © 2026 the family friends of Lucas, published with his family's permission. All rights reserved.
