# Changelog

## 1.5.0 — 2026-12-10
- “Dibujos para Lucas” now invites families to send a drawing: three steps and a button that opens an e-mail to hola@garabatia.com with the text ready. The drawings appear under it as they arrive.
- `docs/14-ideas.md`: the idea of receiving drawings by e-mail and publishing them after review.

## 1.4.0 — 2026-12-10
- Two new colouring pages with Garabato: drawing a rainbow, and decorating the Christmas tree. New portrait of the old wizard.
- “Dibujos para Lucas” gallery, ready for the drawings families send to hola@garabatia.com: `tools/add_drawing.py` adds one (resized, metadata removed); the section stays hidden until the first drawing.
- The friends of Garabatia are now a rainbow of values: each one stands for what a good friend should be (courage, joy, imagination, tenderness, generosity, curiosity, loyalty), with its own colour. Scribble is creativity, Chispa is hope and the old wizard is wisdom.

## 1.3.0 — 2026-12-09
- The old wizard joins the friends of Garabatia, and the friends' portraits lose their black background.
- “Secrets of Garabatia” section on the home page: what the rainbows, the stars, the night and Chispa mean.
- Complete documentation in `docs/`: architecture diagrams, DNS and Cloudflare setup step by step, deployment, content, privacy, runbook, decisions and a rebuild checklist.
- New README with the site at a glance, architecture, commands and links to the guide.
- Image sources in `design/` and `tools/make_images.py`; unit tests, browser smoke tests and a `Makefile`; tests run in CI.

## 1.2.0 — 2026-12-09
- “Bring the colours back”: on the first visit the cover is a pencil drawing and the visitor's strokes bring its colour back; Chispa says thanks.
- Lucas's sky: every rainbow is a star over the dedication, and together they complete constellations (a rainbow, Chispa, the pencil, Garabato); your own stars glow brighter.
- Christmas in Garabatia (1 December to 6 January): paper stars fall over the cover and Chispa wears a hat.
- New full-colour logo everywhere, and new share images.
- 13 new colouring pages: one per character, the wizard, all the friends under the rainbow and two Christmas pages (17 in total). The PDFs now carry the logo, the title and the address.
- “Rainbows for Lucas”: every rainbow drawn, colouring saved or printed and licence made adds one to a shared counter.
- Night cover from 20:00 to 7:00, with Lucas's star leading to the dedication; rainbows drawn at night glow.
- Chispa flies past; seven hidden paper stars unlock a printable drawing licence.
- Hand-drawn touches: crayon underline under headings, rainbow underline in the menu, paper texture, pencil cursor.

## 1.1.0 — 2026-12-09
- Colouring: zoom with two fingers, the buttons or ctrl + wheel; a pencil in three sizes; print the coloured drawing; pages listed in `colorear/laminas.json` and added with `tools/add_sheet.py`.
- The site can be installed as an app and works offline once visited.
- Cookieless visit counts with Cloudflare Web Analytics; Content-Security-Policy on every page.
- Checks on every pull request, an uptime check every 30 minutes, and the game republishes as soon as it changes.
- Lighter logo.
- Draw a rainbow over the cover picture: it glows and fades after a few seconds.
- Colour the four pages on screen: tap to fill, undo, start again, save as an image.
- English pages at `/en/`, with their own title, description and sharing details.
- Legal notice and privacy page.
- Fonts served from the site instead of Google Fonts; lighter images on phones; the game picture in English on the English page.

## 1.0.0 — 2026-12-09
- First version of garabatia.com: home page with the game, videos, book, characters, colouring pages and the dedication to Lucas.
- Spanish and English, sharing the language choice with the game.
- GitHub Actions deployment that publishes the game from serbenda/garabatos at /game.
