#!/usr/bin/env bash
# Assemble the published site in _site/: this repository, the English pages and the game.
# Usage: tools/build_site.sh <path to a checkout of serbenda/garabatos> [version]
set -euo pipefail
GAME="${1:?path to the garabatos checkout}"
VERSION="${2:-dev}"
rm -rf _site
mkdir -p _site/game
rsync -a --exclude '.git' --exclude '.github' --exclude '_game' --exclude '_site' \
  --exclude 'README.md' --exclude 'CHANGELOG.md' --exclude '/tools' --exclude '/i18n' \
  --exclude '/en' --exclude '/.gitignore' --exclude '/colorear/originales' --exclude '/worker' --exclude '/design' --exclude '/tests' --exclude '/docs' --exclude '/Makefile' --exclude '/.editorconfig' --exclude '/.lighthouserc.json' ./ _site/
python3 tools/build_en.py _site
sed -i "s/const VERSION = 'dev';/const VERSION = '${VERSION}';/" _site/sw.js
rsync -a --exclude '.git' --exclude '.github' --exclude 'tests' --exclude 'tools' \
  --exclude 'docs' --exclude 'CNAME' --exclude 'package*.json' --exclude '*.md' \
  "$GAME"/ _site/game/
test -f _site/index.html && test -f _site/en/index.html && test -f _site/game/index.html
echo "site assembled in _site/ (version ${VERSION})"
