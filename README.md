<div align="center">

<a href="https://garabatia.com"><img src="img/logo-660.webp" alt="Garabatia" width="330"></a>

### A world where everything you draw comes to life

*Un mundo donde todo lo que dibujas cobra vida* — made in memory of Lucas.

[![Live](https://img.shields.io/badge/live-garabatia.com-6b2d5c)](https://garabatia.com)
[![Deploy](https://github.com/serbenda/garabatia/actions/workflows/pages.yml/badge.svg)](https://github.com/serbenda/garabatia/actions/workflows/pages.yml)
[![CI](https://github.com/serbenda/garabatia/actions/workflows/ci.yml/badge.svg)](https://github.com/serbenda/garabatia/actions/workflows/ci.yml)
[![Uptime](https://github.com/serbenda/garabatia/actions/workflows/uptime.yml/badge.svg)](https://github.com/serbenda/garabatia/actions/workflows/uptime.yml)
![No cookies](https://img.shields.io/badge/cookies-none-3a8f5c)
![No framework](https://img.shields.io/badge/framework-none-555)

**[Visit the site](https://garabatia.com)** · **[Play the game](https://garabatia.com/game/)** · **[Colour a page](https://garabatia.com/colorear.html)** · **[Read the docs](docs/README.md)**

<a href="https://garabatia.com"><img src="img/og.jpg" alt="Garabatia home page" width="720"></a>

</div>

---

## What it is

Garabatia is the home of **Garabatos / Scribbles**, a platform game where what you draw becomes part of the
world, and of the book and films that tell its story. The hero is Lucas. The site is for children and their
families: no accounts, no ads, no cookies, and it works offline once visited.

## The magic

| | |
| --- | --- |
| 🖍️ **Bring the colours back** | On your first visit the cover is a pencil drawing. Scribble over it and the colour returns. |
| 🌈 **Rainbows for Lucas** | Every rainbow drawn, page coloured or licence made adds one to a counter shared by everyone. |
| ✨ **Lucas's sky** | Every rainbow becomes a star over the dedication; together they draw constellations. |
| 🌙 **Night and day** | From 20:00 to 7:00 the cover turns into a night sky, and rainbows glow. |
| 🎄 **Christmas** | From 1 December to 6 January, paper stars fall and Chispa wears a hat. |
| ⭐ **Hidden stars** | Seven paper stars: five on the home page, one on the colouring page, one for catching Chispa. Find them all and print your drawing licence. |
| 🎨 **Colouring pages** | 17 pages to colour on screen (paint bucket, pencil, zoom) or print as A4 PDFs. |
| 🌍 **Two languages** | Spanish and English, sharing the language choice with the game. |

## Architecture at a glance

```mermaid
flowchart LR
  you([Visitor]) -->|DNS| cf[Cloudflare DNS]
  you -->|pages, images, game| pages[GitHub Pages]
  you -->|+1 rainbow| api[Worker<br/>api.garabatia.com]
  api --> d1[(D1 · EU)]
  you -->|cookieless| wa[Web Analytics]
  repo[serbenda/garabatia] --> ci[GitHub Actions]
  game[serbenda/garabatos] -->|game-updated| ci
  ci -->|build + check + publish| pages
```

Full diagrams, every DNS record and every Cloudflare setting: **[docs/02-architecture.md](docs/02-architecture.md)**.

| Layer | Technology |
| --- | --- |
| Pages | Plain HTML, CSS and JavaScript (no framework, no bundler) |
| Hosting | GitHub Pages, deployed by GitHub Actions |
| Domain and DNS | Porkbun (registrar) + Cloudflare (DNS, Email Routing, Web Analytics) |
| Counter | Cloudflare Worker + D1 database in the EU |
| Offline | Service worker (`sw.js`) |
| Tooling | Python 3.12 (build, checks, images, PDFs), Node 22 (Worker tests), Playwright (browser tests) |

## Quick start

```bash
git clone https://github.com/serbenda/garabatia.git
git clone https://github.com/serbenda/garabatos.git   # the game, next to it
cd garabatia
make serve                                            # → http://localhost:8000
```

| Command | What it does |
| --- | --- |
| `make help` | list every command |
| `make build` | assemble the published site in `_site/` (pages, English pages, game) |
| `make serve` | build and serve on <http://localhost:8000> |
| `make test` | unit tests: tools (Python) and the counter Worker (Node) |
| `make check` | links, translations, privacy and accessibility checks |
| `make e2e` | browser tests with Playwright |
| `make images` | rebuild every derived image from `design/` |
| `make pdfs` | rebuild every colouring PDF |

Step-by-step setup: **[docs/04-local-development.md](docs/04-local-development.md)**.

## Project structure

```
garabatia/
├── index.html, colorear.html, carne.html, legal.html, 404.html   pages (Spanish = source)
├── i18n/en.json          English texts; tools/build_en.py writes /en/ at build time
├── css/site.css          all styles (table of contents at the top)
├── js/                   one small module per feature
│   ├── site.js           language, service worker, drawing rainbows on the cover
│   ├── time.js           night (20:00–7:00) and Christmas classes
│   ├── reveal.js         pencil cover → colour
│   ├── magic.js          counter, toasts, hidden stars, Chispa, snow
│   ├── sky.js            Lucas's sky and constellations
│   ├── colorear.js       colouring tool
│   └── carne.js          drawing licence
├── colorear/             PDFs, line art and laminas.json (list of pages)
├── img/ fonts/ icons/    published images, fonts (SIL OFL) and app icons
├── design/               full-size image sources (not published)
├── worker/               the counter: Cloudflare Worker, SQL schema, tests
├── tools/                build, checks, images, add a colouring page
├── tests/                Python unit tests and Playwright smoke tests
├── docs/                 the complete guide
└── .github/workflows/    Deploy, CI, Uptime
```

## How it is published

```
push to main ─┐
game updated ─┼─► Deploy: build _site/ ─► check_site.py ─► GitHub Pages ─► garabatia.com
every 6 hours ┘                (site + /en/ + /game/)
```

| Workflow | When | What |
| --- | --- | --- |
| **Deploy** (`pages.yml`) | push to `main`, game update, every 6 h, by hand | builds, checks and publishes |
| **CI** (`ci.yml`) | every pull request | compiles, unit tests, build, checks, browser tests, Lighthouse |
| **Uptime** (`uptime.yml`) | every 30 min | opens an issue labelled `web-caida` if a page fails; closes it when it is back |

Work happens on `development`; changes reach `main` only through a reviewed pull request with green CI.
Details, rollback and what to do when CI is red: **[docs/08-deployment-ci.md](docs/08-deployment-ci.md)**.

## Add a colouring page

```bash
python3 tools/add_sheet.py drawing.png mago "El mago" "The wizard"
```

One command writes the on-screen line art, the thumbnail and the A4 PDF, and lists the page in
`colorear/laminas.json`. More in **[docs/09-content.md](docs/09-content.md)**.

## Privacy

- No cookies, no ads, no accounts, no forms.
- Fonts and images are served from this repository; the only outside hosts are Cloudflare's analytics beacon
  and the counter API, and every page has a Content-Security-Policy that allows nothing else.
- What visitors draw or colour never leaves their browser.
- The counter stores a daily hash of the connection, never the IP, and deletes it the next day.

Full data inventory: **[docs/10-privacy-security.md](docs/10-privacy-security.md)**.

## Documentation

The **[complete guide](docs/README.md)** explains everything about the site, so that anyone with basic web
skills can maintain it.

| | | |
| --- | --- | --- |
| [1. Overview](docs/01-overview.md) | [6. Domain, DNS and HTTPS](docs/06-domain-dns-https.md) | [11. Operations runbook](docs/11-operations-runbook.md) |
| [2. Architecture](docs/02-architecture.md) | [7. Cloudflare services](docs/07-cloudflare-services.md) | [12. Decisions](docs/12-decisions.md) |
| [3. Repository](docs/03-repository.md) | [8. Deployment and CI](docs/08-deployment-ci.md) | [13. Rebuild from scratch](docs/13-rebuild-from-scratch.md) |
| [4. Local development](docs/04-local-development.md) | [9. Content](docs/09-content.md) | |
| [5. Features](docs/05-features.md) | [10. Privacy and security](docs/10-privacy-security.md) | |

## Contact

Families who want to send a drawing or a message: **hola@garabatia.com**.

## Rights

Story, characters and artwork © 2026 the family friends of Lucas, published with his family's permission.
All rights reserved. Fonts under the SIL Open Font License (see `fonts/`).

<div align="center"><sub>Made with 🌈 for Lucas</sub></div>
