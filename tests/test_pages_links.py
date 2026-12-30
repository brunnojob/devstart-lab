import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


SCRIPT = Path(__file__).resolve().parents[1] / 'scripts' / 'check-proof-pages.py'


class PagesLinkCheckTest(unittest.TestCase):
    def run_script(self, *args, cwd=None):
        return subprocess.run(
            [sys.executable, SCRIPT, *args], cwd=cwd,
            capture_output=True, text=True, check=False,
        )

    def check_site(self, root, *args):
        return self.run_script('--root', root, '--scope', '.', '--base-path', '/demo/', *args)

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

    def test_standalone_flags_match_the_action_for_scoped_checks(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / 'index.html').write_text('<a href="ignored.html">Skip</a>', encoding='utf-8')
            (root / 'logo.svg').touch()
            (root / 'guide').mkdir()
            (root / 'guide' / 'index.html').write_text(
                '<img src="/demo/logo.svg"><a href="missing.html">Missing</a>', encoding='utf-8',
            )
            action = self.check_site(root, '--scope', 'guide')
            local = self.run_script('--site-dir', root, '--page-dir', 'guide', '--base-path', '/demo/')
            self.assertEqual(action.returncode, 1)
            self.assertEqual(local.returncode, action.returncode)
            self.assertIn("index.html': 'missing.html'", local.stdout)
            self.assertIn('while checking 2 local links', local.stderr)
            self.assertEqual(local.stdout, action.stdout)
            self.assertEqual(local.stderr, action.stderr)

    def test_site_dir_scans_the_whole_site_at_the_domain_root(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / 'index.html').write_text('<a href="/devstart-lab/">Guide</a>', encoding='utf-8')
            local = self.run_script('--site-dir', root)
            self.assertEqual(local.returncode, 1)
            self.assertIn("'index.html': '/devstart-lab/'", local.stdout)

    def test_page_dir_uses_dist_in_the_working_directory(self):
        with tempfile.TemporaryDirectory() as folder:
            page = Path(folder) / 'dist' / 'guide' / 'index.html'
            page.parent.mkdir(parents=True)
            page.write_text('<a href="/guide/">Guide</a>', encoding='utf-8')
            local = self.run_script('--page-dir', 'guide', cwd=folder)
            self.assertEqual(local.returncode, 0, local.stderr)
            self.assertIn('PASS: 1 generated local links', local.stdout)

    def test_legacy_root_still_checks_only_devstart_proofs(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / 'index.html').write_text('<a href="ignored.html">Skip</a>', encoding='utf-8')
            (root / 'proofs').mkdir()
            (root / 'proofs' / 'index.html').write_text('<a href="/devstart-lab/">Home</a>', encoding='utf-8')
            result = self.run_script('--root', root)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn('PASS: 1 generated local links', result.stdout)

    def test_empty_build_fails(self):
        with tempfile.TemporaryDirectory() as folder:
            result = self.check_site(Path(folder))
            self.assertEqual(result.returncode, 1)
            self.assertIn('No HTML files found', result.stderr)
