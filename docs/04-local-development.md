# 4. Local development

## 4.1 What you need

| Tool | Version | For |
| --- | --- | --- |
| git | any | getting the code |
| Python | 3.10 or later | building, checks, tools, tests, a local web server |
| rsync, bash, make | any (macOS and Linux have them) | `tools/build_site.sh` and the `Makefile` |
| Node.js | 22 or later | the counter Worker tests (`node:sqlite`) |
| Pillow, NumPy, img2pdf | `pip install pillow numpy img2pdf` | image and PDF tools, some tests |
| Playwright | `pip install playwright && python3 -m playwright install chromium` | the browser smoke test |

## 4.2 Get the code

The site needs the game next to it (by default in a sibling folder):

```bash
git clone https://github.com/serbenda/garabatia.git
git clone https://github.com/serbenda/garabatos.git
cd garabatia
git switch development
```

## 4.3 Run it

```bash
make serve          # builds _site/ and serves it at http://localhost:8000
```

Open <http://localhost:8000> (Spanish) and <http://localhost:8000/en/> (English).

Things that behave differently on your computer:

- **The counter** answers `http://localhost:8000` (it is in the Worker's allowed origins), so you will add real rainbows to the live total. To avoid that, block `api.garabatia.com` in the browser's developer tools (*Network › Block request domain*).
- **Offline mode** only registers on HTTPS, so it is off locally.
- **Night and Christmas** follow your computer's clock. To see the night cover in daytime, run in the console: `document.documentElement.classList.add('night')` and reload the hero images, or change the clock.
- **The pencil cover** only appears once; run `localStorage.removeItem('garabatia-colores')` and reload to see it again.

## 4.4 Check and test before a pull request

```bash
make check          # build + links, translations, privacy, accessibility basics
make test           # unit tests: Python tools and the counter Worker
make e2e            # browser smoke test with Playwright (needs `make build` output)
```

All three must pass; CI runs the same commands on every pull request.

## 4.5 Typical tasks

| Task | Command or file |
| --- | --- |
| change a Spanish text | the `.html` file |
| change an English text | `i18n/en.json` |
| change colours or layout | `css/site.css` (variables in `:root`) |
| add a colouring page | `python3 tools/add_sheet.py drawing.png id "Nombre" "Name"` |
| change the logo or a cover | replace the file in `design/`, then `make images` |
| rebuild every PDF | `make pdfs` |
| change the counter | `worker/contador.js`, then deploy it (see chapter 7) |
