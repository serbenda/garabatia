# 9. Content

## 9.1 Texts and translations

- Spanish: in the HTML files. English: `i18n/en.json`, one entry per `data-i18n` key.
- Keys are grouped by section: `nav.*`, `hero.*`, `game.*`, `videos.*`, `book.*`, `friends.*`, `pj.*` (characters), `colour.*`, `secrets.*`, `lucas.*`, `footer.*`, `paint.*` (colouring page), `card.*` (licence), `legal.*`, `meta.*`.
- Texts written by scripts (toasts, counter, licence) are in the `T` objects at the top of `js/magic.js`, `js/reveal.js`, `js/carne.js` and `js/colorear.js` (colour names).
- Style of the texts: short, warm, for children and parents; never sad; Lucas is the only real name; the other children are called by what they do (*la valiente*, *el del farolillo*…).

## 9.2 Pictures

| Picture | Source | How it is made |
| --- | --- | --- |
| Cover (day) | `design/portada.jpg` (book scene 03) | `make images` → `img/portada{,-1280,-960}.webp` and the pencil versions |
| Cover (night) | `design/noche.jpg` (book scene 33) | `make images` → `img/noche-*.webp`, pencil versions |
| Logo | `design/logo.png` | `make images` → `img/logo{,-660,-440,-300}.webp`; also used in share images, licence and PDFs |
| Chispa (flying) | `design/chispa.png` | `make images` → `img/chispa.webp` |
| App icons, favicons | `design/icono.png` | `make images` → `icons/*`, `favicon.*`, `apple-touch-icon.png` |
| Share images | logo + cover + colouring thumbnails | `make images` → `img/og.jpg`, `img/og-colorear.jpg` (1200 × 630) |
| Characters `img/pj-*.webp` | portraits from the character sheet, 360 px | placed by hand |
| Video thumbnails, game screenshots, book covers, signature, Lucas scene | `img/video-*.webp`, `juego.webp`, `juego-en.webp`, `libro-*.webp`, `firma-*.webp`, `lucas.webp` | placed by hand at full size; `make images` makes the smaller `srcset` sizes |
| Pencil cursor | drawn by code | `make images` → `img/lapiz.png` |

Rules: WebP for photos and illustrations (quality ~80), PNG only for icons and the line art, JPEG for share
images (some apps do not read WebP previews). Keep every picture under ~550 KB; give the browser a small
version with `srcset`.

The game screenshots were taken from the game's title screen at 1280 × 720 with the language set to Spanish
and English (`localStorage['garabatos-lang']`).

## 9.3 Illustrations made with an image generator

The illustrations come from the book and were generated with ChatGPT image generation using the official
character sheet as reference. Prompts for the web pictures and colouring pages are kept outside the
repository (`Descargas/Garabatia-web/1-prompts-web.txt`, `2-prompts-laminas.txt`,
`3-prompts-laminas-personajes.txt`). Each starts with a fixed *START* message (rules: black outlines on white,
closed shapes, no text, keep the characters as in the sheet) and then one prompt per picture.

## 9.4 Colouring pages

### Add one

1. A clean black-and-white line drawing, square, ideally 1024 px or more, closed shapes, no grey shading.
2. ```bash
   python3 tools/add_sheet.py drawing.png mago "El mago" "The wizard"
   ```
   The id uses lowercase letters, digits and hyphens. The tool writes:
   - `colorear/lineas/<id>.png` — 800 × 800, transparent, darkness → opacity (used on screen);
   - `colorear/originales/<id>.png` — the drawing in grey, not published (used to rebuild PDFs);
   - `img/colorear-<id>.webp` — 600 px thumbnail;
   - `colorear/garabatia-colorear-<id>.pdf` — A4 at 150 dpi: logo, title, drawing, `garabatia.com`;
   - a new entry at the end of `colorear/laminas.json` (`id`, `es`, `en`).
3. The colouring page lists it automatically. The home page shows four fixed pages (garabato, dragon, torre, amigos) and links to the rest; to feature another, change those four cards in `index.html`.
4. `make check`, try it in the browser, pull request.

### Change the PDF layout

Edit `write_pdf()` in `tools/add_sheet.py`, then `make pdfs` rebuilds all PDFs from `colorear/originales/`.

### Current pages (19)

garabato, dragon, torre, amigos, valiente, coleta, sonadora, farolillo, hermano, pequena, bebe, chispa, mago,
mago-arcoiris, todos-arcoiris, navidad-mago, navidad-amigos, garabato-arcoiris, navidad-garabato.

## 9.5 Drawings for Lucas (gallery)

The section *Dibujos para Lucas* on the home page invites families to send a drawing: three steps and a
button that opens an e-mail to `hola@garabatia.com` with the subject and a permission line already written.
The list of drawings appears under it once there is at least one.

1. Make sure the family agreed to publish it. No names, ages, schools, faces or other personal details in
   the picture, the caption or the id.
2. ```bash
   python3 tools/add_drawing.py dibujo.jpg arcoiris-1 "Un arcoíris para Lucas" "A rainbow for Lucas"
   ```
   It writes `galeria/<id>.webp` (≤ 1200 px, photo metadata removed), `galeria/<id>-400.webp` and puts the
   entry first in `galeria/dibujos.json`. `js/gallery.js` shows the list, newest first.
3. To remove a drawing (a family changes its mind): delete its two files and its entry in `dibujos.json`.
4. `make check`, look at it with `make serve`, pull request.

## 9.6 Videos and book (paused)

The cards show *Muy pronto* (`soon` key). When a video is on YouTube, replace its `.thumb` with a link to the
video (or an embed from `https://www.youtube-nocookie.com/embed/<id>`; that host must then be added to the
CSP `frame-src` and to `ALLOWED_HOSTS` in `tools/check_site.py`, and the privacy page updated). When the book
is on sale, replace the `book.soon` badge with a link to the store.

## 9.7 Seasonal touches

Christmas runs from 1 December to 6 January (`js/time.js`). To add another season, add a class in `time.js`
and its styles in `css/site.css`; keep it light and switch it off by date.
