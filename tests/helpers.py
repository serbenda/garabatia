"""Shared helpers for the tests: a throw-away copy of the site, assembled without rsync."""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLISHED = ['index.html', 'legal.html', 'colorear.html', 'carne.html', '404.html', 'sw.js', 'site.webmanifest',
             'robots.txt', 'sitemap.xml', 'favicon.ico', 'favicon.png', 'apple-touch-icon.png',
             'css', 'js', 'img', 'fonts', 'icons', 'colorear']


def assemble(dest: Path) -> Path:
    """Copy what the deploy publishes, build the English pages and add a stand-in for the game."""
    for name in PUBLISHED:
        src = ROOT / name
        if src.is_dir():
            shutil.copytree(src, dest / name, ignore=shutil.ignore_patterns('originales'))
        else:
            shutil.copy2(src, dest / name)
    subprocess.run([sys.executable, str(ROOT / 'tools' / 'build_en.py'), str(dest)], check=True, capture_output=True)
    (dest / 'game').mkdir()
    (dest / 'game' / 'index.html').write_text('<!doctype html><title>Garabatos</title>', encoding='utf-8')
    return dest


def tempdir() -> Path:
    return Path(tempfile.mkdtemp(prefix='garabatia-test-'))
