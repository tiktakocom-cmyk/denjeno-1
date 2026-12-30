#!/usr/bin/env python3
"""Validate the static browser-redirect aliases without following them."""
from html.parser import HTMLParser
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
EXPECTED_ALIASES = {
    'about.html',
    'journal.html',
    'projects.html',
    'services.html',
    'post/cabinet-contract-checklist.html',
    'post/cabinet-material-guide.html',
    'post/cabinet-membrane-vs-highgloss.html',
    'post/closet-vs-wardrobe.html',
    'post/iranian-home-modern-kitchen.html',
    'post/small-kitchen-design.html',
    'magazine/air-fryer-cabinetry.html',
    'magazine/colour-matching.html',
    'magazine/concealed-ac-joinery.html',
    'magazine/ducted-vs-recirculating-hood.html',
    'magazine/kitchen-colour-trends.html',
    'magazine/kitchen-worktop-height.html',
    'magazine/round-tablecloth-shape.html',
    'magazine/wall-cabinet-height.html',
    'magazine/modern-cabinet-design/index.html',
    'magazine/cabinet-contract-checklist/index.html',
    'magazine/air-fryer-cabinet-design/index.html',
    'magazine/wall-cabinet-design/index.html',
    'magazine/round-cabinet-design/index.html',
}


class RedirectParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonical = []
        self.refresh = []
        self.links = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == 'link' and values.get('rel') == 'canonical':
            self.canonical.append(values.get('href', ''))
        if tag == 'meta' and values.get('http-equiv', '').lower() == 'refresh':
            self.refresh.append(values.get('content', ''))
        if tag == 'a' and values.get('href'):
            self.links.append(values['href'])


def destination_exists(target):
    parsed = urlsplit(target)
    if parsed.scheme != 'https' or parsed.netloc != 'www.denjeno.com':
        return False
    path = unquote(parsed.path).lstrip('/')
    destination = ROOT / path
    if parsed.path.endswith('/'):
        destination = destination / 'index.html'
    elif not destination.suffix:
        destination = destination / 'index.html'
    return destination.is_file()


def main():
    aliases = {
        path.relative_to(ROOT).as_posix(): path
        for path in ROOT.rglob('*.html')
        if 'post' in path.relative_to(ROOT).parts
        or path.parent == ROOT and path.name in {'about.html', 'journal.html', 'projects.html', 'services.html'}
        or path.parent == ROOT / 'magazine' and path.name != 'index.html'
        or path.parent.parent == ROOT / 'magazine' and path.name == 'index.html' and 'http-equiv="refresh"' in path.read_text()
    }
    missing = EXPECTED_ALIASES - aliases.keys()
    if missing:
        raise SystemExit('Missing expected redirect aliases: ' + ', '.join(sorted(missing)))

    sitemap = {
        element.text
        for element in ET.parse(ROOT / 'sitemap.xml').getroot().iter()
        if element.tag.endswith('loc')
    }
    errors = []
    for name, path in sorted(aliases.items()):
        text = path.read_text()
        parser = RedirectParser()
        parser.feed(text)
        if len(parser.canonical) != 1:
            errors.append(f'{name}: expected one canonical, got {len(parser.canonical)}')
            continue
        target = parser.canonical[0]
        if parser.refresh != [f'0; url={target}']:
            errors.append(f'{name}: meta refresh does not match canonical')
        scripts = re.findall(r'window\.location\.replace\(\s*([\'\"])(.*?)\1', text)
        if [value for _, value in scripts] != [target]:
            errors.append(f'{name}: JavaScript destination does not match canonical')
        if 'window.location.search' not in text or 'window.location.hash' not in text:
            errors.append(f'{name}: query/hash preservation is missing')
        if target not in parser.links:
            errors.append(f'{name}: fallback link does not match canonical')
        if not destination_exists(target):
            errors.append(f'{name}: local destination is missing for {target}')
        if target not in sitemap:
            errors.append(f'{name}: destination is absent from sitemap: {target}')

    if errors:
        raise SystemExit('\n'.join(errors))
    print(f'Redirect aliases passed for {len(aliases)} sources; canonical, refresh, JavaScript, fallback, destination and sitemap checks passed.')


if __name__ == '__main__':
    main()
