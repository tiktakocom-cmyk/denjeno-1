#!/usr/bin/env python3
"""Render shared footer fields/links into tracked content pages; no browser loader."""
import argparse
from html import escape, unescape
import json
from pathlib import Path
import posixpath
import re
import subprocess
import sys
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
FOOTER = re.compile(r'<footer\b[^>]*>.*?</footer>', re.S | re.I)
ANCHOR = re.compile(r'<a\b[^>]*>.*?</a>', re.S | re.I)
GOOGLE = re.compile(r'<!-- footer-google:start -->.*?<!-- footer-google:end -->', re.S)
HREF = re.compile(r'\bhref="([^"]*)"')


def footer_html(chunk, path, data):
    root = '../' * (len(path.parts) - 1)

    def google_block():
        cls = 'inline-flex items-center gap-2 rounded-full px-gutter-md py-2 font-label text-label-sm bg-light-surface-container-lowest text-light-on-surface hover:opacity-95 w-fit'
        result = ['<!-- footer-google:start -->', '<div data-footer-google class="flex flex-wrap items-center gap-2">']
        for item in data['google']:
            label = escape(item['label'])
            if item.get('badge'):
                label += f' <bdi>{escape(item["badge"])}</bdi>'
            result.append(f'<a href="{escape(item["href"], quote=True)}" target="_blank" rel="noopener noreferrer" class="{cls}"><img src="{root}{escape(item["icon"], quote=True)}" alt="" width="20" height="20"><span>{label}</span></a>')
        return '\n'.join(result + ['</div>', '<!-- footer-google:end -->'])

    if GOOGLE.search(chunk):
        chunk = GOOGLE.sub(lambda _: google_block(), chunk, count=1)
    else:
        found = False

        def migrate_google(match):
            nonlocal found
            anchor = match[0]
            if 'preferences/favorites' not in anchor and 'news.google.com/' not in anchor and 'tbm=nws' not in anchor:
                return anchor
            if found:
                return ''
            found = True
            return google_block()

        chunk = ANCHOR.sub(migrate_google, chunk)
        if not found:
            chunk = chunk.replace('</footer>', f'<div class="max-w-[1200px] mx-auto px-gutter-md md:px-page-margin">{google_block()}</div>\n</footer>')

    reverse = {value: key for key, value in data['links'].items()}
    # Canonical routes are stored once; rendered paths stay relative for local
    # previews and GitHub Pages project subpaths. Local page anchors stay local.
    page_url = '/' + (path.parent.as_posix().strip('.') + '/' if path.parent != Path('.') else '')

    def link(match):
        anchor = match[0]
        start, body = anchor.split('>', 1)
        href = HREF.search(start)
        if not href:
            return anchor
        value = unescape(href[1])
        key = re.search(r'\bdata-footer-href="([^"]+)"', start)
        if key:
            key = key[1]
        else:
            absolute = urljoin(page_url, value)
            if absolute.startswith('/') and not absolute.startswith('//'):
                absolute = absolute.replace('/index.html', '/')
            key = reverse.get(value) or reverse.get(absolute)
            if not key:
                return anchor
            start += f' data-footer-href="{key}"'
        destination = data['links'][key]
        if destination.startswith('/'):
            target = urlsplit(destination)
            relative = posixpath.relpath(target.path.lstrip('/') or '.', path.parent.as_posix())
            destination = relative + ('/' if target.path.endswith('/') else '') + (f'#{target.fragment}' if target.fragment else '')
        start = HREF.sub(lambda _: f'href="{escape(destination, quote=True)}"', start, count=1)
        if key in ('email', 'phone'):
            # Tag literal text, not icons or the differently labelled social links.
            tagged = re.compile(r'(<span data-footer-text="' + key + r'">).*?(</span>)', re.S)
            text = escape(data['info'][key])
            if tagged.search(body):
                body = tagged.sub(lambda m: m[1] + text + m[2], body)
            else:
                body = re.sub(r'(?<![\w@])(?:denjno@gmail\.com|021-47006700)(?![\w@])',
                              lambda _: f'<span data-footer-text="{key}">{text}</span>', body)
        return start + '>' + body

    # Do not add per-link markers to the generated Google block.
    sections = re.split(r'(<!-- footer-google:start -->.*?<!-- footer-google:end -->)', chunk, flags=re.S)
    chunk = ''.join(part if i % 2 else ANCHOR.sub(link, part) for i, part in enumerate(sections))
    for key in ('officeShort', 'workshopShort', 'hours'):
        text = escape(data['info'][key])
        tagged = re.compile(r'(<p\b[^>]*data-footer-info="' + key + r'"[^>]*>).*?(</p>)', re.S)
        chunk = tagged.sub(lambda m: m[1] + text + m[2], chunk)
        chunk = re.sub(r'(<p\b(?![^>]*data-footer-info=)[^>]*)(>)' + re.escape(text) + r'</p>',
                       lambda m: m[1] + f' data-footer-info="{key}">' + text + '</p>', chunk)
    return re.sub(r"(?m)^[ \t]+$", "", chunk)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = json.loads((ROOT / 'data/footer.json').read_text())
    files = subprocess.check_output(['git', 'ls-files', '-z', '*.html'], cwd=ROOT).decode().split('\0')
    errors = []
    total = 0
    for file in filter(None, files):
        path = Path(file)
        source = (ROOT / path).read_text()
        blocks = list(FOOTER.finditer(source))
        if not blocks:  # Legacy redirect stubs have no footer.
            if not re.search(r'http-equiv=["\']refresh|location\.replace\(', source, re.I):
                errors.append(f'{file}: missing footer on a content page')
            continue
        if len(blocks) != 1:
            errors.append(f'{file}: expected one footer')
            continue
        total += 1
        block = blocks[0]
        if file == 'index.html':
            targets = [unescape(href) for href in HREF.findall(block[0])]
            if any(targets.count(item['href']) != 1 for item in data['google']):
                errors.append(f'{file}: rebuild homepage from data/footer.json')
            continue
        updated = source[:block.start()] + footer_html(block[0], path, data) + source[block.end():]
        if updated != source:
            if args.check:
                errors.append(f'{file}: footer drift')
            else:
                (ROOT / path).write_text(updated)
    if errors:
        print('\n'.join(errors), file=sys.stderr)
        return 1
    print(f'Shared footer: {total} content pages (redirect-only files excluded).')
    return 0


if __name__ == '__main__':
    sys.exit(main())
