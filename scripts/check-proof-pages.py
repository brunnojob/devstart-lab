import argparse
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if value and key in ('href', 'src'):
                self.urls.append(value)


def check(root, scope, base_path):
    root = root.resolve()
    pages = (root / scope).resolve()
    if not pages.is_relative_to(root) or not pages.is_dir():
        raise ValueError(f'Page directory must exist inside the site root: {str(scope)!r}')
    if not base_path.startswith('/'):
        raise ValueError(f'Base path must start with /: {base_path!r}')
    base_path = base_path.rstrip('/') + '/'

    documents = sorted(pages.rglob('*.html'))
    if not documents:
        raise ValueError(f'No HTML files found in {str(pages.relative_to(root))!r}')

    checked = 0
    failures = []
    for document in documents:
        if not document.resolve().is_relative_to(root):
            failures.append(f'{str(document.relative_to(root))!r}: HTML file resolves outside the site')
            continue
        parser = Links()
        parser.feed(document.read_text(encoding='utf-8'))
        for address in parser.urls:
            try:
                url = urlsplit(address)
                if url.scheme or url.netloc or not url.path:
                    continue
                path = unquote(url.path)
                if path == base_path.rstrip('/'):
                    target = root
                elif path.startswith(base_path):
                    target = root / path[len(base_path):]
                elif path.startswith('/'):
                    target = root / path.lstrip('/')
                else:
                    target = document.parent / path
                target = target.resolve()
                checked += 1
                if not target.is_relative_to(root):
                    raise ValueError('target resolves outside the site')
                if target.is_dir():
                    target = (target / 'index.html').resolve()
                if not target.is_relative_to(root) or not target.is_file():
                    raise ValueError('target is missing or outside the site')
            except (OSError, ValueError) as error:
                failures.append(f'{str(document.relative_to(root))!r}: {address!r} ({error})')

    return checked, failures


def main():
    parser = argparse.ArgumentParser(description='Check built HTML files for missing local link targets.')
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1] / 'dist')
    parser.add_argument('--scope', type=Path, default=Path('proofs'))
    parser.add_argument('--base-path', default='/devstart-lab/')
    args = parser.parse_args()
    try:
        checked, failures = check(args.root, args.scope, args.base_path)
    except (OSError, ValueError) as error:
        parser.exit(1, f'FAIL: {error}\n')
    if failures:
        for failure in failures:
            print(failure)
        parser.exit(1, f'FAIL: {len(failures)} errors while checking {checked} local links\n')
    print(f'PASS: {checked} generated local links')


if __name__ == '__main__':
    main()
