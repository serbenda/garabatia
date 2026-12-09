# Everyday commands. Run `make help` to list them.
# The game is read from a checkout of serbenda/garabatos; by default the folder next to this one.
GAME ?= ../garabatos
PORT ?= 8000

.PHONY: help build serve check test e2e images pdfs clean

help:            ## list the commands
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-8s %s\n", $$1, $$2}'

build:           ## assemble the published site in _site/ (pages, English pages, game)
	tools/build_site.sh $(GAME) local

serve: build     ## build, then serve _site/ on http://localhost:$(PORT)
	cd _site && python3 -m http.server $(PORT)

check: build     ## build, then run the site checks (links, translations, privacy, accessibility basics)
	python3 tools/check_site.py _site

test:            ## unit tests: tools (Python) and the counter Worker (Node 22)
	python3 -m unittest discover -s tests -v
	node --test worker/contador.test.mjs

e2e: build       ## browser tests with Playwright (pip install playwright && playwright install chromium)
	python3 tests/e2e_smoke.py _site

images:          ## rebuild every derived image from design/ (pip install pillow numpy)
	python3 tools/make_images.py

pdfs:            ## rebuild every colouring PDF
	python3 tools/add_sheet.py --pdfs

clean:           ## remove build output
	rm -rf _site en
