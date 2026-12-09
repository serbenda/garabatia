# 12. Decisions

Each decision: what was chosen, what else was considered, and why. Change a decision with a pull request
that updates this page.

### D1. Static site on GitHub Pages
- **Chosen:** plain files on GitHub Pages, deployed by Actions.
- **Considered:** Cloudflare Pages, Netlify, a server.
- **Why:** the game already lived on GitHub Pages; free, no server to look after, the repository is the
  single source of truth.
- **Cost:** no custom HTTP headers (CSP goes in `<meta>`).

### D2. Cloudflare DNS with website records "DNS only"
- **Chosen:** Cloudflare as DNS; apex and `www` not proxied.
- **Considered:** Porkbun DNS; proxied records.
- **Why:** Cloudflare is needed anyway (Email Routing, Worker, Analytics). Proxying in front of GitHub Pages
  breaks GitHub's certificate renewal and adds a second cache.

### D3. No framework, no bundler
- **Chosen:** HTML, CSS and small JavaScript files (IIFE modules on `window.garabatia`).
- **Considered:** Astro, Eleventy, React.
- **Why:** a handful of pages; nothing to update or break; anyone can open a file and understand it; fast.

### D4. Spanish pages are the source, English built from them
- **Chosen:** `tools/build_en.py` copies each page and swaps `data-i18n` texts from `i18n/en.json`.
- **Considered:** a template engine; switching language only in JavaScript.
- **Why:** real English URLs for sharing and search engines, without keeping two copies of the HTML.

### D5. Game copied in at build time
- **Chosen:** the Deploy workflow checks out `serbenda/garabatos` into `_site/game/`.
- **Considered:** a git submodule; a separate Pages site.
- **Why:** one domain (`garabatia.com/game`), one deploy, and the game repository stays independent. It
  tells this site to republish through a `repository_dispatch`.

### D6. Old address redirected by a Cloudflare rule
- **Chosen:** `garabatos.bendi.dev` → 301 → `https://garabatia.com/game/`, keeping the query string.
- **Why:** old links keep working; the game repository no longer needs its own Pages site.

### D7. Counter on a Worker with D1 in the EU
- **Chosen:** Cloudflare Worker + D1, EU jurisdiction.
- **Considered:** Supabase, Firebase, a counting service.
- **Why:** same account as DNS, free, tiny code, data in the EU, no personal data stored.

### D8. Show the counter only from 100
- **Why:** "3 rainbows for Lucas" looks sad; until then the sky still shows the stars.

### D9. Cookieless analytics
- **Chosen:** Cloudflare Web Analytics.
- **Considered:** Google Analytics, Plausible, none.
- **Why:** no cookies and no consent banner on a site for children; free.

### D10. Fonts served by the site
- **Chosen:** Young Serif and Comic Relief as WOFF files in `fonts/` (with their OFL licences).
- **Why:** no requests to Google; works offline; stricter CSP.

### D11. Offline with a service worker that skips `/game/`
- **Why:** the site works without connection once visited; the game has its own caching and must not get stuck
  on an old version.

### D12. Colouring on a canvas, line art as transparent PNG
- **Why:** paint-bucket fill needs pixels; the line art sits on top so colours never cover the outlines.

### D13. Commits and branches
- **Chosen:** work on `development`, one open pull request into `main`, merged by the owner; every commit
  signed by the owner.
- **Why:** `main` is what is live; nothing reaches it without review and green CI.

### D14. Films and book not published yet
- **Why:** owner's decision; the cards say *Muy pronto* until they are ready.
