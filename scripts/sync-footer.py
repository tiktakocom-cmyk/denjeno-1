#!/usr/bin/env python3
"""Use the built homepage footer as the single template for all content pages."""
import argparse
from html import escape, unescape
import json
from pathlib import Path
import posixpath
import re
import subprocess
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
FOOTER = re.compile(r'<footer\b[^>]*>.*?</footer>', re.S | re.I)
STYLESHEET = re.compile(r'^[ \t]*<link\b[^>]*data-shared-footer-css[^>]*>\n?', re.M)
CSS = ROOT / 'assets/css/shared-footer.css'


def relative_url(value, path):
    url = urlsplit(value)
    if url.scheme or url.netloc or not url.path:
        return value
    target = posixpath.relpath(url.path.lstrip('/') or '.', path.parent.as_posix())
    return target + ('/' if url.path.endswith('/') else '') + (f'#{url.fragment}' if url.fragment else '')


def render(template, path, source, data):
    """Keep the markup and styles identical; adapt home/contact/asset paths."""
    template = template.replace('<footer class="', '<footer class="denjeno-shared-footer ', 1)
    # First #top is the home logo, second is the quick navigation's Home;
    # the last is Back to top and must remain local even for the 404 page.
    first, second, third, last = template.split('href="#top"')
    home = relative_url(data['links']['home'], path)
    local_top = '#top' if re.search(r'\bid=["\']top["\']', source) else '#'
    template = f'{first}href="{home}"{second}href="{home}"{third}href="{local_top}"{last}'
    template = template.replace('href="#contact"', f'href="{relative_url(data["links"]["contact"], path)}"')
    template = re.sub(r'\bsrc="(images/[^"<>]+)"', lambda m: f'src="{relative_url("/" + m[1], path)}"', template)
    return template


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = json.loads((ROOT / 'data/footer.json').read_text())
    homepage = ROOT / 'index.html'
    footers = FOOTER.findall(homepage.read_text())
    if len(footers) != 1:
        parser.error('Build the homepage before syncing the footer')
    template = footers[0]
    destinations = [unescape(target) for target in re.findall(r'\bhref="([^"]+)"', template)]
    if any(destinations.count(item['href']) != 1 for item in data['google']):
        parser.error('Rebuild the homepage from data/footer.json before syncing its template')
    stylesheet = subprocess.check_output(['node', str(ROOT / 'homepage-build/scripts/footer-css.mjs'), str(homepage)], text=True)
    errors = []

    def sync(path, content):
        if path.exists() and path.read_text() == content:
            return
        if args.check:
            errors.append(f'{path.relative_to(ROOT)}: shared footer drift')
        else:
            path.write_text(content)

    files = subprocess.check_output(['git', 'ls-files', '-z', '*.html'], cwd=ROOT).decode().split('\0')
    total = 1
    for file in filter(None, files):
        if file == 'index.html':
            continue
        path = ROOT / file
        source = path.read_text()
        blocks = list(FOOTER.finditer(source))
        if not blocks:
            if not re.search(r'http-equiv=["\']refresh|location\.replace\(', source, re.I):
                errors.append(f'{file}: missing footer on a content page')
            continue
        if len(blocks) != 1 or '</head>' not in source:
            errors.append(f'{file}: expected one footer and a document head')
            continue
        total += 1
        new_footer = render(template, Path(file), source, data)
        block = blocks[0]
        updated = source[:block.start()] + new_footer + source[block.end():]
        href = escape(relative_url('/assets/css/shared-footer.css', Path(file)), quote=True)
        updated = STYLESHEET.sub('', updated).replace('</head>', f'  <link rel="stylesheet" href="{href}" data-shared-footer-css>\n</head>', 1)
        sync(path, updated)
    sync(CSS, stylesheet)
    if errors:
        print('\n'.join(errors), file=sys.stderr)
        return 1
    print(f'One homepage footer template on {total} content pages (redirects excluded).')
    return 0


if __name__ == '__main__':
    sys.exit(main())
