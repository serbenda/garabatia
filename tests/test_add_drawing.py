import json
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'tools'))
import add_drawing  # noqa: E402


class AddDrawingTest(unittest.TestCase):
    def test_adds_newest_first_and_strips_metadata(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            src = root / 'dibujo.jpg'
            Image.new('RGB', (2400, 1800), (200, 120, 40)).save(src, exif=b'Exif\x00\x00fake')
            add_drawing.add(src, 'arcoiris-1', 'Un arcoíris', 'A rainbow', root)
            add_drawing.add(src, 'arcoiris-2', 'Otro', 'Another', root)
            items = json.loads((root / 'galeria' / 'dibujos.json').read_text())
            self.assertEqual([i['id'] for i in items], ['arcoiris-2', 'arcoiris-1'])
            big = Image.open(root / 'galeria' / 'arcoiris-1.webp')
            self.assertEqual(max(big.size), 1200)
            self.assertNotIn('exif', big.info)
            self.assertEqual(max(Image.open(root / 'galeria' / 'arcoiris-1-400.webp').size), 400)

    def test_rejects_bad_or_repeated_ids(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            src = root / 'd.png'
            Image.new('RGB', (100, 100)).save(src)
            with self.assertRaises(SystemExit):
                add_drawing.add(src, 'Nombre Niño', 'x', 'x', root)
            add_drawing.add(src, 'uno', 'x', 'x', root)
            with self.assertRaises(SystemExit):
                add_drawing.add(src, 'uno', 'x', 'x', root)


if __name__ == '__main__':
    unittest.main()
