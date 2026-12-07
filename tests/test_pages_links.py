import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


SCRIPT = Path(__file__).resolve().parents[1] / 'scripts' / 'check-proof-pages.py'


class PagesLinkCheckTest(unittest.TestCase):
    def check_site(self, root, *args):
        return subprocess.run(
            [sys.executable, SCRIPT, '--root', str(root), '--scope', '.', '--base-path', '/demo/', *args],
            capture_output=True, text=True, check=False,
        )

    def test_local_links_use_the_build_root(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / 'assets').mkdir()
            (root / 'assets' / 'my image.svg').touch()
            (root / 'guide').mkdir()
            (root / 'index.html').touch()
            (root / 'guide' / 'index.html').write_text(
                '<a href="/demo/">Home</a>'
                '<img src="../assets/my%20image.svg?v=1">'
                '<a href="/assets/my%20image.svg#figure">Figure</a>'
                '<a href="https://example.com/skip">External</a>'
                '<a href="#skip">Same page</a>', encoding='utf-8',
            )
            result = self.check_site(root, '--scope', 'guide')
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn('PASS: 3 generated local links', result.stdout)

    def test_missing_and_escaping_targets_report_source_page(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / 'index.html').write_text(
                '<a href="missing/">Missing</a><a href="../outside.html">Outside</a>', encoding='utf-8',
            )
            result = self.check_site(root)
            self.assertEqual(result.returncode, 1)
            self.assertIn("'index.html': 'missing/'", result.stdout)
            self.assertIn('target resolves outside the site', result.stdout)
            self.assertIn('FAIL: 2 errors', result.stderr)

    def test_empty_build_fails(self):
        with tempfile.TemporaryDirectory() as folder:
            result = self.check_site(Path(folder))
            self.assertEqual(result.returncode, 1)
            self.assertIn('No HTML files found', result.stderr)
