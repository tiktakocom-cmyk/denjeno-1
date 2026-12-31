#!/usr/bin/env python3
"""Check local HTML/CSS destinations without requiring a browser or network."""
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
REFERENCE_TAGS = {'a', 'link', 'script', 'img', 'source', 'video', 'audio',
                  'iframe', 'form'}
SKIP_SCHEMES = {'data', 'mailto', 'tel', 'javascript'}


class References(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.items = []

    def handle_starttag(self, tag, attrs):
        if tag not in REFERENCE_TAGS:
            return
        values = dict(attrs)
        for attribute in ('href', 'src', 'action'):
            if values.get(attribute):
                self.items.append((tag, attribute, values[attribute]))
        if values.get('srcset'):
            for candidate in values['srcset'].split(','):
                url = candidate.strip().split()[0] if candidate.strip() else ''
                if url:
                    self.items.append((tag, 'srcset', url))


def local_target(file, url):
    parsed = urlsplit(url)
    if parsed.scheme.lower() in SKIP_SCHEMES or parsed.netloc:
        return None, 'external'
    if not parsed.path:
        return None, 'fragment/query'
    if parsed.path.startswith('/') and not (parsed.path == '/' and parsed.fragment == 'contact'):
        return None, 'root-relative'
    target = ROOT if parsed.path == '/' else (file.parent / unquote(parsed.path)).resolve()
    try:
        target.relative_to(ROOT)
    except ValueError:
        return None, 'outside-root'
    candidates = [target]
    if parsed.path.endswith('/'):
        candidates = [target / 'index.html']
    elif not target.suffix:
        candidates = [target, target / 'index.html', target.with_suffix('.html')]
    return candidates, None


def main():
    errors = []
    files = sorted(path for path in ROOT.rglob('*.html')
                   if not any(part in {'node_modules', '.git', 'reports'} for part in path.parts))
    references = 0
    for file in files:
        parser = References()
        parser.feed(file.read_text())
        for tag, attribute, url in parser.items:
            references += 1
            target, reason = local_target(file, url)
            if reason == 'external' or reason == 'fragment/query':
                continue
            if reason:
                errors.append(f'{file.relative_to(ROOT)}: {tag}[{attribute}]={url} ({reason})')
                continue
            if not any(candidate.exists() for candidate in target):
                errors.append(f'{file.relative_to(ROOT)}: {tag}[{attribute}]={url} (missing {target.relative_to(ROOT)})')

    css_references = 0
    for file in sorted((ROOT / 'assets/css').glob('*.css')):
        for url in re.findall(r'url\(["\']?([^"\')]+)', file.read_text()):
            url = url.strip()
            if not url or url.startswith(('#', 'data:', 'http:', 'https:', '//')):
                continue
            css_references += 1
            target, reason = local_target(file, url)
            if reason:
                errors.append(f'{file.relative_to(ROOT)}: CSS url={url} ({reason})')
            elif not any(candidate.exists() for candidate in target):
                errors.append(f'{file.relative_to(ROOT)}: CSS url={url} (missing)')
    if errors:
        raise SystemExit('\n'.join(errors))
    print(f'Static assets passed for {len(files)} HTML files, {references} HTML references and {css_references} CSS URLs.')


if __name__ == '__main__':
    main()
