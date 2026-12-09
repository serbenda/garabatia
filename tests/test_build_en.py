"""tools/build_en.py: English pages are complete, in English and point to the right files."""
import json
import re
import shutil
import unittest

from helpers import ROOT, assemble, tempdir


class BuildEnglish(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.dir = assemble(tempdir())
        cls.en = json.loads((ROOT / 'i18n' / 'en.json').read_text(encoding='utf-8'))

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.dir)

    def page(self, name):
        return (self.dir / 'en' / name).read_text(encoding='utf-8')

    def test_every_page_is_built(self):
        for name in ['index.html', 'legal.html', 'colorear.html', 'carne.html']:
            self.assertTrue((self.dir / 'en' / name).exists(), name)

    def test_language_and_switch(self):
        html = self.page('index.html')
        self.assertIn('<html lang="en">', html)
        self.assertRegex(html, r'data-lang="en"[^>]*aria-current="true"')
        self.assertNotRegex(html, r'data-lang="es"[^>]*aria-current="true"')

    def test_texts_are_english(self):
        html = self.page('index.html')
        self.assertIn(self.en['hero.text'], html)
        self.assertNotIn('Un mundo donde todo lo que dibujas cobra vida', html)

    def test_relative_links_go_up_one_level(self):
        html = self.page('index.html')
        self.assertIn('href="../css/site.css"', html)
        self.assertIn('href="../game/"', html)
        self.assertIn('src="../img/juego-en-640.webp"', html)
        self.assertNotIn('.././', html)

    def test_every_key_used_exists(self):
        for page in ['index.html', 'legal.html', 'colorear.html', 'carne.html']:
            html = (ROOT / page).read_text(encoding='utf-8')
            for key in re.findall(r'data-i18n(?:-alt|-aria|-content)?="([^"]+)"', html):
                self.assertIn(key, self.en, f'{page}: {key}')


if __name__ == '__main__':
    unittest.main()
