# 2. Architecture

GitHub draws the diagrams below automatically (they are written in Mermaid). To edit one, change the text
between the ```` ```mermaid ```` fences; <https://mermaid.live> shows a preview.

## 2.1 The whole system

```mermaid
flowchart LR
  visitor([Visitor's browser])

  subgraph porkbun[Porkbun — registrar]
    reg[garabatia.com<br/>nameservers → Cloudflare]
  end

  subgraph cf[Cloudflare — free plan]
    dns[DNS zone garabatia.com<br/>records in DNS-only mode]
    wa[Web Analytics<br/>cookieless beacon]
    mail[Email Routing<br/>hola@ → Gmail]
    worker[Worker garabatia-api<br/>api.garabatia.com]
    d1[(D1 database garabatia<br/>EU jurisdiction)]
    bendi[Zone bendi.dev<br/>redirect rule]
  end

  subgraph gh[GitHub]
    site[Repo serbenda/garabatia<br/>site + docs + tools]
    game[Repo serbenda/garabatos<br/>the game]
    actions[GitHub Actions<br/>Deploy · CI · Uptime]
    pages[GitHub Pages<br/>static hosting + HTTPS]
  end

  gmail([serbenda@gmail.com])

  reg -. delegates .-> dns
  visitor -- "1. where is garabatia.com?" --> dns
  dns -- "GitHub IPs" --> visitor
  visitor -- "2. pages, images, game" --> pages
  visitor -- "3. +1 rainbow / total" --> worker
  worker <--> d1
  visitor -- "4. page view (no cookies)" --> wa
  visitor -- "old link garabatos.bendi.dev" --> bendi
  bendi -- "301 → garabatia.com/game/" --> visitor
  mail --> gmail
  site --> actions
  game -- "push to main → game-updated" --> actions
  actions -- "build _site/ and publish" --> pages
  actions -- "issue if the site is down" --> gmail
```

## 2.2 What happens when someone opens garabatia.com

```mermaid
sequenceDiagram
  participant B as Browser
  participant D as Cloudflare DNS
  participant P as GitHub Pages
  participant W as api.garabatia.com (Worker)
  participant A as Cloudflare Web Analytics
  B->>D: garabatia.com?
  D-->>B: 185.199.108–111.153 (GitHub Pages)
  B->>P: GET / (HTTPS, certificate from Let's Encrypt via GitHub)
  P-->>B: index.html
  Note over B: js/time.js decides day/night and Christmas before drawing
  B->>P: CSS, fonts, images, scripts (same site only, enforced by CSP)
  B->>W: GET /arcoiris
  W-->>B: {"total": n}
  Note over B: the counter text and Lucas's sky are drawn from n
  B->>A: page view beacon (no cookies, no IP stored)
  Note over B: sw.js is registered: next visits work offline
```

## 2.3 How a change gets published

```mermaid
flowchart TD
  dev[Edit on a branch<br/>development] --> pr[Pull request to main]
  pr --> ci{CI workflow<br/>compile · unit tests · build · checks · browser test · Lighthouse}
  ci -- red --> fix[Fix and push again]
  fix --> ci
  ci -- green --> merge[Owner merges]
  merge --> deploy[Deploy workflow on main]
  gamepush[Push to main in serbenda/garabatos] --> notify[Notify garabatia.com workflow]
  notify -- repository_dispatch game-updated --> deploy
  cron[Every 6 hours] --> deploy
  deploy --> build[tools/build_site.sh<br/>copy site · build /en/ · copy game]
  build --> check[tools/check_site.py]
  check --> upload[Upload artifact]
  upload --> live[GitHub Pages: garabatia.com updated in about a minute]
```

## 2.4 The rainbow counter

```mermaid
sequenceDiagram
  participant B as Browser (js/magic.js)
  participant W as Worker garabatia-api
  participant D as D1 database garabatia
  B->>W: POST /arcoiris (Origin: https://garabatia.com)
  W->>W: refuse other origins (403)
  W->>W: key = SHA-256(IP + date + SALT), first 32 hex chars
  W->>D: INSERT visitas(key, day, 1) or n = n + 1 → n
  alt n > 40 today
    W-->>B: {"total": t, "limited": true}
  else
    W->>D: UPDATE contador SET n = n + 1 → t
    W-->>B: {"total": t}
  end
  Note over W,D: 2 % of requests delete rows of previous days
  Note over B: the browser keeps "t" as one of *its* stars (localStorage)
```

## 2.5 DNS map

```mermaid
flowchart LR
  subgraph zone[garabatia.com at Cloudflare]
    apex["@ A ×4 + AAAA ×4 → GitHub Pages"]
    www["www CNAME → serbenda.github.io"]
    api["api → Worker garabatia-api (proxied)"]
    mx["@ MX ×3 → route1/2/3.mx.cloudflare.net"]
    spf["@ TXT SPF"]
    dkim["cf2024-1._domainkey TXT DKIM"]
    ghv["_github-pages-challenge-serbenda TXT"]
  end
  subgraph bz[bendi.dev at Cloudflare]
    gb["garabatos CNAME → serbenda.github.io (proxied)<br/>+ redirect rule → garabatia.com/game/"]
  end
```

## 2.6 Inside the page

| Layer | Files | Role |
| --- | --- | --- |
| Content | `index.html`, `colorear.html`, `carne.html`, `legal.html`, `404.html` | Spanish source of every page |
| Translation | `i18n/en.json`, `tools/build_en.py` | English text per key; generates `en/*.html` |
| Style | `css/site.css` | one stylesheet, sections listed at its top |
| Behaviour | `js/time.js` (head), `js/magic.js`, `js/reveal.js`, `js/sky.js`, `js/site.js`, `js/colorear.js`, `js/carne.js` | small independent scripts, no libraries |
| Offline | `sw.js`, `site.webmanifest`, `icons/` | installable app and offline cache |
| Data | `colorear/laminas.json`, `colorear/lineas/*.png` | list of colouring pages and their line art |
| Server | `worker/` | the only server code: the counter |

Scripts talk to each other through one global object, `window.garabatia` (created by `js/magic.js`), and one
event, `garabatia:total`. See [Features](05-features.md).
