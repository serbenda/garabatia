# Garabatia

The website of [garabatia.com](https://garabatia.com): a world where everything you draw comes to life, made in memory of Lucas.

| Path | What it is |
| --- | --- |
| `/` | Home page: game, videos, book, characters, colouring pages, dedication |
| `/game/` | The game **Garabatos / Scribbles**, copied from [serbenda/garabatos](https://github.com/serbenda/garabatos) at build time |
| `/colorear/` | Printable A4 colouring pages (PDF) |

## How it is published

`.github/workflows/pages.yml` checks out this repo and `serbenda/garabatos`, puts the game in `_site/game/` (without its `CNAME`, tests, tools and docs) and deploys `_site` to GitHub Pages.

It runs on every push to `main`, by hand (*Actions › Deploy › Run workflow*), every 6 hours, and on a `repository_dispatch` of type `game-updated` sent from the game repo.

The custom domain is set in *Settings › Pages*; with an Actions deployment no `CNAME` file is needed.

## Languages

Spanish is written in `index.html`; English lives in `js/i18n.js`. The choice is stored under the `garabatos-lang` key, the same one the game uses, so both open in the same language.

## Working on it

Plain HTML, CSS and JavaScript, no build step. Serve the folder locally, for example `python3 -m http.server`, and open <http://localhost:8000>. The `/game/` link only works once deployed.

Changes go to `development` and reach `main` through a pull request.

## Rights

Story, characters and artwork © 2026 the family friends of Lucas, published with his family's permission. All rights reserved.
