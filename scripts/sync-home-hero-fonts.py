#!/usr/bin/env python3
"""Regenerate the scoped mobile hero font subsets from existing WOFF2 source fonts."""
import argparse
import base64
from io import BytesIO
from pathlib import Path
import re

from bs4 import BeautifulSoup
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
START = '  <!-- home-hero-fonts:begin (generated; see scripts/sync-home-hero-fonts.py) -->'
END = '  <!-- home-hero-fonts:end -->'
BODY = r'div.lg\:col-span-6:first-child .font-label'
FACES = [
    ('Home Hero Display', '400', 'h1', ['lalezar-arabic-400-normal', 'lalezar-latin-400-normal']),
    ('Home Hero Body', '100 900', BODY, ['vazirmatn-arabic-wght-normal', 'vazirmatn-latin-wght-normal']),
]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--write', action='store_true')
    mode.add_argument('--check', action='store_true')
    args = parser.parse_args()
    homepage = ROOT / 'index.html'
    original = homepage.read_text()
    hero = BeautifulSoup(original, 'html.parser').select_one('.home-yalda-hero')
    if hero is None:
        raise SystemExit('Homepage hero not found')
    for icon in hero.select('[aria-hidden=true]'):
        icon.decompose()
    css, links, generated = [], [], {}
    for family, weight, selectors, files in FACES:
        text = ' '.join(node.get_text(' ', strip=True) for node in hero.select(selectors))
        if not text:
            raise SystemExit(f'No hero text for {selectors}')
        covered = set()
        for name in files:
            f = TTFont(ROOT / 'assets/fonts' / f'{name}.woff2', recalcTimestamp=False)
            points = sorted((set(f.getBestCmap()) & set(map(ord, text))) - covered)
            covered.update(points)
            if not points:
                continue
            builder = subset.Subsetter()
            builder.populate(unicodes=points)
            builder.subset(f)
            output = BytesIO()
            f.save(output)
            asset = f'assets/fonts/home-hero-{name}.woff2'
            data = output.getvalue()
            if '-latin-' in name:
                asset = 'data:font/woff2;base64,' + base64.b64encode(data).decode('ascii')
            else:
                generated[ROOT / asset] = data
                links.append(f'<link rel="preload" href="{asset}" as="font" type="font/woff2" '
                             'crossorigin fetchpriority="low" media="(max-width: 639px)">')
            coverage = ','.join(f'U+{p:X}' for p in points)
            css.append(f'@font-face{{font-family:"{family}";font-display:swap;font-weight:{weight};'
                       f'src:url({asset}) format("woff2");unicode-range:{coverage}}}')
    css.extend([
        '.home-editorial .home-yalda-hero h1{font-family:"Home Hero Display",Lalezar,Estedad,Vazirmatn,sans-serif}',
        f'.home-yalda-hero {BODY}{{font-family:"Home Hero Body",Vazirmatn,sans-serif}}',
    ])
    block = '\n'.join([START, *(f'  {link}' for link in links), '  <style media="(max-width: 639px)">',
                       *(f'  {rule}' for rule in css), '  </style>', END])
    pattern = re.escape(START) + '.*?' + re.escape(END)
    proposed, hits = re.subn(pattern, lambda _: block, original, flags=re.S)
    if hits != 1:
        raise SystemExit('Expected exactly one generated font block in index.html')
    if args.write:
        homepage.write_text(proposed)
        for path, data in generated.items():
            path.write_bytes(data)
    elif proposed != original or any(not path.is_file() or path.read_bytes() != data
                                     for path, data in generated.items()):
        raise SystemExit('Home hero subsets are out of sync; run with --write')
    print(f'{len(generated)} hero subsets, {sum(map(len, generated.values())):,} bytes total')


if __name__ == '__main__':
    main()
