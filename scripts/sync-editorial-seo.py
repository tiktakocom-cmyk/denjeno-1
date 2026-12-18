#!/usr/bin/env python3
"""Check editorial SEO, or write sitemap dates from their documented sources."""
import argparse
from datetime import date, datetime
import html
import json
from pathlib import Path
import re
from urllib.parse import urljoin
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://www.denjeno.com/'
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}


def schema_nodes(markup):
    for payload in re.findall(r'<script\b[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', markup, re.S):
        data = json.loads(payload)
        yield from data.get('@graph', [data]) if isinstance(data, dict) else data


def iso_day(value):
    return date.fromisoformat(value[:10]).isoformat()


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--write-sitemap', action='store_true', help='Only update lastmod values, never article dates.')
    write = args.parse_args().write_sitemap
    files = [ROOT / 'index.html', ROOT / 'about/index.html', ROOT / 'portfolio/index.html', ROOT / 'services/index.html', ROOT / 'magazine/index.html',
             *sorted((ROOT / 'magazine').glob('*/index.html'))]
    dates = json.loads((ROOT / 'scripts/editorial-page-dates.json').read_text())
    errors = []
    for file in files:
        path = file.parent.relative_to(ROOT).as_posix()
        canonical = ORIGIN if path == '.' else ORIGIN + path + '/'
        markup = file.read_text()
        actual = re.search(r'<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"', markup)
        if not actual or actual[1] != canonical:
            errors.append(f'{path}: canonical must be {canonical}')
        nodes = list(schema_nodes(markup))
        if not nodes:
            errors.append(f'{path}: JSON-LD is missing')
        if not path.startswith('magazine/'):
            if canonical not in dates:
                errors.append(f'{path}: missing editorial page date')
            continue
        posts = [node for node in nodes if node.get('@type') == 'BlogPosting']
        breadcrumbs = [node for node in nodes if node.get('@type') == 'BreadcrumbList']
        if len(posts) != 1 or len(breadcrumbs) != 1:
            errors.append(f'{path}: expected one BlogPosting and one BreadcrumbList')
        if len(posts) != 1:
            continue
        post = posts[0]
        try:
            timestamps = [post[key] for key in ('datePublished', 'dateModified')]
            if any('T' not in value or datetime.fromisoformat(value.replace('Z', '+00:00')).utcoffset() is None
                   for value in timestamps):
                raise ValueError('missing time or timezone')
        except (KeyError, TypeError, ValueError):
            errors.append(f'{path}: BlogPosting dates must be ISO 8601 timestamps with a timezone')
            continue
        published, modified = (iso_day(post[key]) for key in ('datePublished', 'dateModified'))
        if modified < published:
            errors.append(f'{path}: dateModified precedes publication')
        for tag, expected in [('published', published), ('modified', modified)]:
            og = re.search(fr'<meta\b[^>]*property="article:{tag}_time"[^>]*content="([^"]+)"', markup)
            if og and iso_day(og[1]) != expected:
                errors.append(f'{path}: article:{tag}_time differs from BlogPosting')
        dates[canonical] = modified
        if path.endswith('/pencil-behind-ear-cabinet-industry') and len(breadcrumbs) == 1:
            nav = re.search(r'<nav\b[^>]*aria-label="مسیر راهنما"[^>]*>(.*?)</nav>', markup, re.S)[1]
            items = [(html.unescape(label.strip()), urljoin(canonical, href))
                     for href, label in re.findall(r'<a\b[^>]*href="([^"]+)"[^>]*>([^<]+)</a>', nav)]
            labels = re.findall(r'<span\b[^>]*>([^<]+)</span>', nav)
            items.append((html.unescape(labels[-1].strip()), canonical))
            actual_items = [(item['name'], item['item']) for item in breadcrumbs[0]['itemListElement']]
            if actual_items != items:
                errors.append(f'{path}: BreadcrumbList differs from the visible navigation')
    sitemap = ROOT / 'sitemap.xml'
    text = original = sitemap.read_text()
    rows = ET.fromstring(text).findall('s:url', NS)
    seen = [row.findtext('s:loc', namespaces=NS) for row in rows]
    if len(seen) != len(set(seen)):
        errors.append('sitemap: duplicate URLs')
    by_url = {row.findtext('s:loc', namespaces=NS): row.findtext('s:lastmod', namespaces=NS) for row in rows}
    for url, expected in dates.items():
        if url not in by_url:
            errors.append(f'{url}: missing from sitemap')
            continue
        if by_url[url] == expected:
            continue
        if write:
            pattern = fr'(<loc>{re.escape(url)}</loc>\s*)<lastmod>[^<]+</lastmod>'
            text, n = re.subn(pattern, lambda m: m[1] + f'<lastmod>{expected}</lastmod>', text)
            if n != 1:
                errors.append(f'{url}: cannot replace one existing lastmod')
        else:
            errors.append(f'{url}: sitemap lastmod {by_url[url]} should be {expected}')
    if errors:
        raise SystemExit('\n'.join(errors))
    if text != original:
        sitemap.write_text(text)
    print(f'Editorial SEO passed for {len(files)} pages.')


if __name__ == '__main__':
    main()
