"""tools/add_sheet.py: a new page gets its overlay, thumbnail, PDF, original and list entry."""
import json
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

from helpers import ROOT, tempdir

from PIL import Image, ImageDraw


class AddSheet(unittest.TestCase):
    def setUp(self):
        self.repo = tempdir() / 'repo'
        shutil.copytree(ROOT, self.repo, ignore=shutil.ignore_patterns('.git', '_site', 'en', '_game'))
        self.drawing = self.repo.parent / 'drawing.png'
        im = Image.new('L', (600, 600), 255)
        ImageDraw.Draw(im).ellipse([100, 100, 500, 500], outline=0, width=12)
        im.save(self.drawing)

    def tearDown(self):
        shutil.rmtree(self.repo.parent)

    def run_tool(self, *args):
        return subprocess.run([sys.executable, str(self.repo / 'tools' / 'add_sheet.py'), *args],
                              capture_output=True, text=True)

    def test_adds_everything(self):
        r = self.run_tool(str(self.drawing), 'prueba', 'Prueba', 'Test')
        self.assertEqual(r.returncode, 0, r.stderr)
        for path in ['colorear/lineas/prueba.png', 'colorear/originales/prueba.png',
                     'colorear/garabatia-colorear-prueba.pdf', 'img/colorear-prueba.webp']:
            self.assertTrue((self.repo / path).exists(), path)
        sheets = json.loads((self.repo / 'colorear' / 'laminas.json').read_text(encoding='utf-8'))
        self.assertEqual(sheets[-1], {'id': 'prueba', 'es': 'Prueba', 'en': 'Test'})
        overlay = Image.open(self.repo / 'colorear' / 'lineas' / 'prueba.png')
        self.assertEqual(overlay.size, (800, 800))
        self.assertEqual(overlay.mode, 'LA')

    def test_refuses_bad_or_repeated_ids(self):
        self.assertNotEqual(self.run_tool(str(self.drawing), 'Mal Id', 'x', 'x').returncode, 0)
        self.assertNotEqual(self.run_tool(str(self.drawing), 'dragon', 'x', 'x').returncode, 0)


if __name__ == '__main__':
    unittest.main()
