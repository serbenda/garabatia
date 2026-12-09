# 5. Features

Each section says what the visitor sees, which files do it, how it works, what it stores and how to change it.

## 5.1 Languages (Spanish and English)

- **Visitor:** `/` is Spanish, `/en/` English. The ES/EN switch in the header moves between them, keeping the colouring page selected (`?l=`).
- **Files:** Spanish HTML pages, `i18n/en.json`, `tools/build_en.py`, `js/site.js`.
- **How:** the Spanish HTML is the only source. `build_en.py` copies each page into `en/` and, for every element with `data-i18n="key"`, replaces its text with `en.json[key]`; it does the same for `alt` (`data-i18n-alt`), `aria-label` (`data-i18n-aria`) and `<meta content>` (`data-i18n-content`); it swaps attributes marked `data-en-src`, `data-en-srcset`, `data-en-href`, `data-en-content`; it adds `../` to every relative link; it sets `<html lang="en">` and moves `aria-current` to the EN link. The deploy runs it; `en/` is not committed.
- **First visit:** if the browser's first language is not Spanish (or Catalan, Basque, Galician) and no choice was stored, `site.js` sends the visitor to `/en/` once. Crawlers (user agents with bot, crawl, spider, preview, WhatsApp…) and automated browsers are never redirected.
- **Stored:** `localStorage['garabatos-lang']` = `es` or `en`. The game uses the same key, so it opens in the same language.
- **Change a text:** edit the Spanish in the HTML and the English in `i18n/en.json` (same key). New element: add `data-i18n="section.name"` and the key to `en.json`. `check_site.py` fails if a key has no English.

## 5.2 "Bring the colours back" (first visit)

- **Visitor:** the cover appears as a pencil drawing with the message *¡El Borrón se ha comido los colores!*. Drawing over it brings the colour back. At about 42 % of the visible picture (the part behind the card is not counted) Chispa says thanks, the rest fades in and it counts as one rainbow. *Verlo en color* skips it.
- **Files:** `js/reveal.js`, `img/lapiz-{dia,noche}-{960,1280}.webp`, CSS section *"Devuelve los colores"*.
- **How:** a `<canvas class="reveal">` above the cover paints the pencil version (day or night, 960 or 1280 px depending on the screen) with the same framing as `object-fit: cover`. Strokes erase it with `destination-out` and a soft round brush (6 % of the shorter side). Every 350 ms during a stroke, it samples one pixel every 18 CSS px and counts how many are transparent.
- **Stored:** `localStorage['garabatia-colores'] = '1'` once finished or skipped; it never shows again in that browser.
- **Change:** threshold `0.42` and brush size in `reveal.js`; pencil pictures with `python3 tools/make_images.py covers`.

## 5.3 Rainbow drawing over the cover

- **Visitor:** with a mouse or pen, drawing on the cover leaves a rainbow line that glows and fades (1.4 s still + 2.2 s fading). On touch screens the button *Dibuja un arcoíris aquí* turns drawing on, so the page can still scroll. At night the line glows brighter (`lighter` blending).
- **Files:** `js/site.js` (second half), CSS `.sketch`, `.draw-toggle`, `img/lapiz.png` (pencil cursor).
- **Counts:** a stroke of 8 or more points calls `garabatia.rainbow()`.

## 5.4 The rainbow counter and Lucas's sky

- **Visitor:** the cover card and the Lucas section say *Dibuja un arcoíris para Lucas…* until the total reaches 100, then *Ya hay N arcoíris…* / *Ya brillan N estrellas…*. Over the dedication, one star per rainbow; constellations appear and complete as the total grows; the visitor's own stars shine gold and pulse. The first time a visitor adds one, a message says *Tu arcoíris ya es una estrella en el cielo de Lucas*.
- **What counts as a rainbow:** a drawn stroke on the cover, finishing the pencil cover, saving or printing a colouring page, making a licence. At most one every 4 s from one page, and at most 40 a day from one connection (server side).
- **Files:** `js/magic.js` (API calls, texts, the `garabatia:total` event), `js/sky.js` (drawing), `worker/` (server). Server details in [Cloudflare services](07-cloudflare-services.md#73-the-rainbow-counter-worker--d1).
- **Constellations** (in `sky.js`, `SHAPES`): rainbow arc lights from star 1 to 50, Chispa 51–200, pencil 201–500, Garabato 501–1500. Each shape has a box in the sky (fractions of the section) and points in that box. A star number lights a shape point when it moves the lit count forward; others are scattered pseudo-randomly with a fixed seed, so a number always lands in the same place. Up to 2,500 stars are drawn.
- **Stored:** `localStorage['garabatia-mis-estrellas']` = the totals returned to this browser (last 50), used to highlight "your" stars.
- **Animation:** only while the section is on screen (IntersectionObserver); still with reduced motion.

## 5.5 Day, night and Christmas

- `js/time.js` runs in `<head>` before anything is drawn and uses the visitor's own clock.
- **Night** (20:00 to 6:59): class `night` → the cover shows `noche-*.webp` (book scene 33) instead of `portada-*.webp`, the star `.lucas-star` twinkles in the sky and links to the dedication.
- **Christmas** (1 December to 6 January): class `navidad` → `magic.js` adds 18 falling paper stars over the cover (not with reduced motion) and Chispa wears a hat (CSS `::after` with an inline SVG).
- **Change the dates:** edit the two conditions in `time.js`.

## 5.6 Chispa, the seven paper stars and the drawing licence

- **Chispa:** 12 s after the page opens, then every 45–90 s, Chispa (`img/chispa.webp`) flies across the screen in 14 s on the home and colouring pages. Tapping her collects star 7. With reduced motion she does not fly; she waits as a small button in the footer.
- **Stars:** `<button class="star" data-star="n">` elements: 1 on the cover, 2 next to *Empezar a jugar*, 3 under the videos, 4 next to Chispa in the characters, 5 in the footer, 6 above the colours on the colouring page, 7 is Chispa. Found stars look faded. Messages: *¡Estrella de papel n de 7!*, *Esta estrella ya la tenías*, and with all seven a link to the licence.
- **Stored:** `localStorage['garabatia-estrellas']` = list of numbers found.
- **Secrets section:** *Los secretos de Garabatia* on the home page explains all of this and shows the progress (★★☆☆☆☆☆ *llevas 2 de 7*).
- **Licence (`carne.html`):** locked until seven stars; then a form asks for a name (max 24 characters) and `carne.js` draws a 1000 × 630 card on a canvas: logo, title, Garabato's portrait, the name (font shrinks to fit), seven coloured stars and the date. *Guardar carné* downloads a PNG, *Imprimir carné* prints only the card. The name is never stored or sent. Making a licence counts as a rainbow.
- **Reset in a browser:** delete the site data, or in the console `localStorage.removeItem('garabatia-estrellas')`.

## 5.7 Colouring

- **Visitor:** `colorear.html?l=<id>` shows one of the pages listed in `colorear/laminas.json`. Tools: paint bucket, pencil (thin 6, medium 16, thick 34 px), 12 colours (white rubs out), undo (10 steps), start again, save as PNG, print the coloured drawing, PDF of the empty page; zoom with two fingers, the +/−/⤢ buttons or ctrl + wheel; drag to move when zoomed.
- **How:** an 800 × 800 `<canvas id="fill">` holds the colours; `<img id="lines">` (the transparent line art) sits on top so lines always stay crisp. The paint bucket reads the line art's alpha once into `wall`; a fill is a stack-based flood fill over pixels with alpha below 110, then grows 2 pixels into soft line edges (alpha below 235) so no white rim shows. A tap right on a line uses the nearest open pixel within 6 px. Zoom is a CSS `transform` on `.paint-stage`; coordinates come from `getBoundingClientRect`, so they stay right at any zoom. A second finger cancels the pencil stroke that started (it was a pinch).
- **Printing:** the coloured drawing is composed on a canvas and put in `#print-sheet`; print CSS hides everything else.
- **Add a page:** see [Content](09-content.md#94-colouring-pages).

## 5.8 Offline and installable

- `site.webmanifest` and `icons/` make the site installable ("Add to Home Screen").
- `sw.js` (registered by `site.js` on HTTPS only) caches the main pages, styles, scripts, fonts and some pictures on install. Pages: network first, cache if offline. Files: cache first, network otherwise, then cached. The cache name carries the commit (`garabatia-<sha>`), written by `build_site.sh`, so each deploy starts a fresh cache and deletes the old one. `/game/` is never touched: the game has its own update logic.

## 5.9 Everything stored in the visitor's browser

| Key (`localStorage`) | Value | Written by |
| --- | --- | --- |
| `garabatos-lang` | `es` / `en` | `site.js` (shared with the game) |
| `garabatia-colores` | `1` after the pencil cover | `reveal.js` |
| `garabatia-estrellas` | list of paper stars found, e.g. `[1,4,7]` | `magic.js` |
| `garabatia-mis-estrellas` | list of counter totals returned to this browser | `magic.js` |
| cache `garabatia-<sha>` | copies of site files for offline use | `sw.js` |

No cookies are set by the site.
