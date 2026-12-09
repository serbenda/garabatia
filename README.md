# Garabatia

The website of [garabatia.com](https://garabatia.com): a world where everything you draw comes to life, made in memory of Lucas.

| Path | What it is |
| --- | --- |
| `/` | Home page: game, videos, book, characters, colouring pages, dedication |
| `/en/` | The same pages in English, generated at build time |
| `/colorear.html` | Colouring pages to fill in on screen (`?l=garabato`, `dragon`, `torre`, `amigos`) |
| `/legal.html` | Legal notice and privacy |
| `/game/` | The game **Garabatos / Scribbles**, copied from [serbenda/garabatos](https://github.com/serbenda/garabatos) at build time |
| `/colorear/` | Printable A4 colouring pages (PDF) and the line art used on screen |

## How it is published

`.github/workflows/pages.yml` checks out this repo and `serbenda/garabatos`, puts the game in `_site/game/` (without its `CNAME`, tests, tools and docs) and deploys `_site` to GitHub Pages.

It runs on every push to `main`, by hand (*Actions › Deploy › Run workflow*), every 6 hours, and on a `repository_dispatch` of type `game-updated` sent from the game repo.

The custom domain is set in *Settings › Pages*; with an Actions deployment no `CNAME` file is needed.

## Languages

The Spanish pages are the source. Every translatable element carries a `data-i18n` key and
`i18n/en.json` holds its English text; `tools/build_en.py` writes the English pages to `en/`
(the workflow runs it on every deploy, and `en/` is not committed). Run it locally to preview:
`python3 tools/build_en.py`.

The language is stored under the `garabatos-lang` key, the same one the game uses, so both open in
the same language. A first visit from a browser that is not in Spanish goes to `/en/` once.

## Privacy

No cookies, no analytics, nothing loaded from other sites: the fonts (`fonts/`, SIL OFL) and
images are served from this repository. What visitors draw or colour stays in their browser.

## Working on it

Plain HTML, CSS and JavaScript; the only build step is the English pages. Serve the folder locally, for example `python3 -m http.server`, and open <http://localhost:8000>. The `/game/` link only works once deployed.

Changes go to `development` and reach `main` through a pull request.

## Rights

Story, characters and artwork © 2026 the family friends of Lucas, published with his family's permission. All rights reserved.
