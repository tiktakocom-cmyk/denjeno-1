#!/usr/bin/env python3
"""One renderer for magazine article preview and publication.

Preview:  python3 scripts/render-magazine-preview.py <content.json> [--name slug]
Publish:  python3 scripts/render-magazine-preview.py <content.json> --publish [--write|--check]
Hash:     python3 scripts/render-magazine-preview.py <content.json> --hash

Preview and final share the same body HTML; they differ only in robots
meta, canonical and publication metadata/schema. Publish builds and
validates everything in memory first, writes only review-ready files in
the working branch, and never commits, pushes or deploys. Dates come
from recorded published_at/modified_at, never from run time, so a
second publish run with the same input produces no diff.
"""
import argparse
from datetime import datetime
from html import escape
import hashlib
import json
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import re
import sys
from string import Template

ROOT = Path(__file__).resolve().parents[1]
TEMPLATES = ROOT / 'magazine/templates'
ORIGIN = 'https://www.denjeno.com'
SLUG_RE = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')
# Meaningful content fields covered by content_hash. Template, sidebar or
# shared CSS changes are not in here, so they never advance modified_at.
HASH_FIELDS = ('slug', 'title', 'seo_title', 'description', 'category',
               'reading_time', 'author_id', 'intro', 'cover', 'sections',
               'related', 'speakable_intro_index')
BLOCK_TYPES = {'text', 'figure', 'table', 'tip', 'checklist', 'faq', 'video',
               'article_link', 'verdict', 'quote', 'copyable', 'cta'}


JALALI_MONTHS = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند']
PERSIAN_DIGITS = str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹')


def gregorian_to_jalali(year, month, day):
    """Small dependency-free conversion for the dates used by the templates."""
    gregorian_months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    jalali_months = [31] * 6 + [30] * 5 + [29]
    gy, gm = year - 1600, month - 1
    days = (365 * gy + (gy + 3) // 4 - (gy + 99) // 100
            + (gy + 399) // 400 + day - 1 - 79 + sum(gregorian_months[:gm]))
    if gm > 1 and ((gy % 4 == 0 and gy % 100 != 0) or gy % 400 == 0):
        days += 1
    cycles, days = divmod(days, 12053)
    jy = 979 + 33 * cycles + 4 * (days // 1461)
    days %= 1461
    if days >= 366:
        days -= 1
        jy += days // 365
        days %= 365
    for index in range(11):
        if days < jalali_months[index]:
            index -= 1
            break
        days -= jalali_months[index]
    return jy, index + 2, days + 1

def jalali_label(value):
    parsed = datetime.fromisoformat(value)
    year, month, day = gregorian_to_jalali(parsed.year, parsed.month, parsed.day)
    return f'{day} {JALALI_MONTHS[month - 1]} {year}'.translate(PERSIAN_DIGITS)


def visible_dates(data):
    if not data.get('published_at'):
        return ''
    published, modified = data['published_at'], data['modified_at']
    if published[:10] == modified[:10]:
        return (f'<time data-editorial-date="published modified" datetime="{published[:10]}">'
                f'انتشار و آخرین ویرایش: {jalali_label(published)}</time>')
    return (f'<time data-editorial-date="published" datetime="{published[:10]}">انتشار: {jalali_label(published)}</time>'
            f' · <time data-editorial-date="modified" datetime="{modified[:10]}">به‌روزرسانی: {jalali_label(modified)}</time>')


def content_hash(data):
    payload = {field: data.get(field) for field in HASH_FIELDS}
    canonical = json.dumps(payload, ensure_ascii=False, sort_keys=True,
                           separators=(',', ':'))
    return hashlib.sha256(canonical.encode('utf-8')).hexdigest()


def load_authors():
    return json.loads((TEMPLATES / 'authors.json').read_text())


def resolve_author(data):
    """author_id is the managed reference; legacy name lookup is preview-only."""
    authors = load_authors()
    author_id = data.get('author_id')
    if author_id is None and data.get('author'):
        matches = [key for key, value in authors.items()
                   if value.get('name') == data['author']]
        author_id = matches[0] if len(matches) == 1 else None
    if author_id is None:
        author_id = 'hamed-bogheyri'
    if author_id not in authors:
        raise ValueError(f'author_id not in registry: {author_id!r}')
    return author_id, authors[author_id]


def asset(path, kind):
    if not re.fullmatch(rf'{kind}/[\w.-]+', path) or not (ROOT / path).is_file():
        raise ValueError(f'Unknown {kind} asset: {path}')
    return '../../' + escape(path, quote=True)


def picture(item, priority=False):
    width, height = item['width'], item['height']
    if any(type(n) is not int or n <= 0 for n in (width, height)):
        raise ValueError('Image dimensions must be positive integers')
    loading = ('fetchpriority="high" decoding="async"' if priority
               else 'loading="lazy" decoding="async"')
    return f'<img class="block w-full h-auto rounded-xl" src="{asset(item["src"], "images")}" width="{width}" height="{height}" {loading} alt="{escape(item["alt"])}">'


def block(item):
    kind = item['type']
    if kind not in BLOCK_TYPES:
        raise ValueError(f'Unknown block type: {kind}')
    if kind == 'text':
        return f'<p class="text-light-on-surface-variant text-pretty">{escape(item["text"])}</p>'
    if kind == 'article_link':
        slug = item['slug']
        if not SLUG_RE.fullmatch(slug) or not (ROOT / 'magazine' / slug / 'index.html').is_file():
            raise ValueError('Article link must target an existing magazine article')
        return f'<p><a class="underline" href="../../magazine/{slug}/">{escape(item["text"])}</a></p>'
    if kind == 'figure':
        caption = f'<figcaption>{escape(item["caption"])}</figcaption>' if item.get('caption') else ''
        return f'<figure>{picture(item)}{caption}</figure>'
    if kind == 'tip':
        heading = escape(item.get('heading', 'نکتهٔ کارگاهی'))
        return f'''<aside class="editorial-tip bg-light-secondary-container/25 border-2 border-light-secondary/40 rounded-xl p-gutter-lg flex flex-col sm:flex-row items-start sm:items-center gap-gutter-md">
          <img src="{asset('images/cabinet-measurement-osta.webp', 'images')}" width="320" height="239" loading="lazy" decoding="async" alt="تصویرسازی اوستا اِدِر و شاگردش در کارگاه نجاری" class="w-16 h-16 rounded-xl object-cover border border-light-outline shrink-0">
          <div class="flex flex-col gap-1"><div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-light-primary/10 text-light-primary border border-light-primary/20 font-label text-label-sm">حرف اوستا</span>
            <span class="font-title text-title-md text-light-on-surface">{heading}</span>
          </div><p class="font-body text-body-md text-light-on-surface-variant leading-relaxed">{escape(item['text'])}</p></div>
        </aside>'''
    if kind == 'checklist':
        return '<ol class="mag-checklist list-decimal pr-6 flex flex-col gap-2 text-light-on-surface-variant">' + ''.join(f'<li>{escape(text)}</li>' for text in item['items']) + '</ol>'
    if kind == 'faq':
        return ''.join(f'<details class="rounded-xl border border-light-outline-variant p-gutter-md"><summary>{escape(q)}</summary><p>{escape(a)}</p></details>' for q, a in item['items'])
    if kind == 'table':
        headers = item['headers']
        if not headers or any(len(row) != len(headers) for row in item['rows']):
            raise ValueError('Table rows must match the header columns')
        total = item.get('total_row')
        if total is not None and not (type(total) is int and 0 <= total < len(item['rows'])):
            raise ValueError('total_row must index a table row')
        caption = escape(item['caption'])
        cell_class = 'class="px-gutter-md py-3"'
        head = ''.join(f'<th scope="col" {cell_class}>{escape(cell)}</th>' for cell in headers)
        rows = ''.join(
            f'<tr{" class=\"mag-total-row\"" if n == total else ""}><th scope="row" {cell_class}>{escape(row[0])}</th>'
            + ''.join(f'<td {cell_class}>{escape(cell)}</td>' for cell in row[1:]) + '</tr>'
            for n, row in enumerate(item['rows']))
        return f'''<div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
          <div class="overflow-x-auto"><table class="editorial-table w-full text-right border-collapse font-body text-body-md">
            <caption class="px-gutter-md py-3 bg-light-surface-container font-title text-title-md border-b border-light-outline-variant">{caption}</caption><thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>{head}</tr></thead>
            <tbody class="divide-y divide-light-outline-variant text-light-on-surface-variant">{rows}</tbody>
          </table></div></div>'''
    if kind == 'video':
        src = asset(item['src'], 'videos')
        poster = asset(item['poster'], 'images')
        return f'<div class="mx-auto w-full max-w-sm"><video class="block w-full h-auto rounded-xl" controls playsinline preload="none" poster="{poster}" aria-label="{escape(item["label"])}"><source src="{src}" type="video/mp4"></video><a class="inline-link" href="{src}">باز کردن فایل ویدیو</a></div>'
    if kind == 'verdict':
        heading = escape(item.get('heading', 'نتیجه'))
        return f'''<aside class="mag-verdict bg-light-primary/5 border-2 border-light-primary/30 rounded-xl p-gutter-lg flex flex-col gap-2">
          <span class="font-label text-label-sm text-light-primary">{heading}</span>
          <p class="font-title text-title-lg text-light-on-surface text-pretty">{escape(item['text'])}</p>
        </aside>'''
    if kind == 'quote':
        speaker = escape(item['speaker'])
        role = f'، {escape(item["role"])}' if item.get('role') else ''
        return f'''<blockquote class="border-r-4 border-light-secondary pr-gutter-md flex flex-col gap-2">
          <p class="font-body text-body-lg text-light-on-surface text-pretty">{escape(item['text'])}</p>
          <footer class="font-label text-label-md text-light-on-surface-variant">{speaker}{role}</footer>
        </blockquote>'''
    if kind == 'copyable':
        heading = escape(item.get('heading', 'متن آمادهٔ کپی'))
        return f'''<div class="mag-copyable bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <span class="font-label text-label-sm text-light-secondary">{heading}</span>
          <p class="font-body text-body-md text-light-on-surface-variant leading-relaxed whitespace-pre-line">{escape(item['text'])}</p>
        </div>'''
    if kind == 'cta':
        href = item['href']
        if not (href.startswith('../../') or href.startswith(ORIGIN + '/')):
            raise ValueError('cta href must be an internal path or denjeno.com URL')
        text = f'<p class="font-body text-body-md text-light-on-surface-variant">{escape(item["text"])}</p>' if item.get('text') else ''
        return f'''<aside class="bg-light-surface-container-lowest border border-light-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <h3 class="font-title text-title-lg text-light-on-surface text-balance">{escape(item['heading'])}</h3>{text}
          <a href="{escape(href, quote=True)}" class="inline-flex items-center justify-center gap-2 rounded-full px-gutter-md py-3 bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors">{escape(item['label'])}</a>
        </aside>'''
    raise ValueError(f'Unknown block type: {kind}')


def validate_managed(data):
    """Schema for magazine/content/<slug>.json managed articles."""
    for field in ('slug', 'status', 'title', 'seo_title', 'description',
                  'category', 'reading_time', 'author_id', 'intro', 'cover',
                  'sections', 'published_at', 'modified_at', 'content_hash'):
        if not data.get(field):
            raise ValueError(f'managed article missing {field}')
    if not SLUG_RE.fullmatch(data['slug']):
        raise ValueError('slug must be a lowercase slug')
    if data['status'] not in ('draft', 'published', 'render-test'):
        raise ValueError(f"unknown status {data['status']!r}")
    if data.get('author'):
        raise ValueError('managed article must use author_id, not author')
    resolve_author(data)
    for field in ('published_at', 'modified_at'):
        try:
            parsed = datetime.fromisoformat(data[field])
        except ValueError:
            raise ValueError(f'invalid {field}: {data[field]!r}')
        if parsed.tzinfo is None:
            raise ValueError(f'{field} must carry a timezone')
    if datetime.fromisoformat(data['modified_at']) < datetime.fromisoformat(data['published_at']):
        raise ValueError('modified_at precedes published_at')
    # A hash change requires an explicitly recorded modified_at: the hash
    # proves content changed, the recorded date says when. Never derive
    # the date from the hash or from run time.
    if data['content_hash'] != content_hash(data):
        raise ValueError('content_hash mismatch: content changed; update '
                         'modified_at deliberately and refresh content_hash '
                         'with --hash')


def faq_items(data):
    items = []
    for section in data['sections']:
        for item in section['blocks']:
            if item['type'] == 'faq':
                items.extend(item['items'])
    return items


def publication_meta(data, author):
    slug = data['slug']
    url = f'{ORIGIN}/magazine/{slug}/'
    cover = data['cover']
    image = f"{ORIGIN}/{cover['src']}"
    og_image = f"{ORIGIN}/{cover.get('og_src', cover['src'])}"
    og_w = cover.get('og_width', cover['width'])
    og_h = cover.get('og_height', cover['height'])
    author_url = f"{ORIGIN}/about/#person-{data['author_id']}"
    graph = [
        {'@type': 'Organization', '@id': f'{ORIGIN}/#organization',
         'name': 'دنج نو', 'alternateName': ['دنجنو', 'Denjeno'],
         'url': f'{ORIGIN}/',
         'logo': {'@type': 'ImageObject', '@id': f'{ORIGIN}/#logo',
                  'url': f'{ORIGIN}/images/denjeno-logo-512-green-gold.png',
                  'width': 512, 'height': 512, 'caption': 'لوگوی دنج نو'}},
        {'@type': 'WebSite', '@id': f'{ORIGIN}/#website', 'name': 'دنج نو',
         'url': f'{ORIGIN}/', 'inLanguage': 'fa-IR'},
        {'@type': 'BlogPosting', '@id': f'{url}#article',
         'headline': data['title'], 'alternativeHeadline': data['seo_title'],
         'description': data['description'], 'articleSection': data['category'],
         'inLanguage': 'fa-IR', 'url': url,
         'datePublished': data['published_at'],
         'dateModified': data['modified_at'],
         'author': {'@type': 'Person', '@id': author_url,
                    'name': author['name'], 'url': author_url},
         'publisher': {'@id': f'{ORIGIN}/#organization'},
         'image': {'@type': 'ImageObject', 'url': og_image,
                   'width': og_w, 'height': og_h,
                   'caption': cover['alt']},
         'mainEntityOfPage': url},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'خانه',
             'item': f'{ORIGIN}/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'مجله',
             'item': f'{ORIGIN}/magazine/'},
            {'@type': 'ListItem', 'position': 3, 'name': data['title'],
             'item': url}]},
    ]
    if data.get('speakable_intro_index') is not None:
        graph[2]['speakable'] = {'@type': 'SpeakableSpecification',
                                 'cssSelector': ['#article-summary']}
    faqs = faq_items(data)
    if faqs:
        graph.append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q,
             'acceptedAnswer': {'@type': 'Answer', 'text': a}}
            for q, a in faqs]})
    schema = json.dumps({'@context': 'https://schema.org', '@graph': graph},
                        ensure_ascii=False, indent=2)
    lines = [
        f'<link rel="canonical" href="{url}">',
        f'<link rel="alternate" hreflang="fa-IR" href="{url}">',
        f'<link rel="alternate" hreflang="x-default" href="{url}">',
        f'<link rel="alternate" type="application/rss+xml" href="{ORIGIN}/feed.xml" title="مجله دنج نو">',
        '<meta property="og:locale" content="fa_IR">',
        '<meta property="og:type" content="article">',
        '<meta property="og:site_name" content="دنج نو">',
        f'<meta property="og:title" content="{escape(data["seo_title"], quote=True)}">',
        f'<meta property="og:description" content="{escape(data["description"], quote=True)}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:image" content="{og_image}">',
        f'<meta property="og:image:alt" content="{escape(cover["alt"], quote=True)}">',
        f'<meta property="og:image:width" content="{og_w}">',
        f'<meta property="og:image:height" content="{og_h}">',
        f'<meta property="article:published_time" content="{data["published_at"]}">',
        f'<meta property="article:modified_time" content="{data["modified_at"]}">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{escape(data["seo_title"], quote=True)}">',
        f'<meta name="twitter:description" content="{escape(data["description"], quote=True)}">',
        f'<meta name="twitter:image" content="{og_image}">',
        f'<meta name="twitter:image:alt" content="{escape(cover["alt"], quote=True)}">',
        '<script type="application/ld+json">', schema, '</script>',
    ]
    return '\n'.join(lines)


def render(data, mode='preview'):
    if mode not in ('preview', 'publish'):
        raise ValueError(f'unknown render mode {mode!r}')
    managed = 'status' in data or 'slug' in data
    if managed:
        validate_managed(data)
    if mode == 'publish' and not managed:
        raise ValueError('publish requires a managed article source')
    _, author = resolve_author(data)
    author_name = author['name']
    title = escape(data['title'])
    sections = data['sections']
    if not sections:
        raise ValueError('At least one section is required')
    toc, body = [], []
    for n, section in enumerate(sections, 1):
        heading = escape(section['title'])
        toc.append(f'<a class="px-gutter-sm py-2 rounded-lg hover:bg-light-surface-container" href="#sec-{n}">{heading}</a>')
        content = '\n'.join(block(item) for item in section['blocks'])
        body.append(f'<section id="sec-{n}" class="flex flex-col gap-gutter-md pt-gutter-lg border-t border-light-outline-variant"><h2 class="font-headline text-headline-md">{heading}</h2>{content}</section>')
    summary_index = data.get('speakable_intro_index')
    if summary_index is not None and (type(summary_index) is not int or not 0 <= summary_index < len(data['intro'])):
        raise ValueError('Speakable intro index must point to an intro paragraph')
    intro = ''.join(
        f'<p{anchor} class="font-body text-body-lg text-light-on-surface-variant max-w-3xl">{escape(text)}</p>'
        for n, text in enumerate(data['intro'])
        for anchor in (' id="article-summary"' if n == summary_index else '',)
    )
    related = []
    for item in data.get('related', []):
        slug = item['slug']
        if not SLUG_RE.fullmatch(slug) or not (ROOT / 'magazine' / slug / 'index.html').is_file():
            raise ValueError(f'Unknown related article: {slug}')
        related.append(f'''<a class="bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors" href="../../magazine/{slug}/">
          <h3 class="font-title text-title-lg text-light-on-surface">{escape(item['title'])}</h3><span class="font-label text-label-lg text-light-primary">خواندن مقاله ←</span></a>''')
    related_section = f'''<section class="py-12 md:py-section border-t border-light-outline-variant bg-light-surface-container-low" aria-labelledby="mag-related-title">
      <div class="max-w-[1200px] mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
        <h2 id="mag-related-title" class="font-headline text-headline-md text-light-on-surface">ادامه مسیر در مجله دنجِ نو</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">{''.join(related)}</div>
      </div></section>''' if related else ''
    main = Template((TEMPLATES / 'article-main.html.in').read_text()).substitute(
        title=title, category=escape(data['category']), reading_time=escape(data['reading_time']),
        intro=intro, cover=picture(data['cover'], priority=True),
        visible_dates=visible_dates(data), cover_caption=(f'<figcaption>{escape(data["cover"]["caption"])}</figcaption>' if data['cover'].get('caption') else ''), toc='\n'.join(toc), body='\n'.join(body), related=related_section, author_name=escape(author_name), author_role=escape(author['role']),
        author_url=escape(author['href']), author_image=asset(author['image'], 'images'),
        author_width=int(author['width']), author_height=int(author['height']),
    )
    spec = spec_from_file_location('shared_footer', ROOT / 'scripts/sync-footer.py')
    footer_module = module_from_spec(spec)
    spec.loader.exec_module(footer_module)
    footer, = footer_module.FOOTER.findall((ROOT / 'index.html').read_text())
    footer_data = json.loads((ROOT / 'data/footer.json').read_text())
    footer = footer_module.render(footer, Path('magazine/preview/index.html'), main, footer_data)
    if mode == 'publish':
        robots = '<meta name="robots" content="index, follow, max-image-preview:large">'
        meta = publication_meta(data, author)
        page_title = escape(data['seo_title'])
    else:
        robots = '<meta name="robots" content="noindex, nofollow">'
        meta = ''
        page_title = escape(data['seo_title']) if data.get('seo_title') else f'{title} | پیش‌نمایش دنج نو'
    return Template((TEMPLATES / 'article-page.html.in').read_text()).substitute(
        page_title=page_title,
        robots_meta=robots,
        description_meta=f'<meta name="description" content="{escape(data["description"], quote=True)}">' if data.get('description') else '',
        publication_meta=meta,
        header=(TEMPLATES / 'article-header.html.in').read_text(), main=main, footer=footer,
    )


def publish(data, write=False):
    """Build final HTML in memory; write only when asked and valid."""
    validate_managed(data)
    if data['status'] != 'published':
        raise ValueError(f"refusing to publish status {data['status']!r}; "
                         'draft/render-test never enter public outputs')
    inventory = json.loads((ROOT / 'data/magazine-inventory.json').read_text())
    if any(a['slug'] == data['slug'] for a in inventory['articles']):
        raise ValueError(f"duplicate slug {data['slug']}: already a legacy article")
    output = render(data, mode='publish')
    # Validate the built page before touching disk.
    for needle in (f'rel="canonical" href="{ORIGIN}/magazine/{data["slug"]}/"',
                   '"@type": "BlogPosting"', escape(data['title'])):
        if needle not in output:
            raise ValueError(f'publish validation failed: missing {needle}')
    destination = ROOT / 'magazine' / data['slug'] / 'index.html'
    changed = not destination.is_file() or destination.read_text() != output
    if write and changed:
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(output)
    return destination, changed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('content', type=Path)
    parser.add_argument('--name', default='magazine-article-preview')
    parser.add_argument('--publish', action='store_true',
                        help='Render final article HTML instead of preview.')
    parser.add_argument('--write', action='store_true',
                        help='With --publish, write the review-ready file.')
    parser.add_argument('--check', action='store_true',
                        help='With --publish, fail if the file on disk differs.')
    parser.add_argument('--hash', action='store_true',
                        help='Print the content_hash for this source.')
    args = parser.parse_args()
    if not SLUG_RE.fullmatch(args.name):
        parser.error('--name must be a lowercase slug')
    try:
        data = json.loads(args.content.read_text())
        if args.hash:
            print(content_hash(data))
            return 0
        if args.publish:
            destination, changed = publish(data, write=args.write)
            rel = destination.relative_to(ROOT)
            if args.check and changed:
                print(f'{rel} differs from generated output', file=sys.stderr)
                return 1
            print(f"{rel}: {'updated' if changed and args.write else 'changed (not written)' if changed else 'already current'}")
            return 0
        output = render(data, mode='preview')
        destination = ROOT / '.arena' / args.name / 'index.html'
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(output)
    except (TypeError, KeyError, ValueError, OSError) as error:
        parser.error(str(error))
    print(destination.relative_to(ROOT))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
