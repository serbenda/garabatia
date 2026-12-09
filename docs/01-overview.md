# 1. Overview

## What Garabatia is

Garabatia is a small, non-profit website made by Lucas's family friends, with his family's permission. It is
a world of colour built around a children's story: Garabato (Scribble in English), a boy with a magic pencil,
brings the colours back to a world drawn in a book, helped by his friends and Chispa, a paper bird.

The site at **https://garabatia.com** offers:

- **The game *Garabatos / Scribbles*** at `/game/` — a platform game where what you draw becomes part of the world.
- **Colouring pages** — 17 pages to colour on screen (`/colorear.html`) or print as A4 PDFs.
- **The characters**, **videos** and **the picture book** (videos and book are shown as *coming soon*).
- **The dedication to Lucas** and **Lucas's sky**, where every rainbow drawn by a visitor becomes a star.
- **Little bits of magic**: a pencil cover that visitors colour on their first visit, a night version of the cover,
  Chispa flying across the screen, seven hidden paper stars and a printable *drawing licence*.
- **Spanish and English** versions (`/` and `/en/`).

## What it is made of

| Piece | What | Where it runs |
| --- | --- | --- |
| Site pages | Plain HTML, CSS and JavaScript, no framework | GitHub Pages (static hosting) |
| English pages | Generated from the Spanish ones at publish time | GitHub Pages |
| The game | Separate repository `serbenda/garabatos`, copied into `/game/` at publish time | GitHub Pages |
| Rainbow counter | A tiny API (`https://api.garabatia.com/arcoiris`) | Cloudflare Worker `garabatia-api` + D1 database `garabatia` |
| DNS | All records of `garabatia.com` | Cloudflare (free plan) |
| Domain | `garabatia.com` | registered at Porkbun |
| Visit counts | Cookieless page-view counter | Cloudflare Web Analytics |
| Email | `hola@garabatia.com` forwards to `serbenda@gmail.com` | Cloudflare Email Routing |
| Old address | `garabatos.bendi.dev` redirects to `https://garabatia.com/game/` | Cloudflare redirect rule in the `bendi.dev` zone |
| Automation | Publish, checks, uptime monitoring | GitHub Actions |

## What it costs

| Item | Cost |
| --- | --- |
| Domain `garabatia.com` at Porkbun | about 11–13 USD a year (renews automatically every 8 December) |
| GitHub Pages, GitHub Actions (public repositories) | free |
| Cloudflare DNS, Web Analytics, Email Routing, Workers (100,000 requests a day), D1 (5 GB) | free plan |

## Principles the site follows

1. **Nothing to install for visitors and nothing to sign up for.** No accounts, no forms, no ads.
2. **Privacy first.** No cookies. Nothing personal is sent anywhere. The only things loaded from outside the site are the cookieless analytics beacon and the "+1" sent to the counter.
3. **Works everywhere.** Phone, tablet and computer; keyboard and screen readers; reduced motion respected; works offline once visited.
4. **Simple to maintain.** No build framework. A page is an HTML file you can open and read. The only build step generates the English pages.
5. **Celebration, not sadness.** The tone is playful. The story never mentions illness; Lucas is the only real name; other children are never named.
