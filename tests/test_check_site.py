"""tools/check_site.py: passes on the real site and catches each kind of problem."""
import shutil
import subprocess
import sys
import unittest

from helpers import ROOT, assemble, tempdir

CHECK = [sys.executable, str(ROOT / 'tools' / 'check_site.py')]


class CheckSite(unittest.TestCase):
    def setUp(self):
        self.dir = assemble(tempdir())

    def tearDown(self):
        shutil.rmtree(self.dir)

    def run_check(self):
        return subprocess.run(CHECK + [str(self.dir)], capture_output=True, text=True)

    def break_page(self, old, new, page='legal.html'):
        p = self.dir / page
        html = p.read_text(encoding='utf-8')
        self.assertIn(old, html)
        p.write_text(html.replace(old, new, 1), encoding='utf-8')

    def test_real_site_passes(self):
        r = self.run_check()
        self.assertEqual(r.returncode, 0, r.stdout)

    def test_missing_file(self):
        self.break_page('src="img/logo-300.webp"', 'src="img/no-such-file.webp"')
        r = self.run_check()
        self.assertEqual(r.returncode, 1)
        self.assertIn('does not exist', r.stdout)

    def test_external_load(self):
        self.break_page('</main>', '<img src="https://example.com/x.png" alt=""></main>')
        self.assertIn('from another site', self.run_check().stdout)

    def test_image_without_alt(self):
        self.break_page('</main>', '<img src="img/chispa.webp"></main>')
        self.assertIn('without alt', self.run_check().stdout)

    def test_missing_csp(self):
        self.break_page('http-equiv="Content-Security-Policy"', 'http-equiv="X-Nothing"')
        self.assertIn('no Content-Security-Policy', self.run_check().stdout)


if __name__ == '__main__':
    unittest.main()
