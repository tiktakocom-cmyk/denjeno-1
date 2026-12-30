#!/usr/bin/env python3
"""Render a non-indexable editorial preview from structured content, never deploy."""
import argparse
from html import escape
import json
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import re
from string import Template

ROOT = Path(__file__).resolve().parents[1]
TEMPLATES = ROOT / 'magazine/templates'


def asset(path, kind):
    if not re.fullmatch(rf'{kind}/[\w.-]+', path) or not (ROOT / path).is_file():
        raise ValueError(f'Unknown {kind} asset: {path}')
    return '../../' + escape(path, quote=True)


def picture(item):
    width, height = item['width'], item['height']
    if any(type(n) is not int or n <= 0 for n in (width, height)):
        raise ValueError('Image dimensions must be positive integers')
    return f'<img class="block w-full h-auto rounded-xl" src="{asset(item["src"], "images")}" width="{width}" height="{height}" alt="{escape(item["alt"])}">'


def block(item):
    kind = item['type']
    if kind == 'text':
        return f'<p class="text-light-on-surface-variant text-pretty">{escape(item["text"])}</p>'
    if kind == 'article_link':
        slug = item['slug']
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', slug) or not (ROOT / 'magazine' / slug / 'index.html').is_file():
            raise ValueError('Article link must target an existing magazine article')
        return f'<p><a class="underline" href="../../magazine/{slug}/">{escape(item["text"])}</a></p>'
    if kind == 'figure':
        return f'<figure>{picture(item)}<figcaption>{escape(item["caption"])}</figcaption></figure>'
    if kind == 'tip':
        heading = escape(item.get('heading', 'نکتهٔ کارگاهی'))
        return f'''<aside class="editorial-tip bg-light-secondary-container/25 border-2 border-light-secondary/40 rounded-xl p-gutter-lg flex flex-col sm:flex-row items-start sm:items-center gap-gutter-md">
          <img src="{asset('images/cabinet-measurement-osta.webp', 'images')}" width="320" height="239" loading="lazy" decoding="async" alt="تصویرسازی اوستا اِدِر و شاگردش در کارگاه نجاری" class="w-16 h-16 rounded-xl object-cover border border-light-outline shrink-0">
          <div class="flex flex-col gap-1"><div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-light-primary/10 text-light-primary border border-light-primary/20 font-label text-label-sm">حرف اوستا</span>
            <span class="font-title text-title-md text-light-on-surface">اوستا اِدِر • {heading}</span>
          </div><p class="font-body text-body-md text-light-on-surface-variant leading-relaxed">{escape(item['text'])}</p></div>
        </aside>'''
    if kind == 'checklist':
        return '<ol class="list-decimal pr-6 flex flex-col gap-2 text-light-on-surface-variant">' + ''.join(f'<li>{escape(text)}</li>' for text in item['items']) + '</ol>'
    if kind == 'faq':
        return ''.join(f'<details class="rounded-xl border border-light-outline-variant p-gutter-md"><summary>{escape(q)}</summary><p>{escape(a)}</p></details>' for q, a in item['items'])
    if kind == 'table':
        headers = item['headers']
        if not headers or any(len(row) != len(headers) for row in item['rows']):
            raise ValueError('Table rows must match the header columns')
        caption = escape(item['caption'])
        cell_class = 'class="px-gutter-md py-3"'
        head = ''.join(f'<th scope="col" {cell_class}>{escape(cell)}</th>' for cell in headers)
        rows = ''.join(f'<tr><th scope="row" {cell_class}>{escape(row[0])}</th>' + ''.join(f'<td {cell_class}>{escape(cell)}</td>' for cell in row[1:]) + '</tr>' for row in item['rows'])
        return f'''<div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
          <div aria-hidden="true" class="px-gutter-md py-3 bg-light-surface-container font-title text-title-md border-b border-light-outline-variant">{caption}</div>
          <div class="overflow-x-auto"><table class="editorial-table w-full text-right border-collapse font-body text-body-md">
            <caption class="sr-only">{caption}</caption><thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>{head}</tr></thead>
            <tbody class="divide-y divide-light-outline-variant text-light-on-surface-variant">{rows}</tbody>
          </table></div></div>'''
    if kind == 'video':
        src = asset(item['src'], 'videos')
        poster = asset(item['poster'], 'images')
        return f'<div class="mx-auto w-full max-w-sm"><video class="block w-full h-auto rounded-xl" controls playsinline preload="none" poster="{poster}" aria-label="{escape(item["label"])}"><source src="{src}" type="video/mp4"></video><a class="inline-link" href="{src}">باز کردن فایل ویدیو</a></div>'
    raise ValueError(f'Unknown block type: {kind}')


def render(data):
    authors = json.loads((TEMPLATES / 'authors.json').read_text())
    author_name = data.get('author', 'مهندس حامد بغیری')
    if not isinstance(author_name, str) or author_name not in authors:
        raise ValueError('Author is not in the verified magazine registry')
    author = authors[author_name]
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
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', slug) or not (ROOT / 'magazine' / slug / 'index.html').is_file():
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
        intro=intro, cover=picture(data['cover']), toc='\n'.join(toc), body='\n'.join(body), related=related_section, author_name=escape(author_name), author_role=escape(author['role']),
        author_url=escape(author['href']), author_image=asset(author['image'], 'images'),
        author_width=int(author['width']), author_height=int(author['height']),
    )
    spec = spec_from_file_location('shared_footer', ROOT / 'scripts/sync-footer.py')
    footer_module = module_from_spec(spec)
    spec.loader.exec_module(footer_module)
    footer, = footer_module.FOOTER.findall((ROOT / 'index.html').read_text())
    footer_data = json.loads((ROOT / 'data/footer.json').read_text())
    footer = footer_module.render(footer, Path('.arena/preview/index.html'), main, footer_data)
    return Template((TEMPLATES / 'article-page.html.in').read_text()).substitute(
        page_title=escape(data['seo_title']) if data.get('seo_title') else f'{title} | پیش‌نمایش دنج نو',
        description_meta=f'<meta name="description" content="{escape(data["description"])}">' if data.get('description') else '',
        header=(TEMPLATES / 'article-header.html.in').read_text(), main=main, footer=footer,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('content', type=Path)
    parser.add_argument('--name', default='magazine-article-preview')
    args = parser.parse_args()
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', args.name):
        parser.error('--name must be a lowercase slug')
    destination = ROOT / '.arena' / args.name / 'index.html'
    try:
        output = render(json.loads(args.content.read_text()))
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(output)
    except (TypeError, KeyError, ValueError, OSError) as error:
        parser.error(str(error))
    print(destination.relative_to(ROOT))


if __name__ == '__main__':
    main()
