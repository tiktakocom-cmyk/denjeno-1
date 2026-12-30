#!/usr/bin/env python3
"""Validate editorial metadata and optionally synchronize sitemap lastmod dates.

The check is intentionally read-only by default.  Article dates come from the
BlogPosting JSON-LD; visible dates, social metadata, RSS and the llms inventories
must agree with those same records.  ``--write-sitemap`` changes only lastmod
values and never advances an article date.
"""
import argparse
from datetime import date, datetime
from email.utils import parsedate_to_datetime
import html
import json
from pathlib import Path
import re
from urllib.parse import urljoin
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://www.denjeno.com/'
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
ATOM = '{http://www.w3.org/2005/Atom}updated'
DC_CREATOR = '{http://purl.org/dc/elements/1.1/}creator'
CORE_PATHS = ['index.html', 'about/index.html', 'portfolio/index.html',
              'services/index.html', 'magazine/index.html']
REFERENCE_PATHS = ['cabinet-price/index.html', 'image-licenses/index.html']
EXPECTED_ARTICLES = 19
EXPECTED_SITEMAP_URLS = 26
PERSIAN_DIGITS = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')
JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
                 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
ATTR_RE = re.compile(
    r'([:\w-]+)(?:\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+)))', re.S)
URL_RE = re.compile(r'https://www\.denjeno\.com/[A-Za-z0-9_./#?=&%+-]*')


def schema_nodes(markup):
    """Yield JSON-LD nodes, including nodes nested in an @graph."""
    for payload in re.findall(
            r'<script\b[^>]*type="application/ld\+json"[^>]*>(.*?)</script>',
            markup, re.S | re.I):
        data = json.loads(payload)
        yield from data.get('@graph', [data]) if isinstance(data, dict) else data


def iso_day(value):
    return date.fromisoformat(value[:10]).isoformat()


def parse_timestamp(value):
    if not isinstance(value, str) or 'T' not in value:
        raise ValueError('missing ISO timestamp')
    parsed = datetime.fromisoformat(value.replace('Z', '+00:00'))
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise ValueError('timestamp has no timezone')
    return parsed


def attributes(tag):
    """Read the small, quoted-attribute subset used by the static templates."""
    body = re.sub(r'^<\s*[^\s>]+', '', tag, count=1)
    body = body.rsplit('>', 1)[0]
    result = {}
    for match in ATTR_RE.finditer(body):
        value = next((part for part in match.groups()[1:] if part is not None), '')
        result[match.group(1).lower()] = html.unescape(value)
    return result


def tags(markup, name):
    return [attributes(tag) for tag in re.findall(
        fr'<{name}\b[^>]*>', markup, re.S | re.I)]


def meta_values(markup, key, attribute='property'):
    return [attrs.get('content', '') for attrs in tags(markup, 'meta')
            if attrs.get(attribute, '').lower() == key.lower()]


def one_meta(markup, key, attribute='property'):
    values = meta_values(markup, key, attribute)
    return values[0] if len(values) == 1 else None


def canonical_url(markup):
    for attrs in tags(markup, 'link'):
        if 'canonical' in attrs.get('rel', '').lower().split():
            return attrs.get('href')
    return None


def text_content(fragment):
    value = html.unescape(re.sub(r'<[^>]*>', ' ', fragment, flags=re.S))
    return re.sub(r'\s+', ' ', value).strip()


def page_title(markup):
    match = re.search(r'<title\b[^>]*>(.*?)</title\s*>', markup, re.S | re.I)
    return text_content(match.group(1)) if match else None


def visible_author(markup):
    for match in re.finditer(r'<a\b([^>]*)>(.*?)</a\s*>', markup, re.S | re.I):
        attrs = attributes('<a ' + match.group(1) + '>')
        if ('author' in attrs.get('rel', '').lower().split()
                and attrs.get('aria-hidden', '').lower() != 'true'):
            return text_content(match.group(2)), attrs.get('href', '')
    return None, None


def visible_times(markup):
    result = []
    for match in re.finditer(r'<time\b([^>]*)>(.*?)</time\s*>', markup, re.S | re.I):
        attrs = attributes('<time ' + match.group(1) + '>')
        result.append({
            'datetime': attrs.get('datetime', ''),
            'roles': attrs.get('data-editorial-date', '').lower().split(),
            'text': text_content(match.group(2)),
        })
    return result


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
    parsed = parse_timestamp(value) if 'T' in value else date.fromisoformat(value)
    year, month, day = gregorian_to_jalali(parsed.year, parsed.month, parsed.day)
    return f'{day} {JALALI_MONTHS[month - 1]} {year}'.translate(PERSIAN_DIGITS)


def post_image(post):
    image = post.get('image')
    if isinstance(image, str):
        return image
    if isinstance(image, dict):
        return image.get('url') or image.get('contentUrl')
    return None


def check_social_metadata(path, markup, errors):
    """Keep the existing title/description policy, but make drift visible."""
    title = page_title(markup)
    description = one_meta(markup, 'description', 'name')
    canonical = canonical_url(markup)
    for key, attribute, expected in [
            ('og:title', 'property', title), ('twitter:title', 'name', title),
            ('og:description', 'property', description),
            ('twitter:description', 'name', description),
            ('og:url', 'property', canonical)]:
        actual = one_meta(markup, key, attribute)
        if not actual or actual != expected:
            errors.append(f'{path}: {key} differs from the page title/description/canonical')
    for key, attribute in [('og:image', 'property'), ('twitter:image', 'name')]:
        if not one_meta(markup, key, attribute):
            errors.append(f'{path}: {key} is missing')
    if one_meta(markup, 'og:image') != one_meta(markup, 'twitter:image', 'name'):
        errors.append(f'{path}: Open Graph and Twitter images differ')


def check_article(path, markup, canonical, nodes, errors):
    posts = [node for node in nodes if isinstance(node, dict)
             and node.get('@type') == 'BlogPosting']
    breadcrumbs = [node for node in nodes if isinstance(node, dict)
                   and node.get('@type') == 'BreadcrumbList']
    if len(posts) != 1 or len(breadcrumbs) != 1:
        errors.append(f'{path}: expected one BlogPosting and one BreadcrumbList')
        return None
    post = posts[0]
    for key in ('headline', 'description', 'articleSection', 'author', 'publisher',
                'image', 'mainEntityOfPage'):
        if not post.get(key):
            errors.append(f'{path}: BlogPosting.{key} is missing')
    try:
        published = parse_timestamp(post.get('datePublished'))
        modified = parse_timestamp(post.get('dateModified'))
    except (TypeError, ValueError) as error:
        errors.append(f'{path}: BlogPosting dates must be ISO 8601 timestamps with a timezone ({error})')
        return post
    if modified < published:
        errors.append(f'{path}: dateModified precedes publication')

    # The visible headline is canonical. HTML/social titles retain only their
    # existing brand suffix; RSS and the llms inventories use the same headline.
    headline = post.get('headline')
    title = page_title(markup)
    if not headline or not title or not (title == headline or title.startswith(headline + ' | ') or title == post.get('alternativeHeadline')):
        errors.append(f'{path}: page title differs from BlogPosting.headline')
    visible_h1 = re.search(r'<h1\b[^>]*>(.*?)</h1\s*>', markup, re.S | re.I)
    if not visible_h1 or text_content(visible_h1.group(1)) != headline:
        errors.append(f'{path}: visible H1 differs from BlogPosting.headline')
    for node in nodes:
        if isinstance(node, dict) and (node.get('@type') == 'WebPage' or (isinstance(node.get('@type'), list) and 'WebPage' in node['@type'])) and node.get('name') != title:
            errors.append(f'{path}: WebPage.name differs from the page title')

    # Social fields and JSON-LD are separate sources; all must describe the same
    # article rather than silently maintaining two different titles/descriptions.
    check_social_metadata(path, markup, errors)
    if one_meta(markup, 'description', 'name') != post.get('description'):
        errors.append(f'{path}: meta description differs from BlogPosting.description')
    if post_image(post) != one_meta(markup, 'og:image'):
        errors.append(f'{path}: BlogPosting image differs from og:image')
    for role, key in [('published', 'datePublished'), ('modified', 'dateModified')]:
        actual = one_meta(markup, 'article:' + role + '_time')
        if not actual:
            errors.append(f'{path}: article:{role}_time is missing')
        else:
            try:
                expected_timestamp = published if role == 'published' else modified
                if parse_timestamp(actual) != expected_timestamp:
                    errors.append(f'{path}: article:{role}_time differs from BlogPosting.{key}')
            except (TypeError, ValueError):
                errors.append(f'{path}: article:{role}_time is not an ISO timestamp')

    author = post.get('author') if isinstance(post.get('author'), dict) else {}
    author_name, author_href = visible_author(markup)
    if not author_name or author.get('name') != author_name:
        errors.append(f'{path}: visible author and BlogPosting.author.name differ')
    author_url = urljoin(canonical, author_href) if author_href else None
    if author.get('url') != author_url:
        errors.append(f'{path}: visible author link and BlogPosting.author.url differ')
    if author.get('@id') and author.get('@id') != author_url:
        errors.append(f'{path}: BlogPosting.author.@id differs from the profile URL')

    # Every visible date must be a real time element tied to a schema date.  The
    # combined pencil note is valid only when publication and modification coincide.
    times = visible_times(markup)
    roles = [role for item in times for role in item['roles']]
    if set(roles) != {'published', 'modified'} or len(roles) != len(set(roles)):
        errors.append(f'{path}: visible time elements must identify published and modified once')
    for item in times:
        try:
            actual_day = iso_day(item['datetime'])
        except (TypeError, ValueError):
            errors.append(f'{path}: visible time has an invalid datetime')
            continue
        for role in item['roles']:
            expected = published if role == 'published' else modified
            if actual_day != iso_day(expected.isoformat()):
                errors.append(f'{path}: visible {role} date differs from BlogPosting')
            if jalali_label(expected.isoformat()) not in item['text']:
                errors.append(f'{path}: visible {role} text does not show its Jalali date')
        if len(item['roles']) > 1 and published.date() != modified.date():
            errors.append(f'{path}: one visible time cannot combine different dates')
    without_times = re.sub(r'<time\b[^>]*>.*?</time\s*>', '', markup, flags=re.S | re.I)
    if re.search(r'(?:انتشار:|به‌روزرسانی:)\s*[^<]*[۰-۹]', without_times):
        errors.append(f'{path}: date label remains outside a time element')
    return post


def check_magazine_index(markup, canonical, nodes, articles, errors):
    article_urls = set(articles)
    cards = 0
    for match in re.finditer(r'<article\b([^>]*)>(.*?)</article\s*>', markup, re.S | re.I):
        attrs = attributes('<article ' + match.group(1) + '>')
        if 'journal-card' not in attrs.get('class', '').split():
            continue
        cards += 1
        title = re.search(r'<h[23]\b[^>]*>\s*<a\b([^>]*)>(.*?)</a\s*>',
                          match.group(2), re.S | re.I)
        if not title:
            errors.append('magazine: archive card is missing its title link')
            continue
        href = attributes('<a ' + title.group(1) + '>').get('href', '')
        url = urljoin(canonical, href)
        if url in articles and text_content(title.group(2)) != articles[url].get('headline'):
            errors.append(f'magazine: archive card title differs for {url}')
    lists = [node for node in nodes if isinstance(node, dict)
             and node.get('@type') == 'ItemList' and node.get('itemListElement')]
    if cards != EXPECTED_ARTICLES:
        errors.append(f'magazine: expected {EXPECTED_ARTICLES} visible cards, found {cards}')
    if len(lists) != 1 or not isinstance(lists[0].get('itemListElement'), list):
        errors.append('magazine: expected one article ItemList')
        return
    entries = lists[0]['itemListElement']
    urls = [entry.get('url') for entry in entries]
    if len(entries) != EXPECTED_ARTICLES or set(urls) != set(article_urls):
        errors.append('magazine: ItemList does not contain exactly the article inventory')
    if [entry.get('position') for entry in entries] != list(range(1, EXPECTED_ARTICLES + 1)):
        errors.append('magazine: ItemList positions must be consecutive')
    for entry in entries:
        url = entry.get('url')
        if url in articles and entry.get('name') != articles[url].get('headline'):
            errors.append(f'magazine: ItemList title differs for {url}')
    reset = re.search(r'<button\b[^>]*id="journal-reset-btn"[^>]*>(.*?)</button\s*>',
                      markup, re.S | re.I)
    if not reset or str(EXPECTED_ARTICLES).translate(PERSIAN_DIGITS) not in text_content(reset.group(1)):
        errors.append(f'magazine: reset label must show all {EXPECTED_ARTICLES} articles')


def check_feed(posts, errors):
    try:
        root = ET.parse(ROOT / 'feed.xml').getroot()
    except (ET.ParseError, OSError) as error:
        errors.append(f'feed.xml: cannot parse ({error})')
        return
    channel = root.find('channel')
    items = channel.findall('item') if channel is not None else []
    by_url = {item.findtext('link'): item for item in items}
    if len(items) != len(posts) or len(by_url) != len(items) or set(by_url) != set(posts):
        errors.append(f'feed.xml: expected {len(posts)} unique article items')
        return
    for url, post in posts.items():
        item = by_url[url]
        for tag, expected in [('title', post.get('headline')),
                              ('description', post.get('description')),
                              ('category', post.get('articleSection'))]:
            if item.findtext(tag) != expected:
                errors.append(f'feed.xml: {url} has a different {tag}')
        author = post.get('author') if isinstance(post.get('author'), dict) else {}
        if item.findtext('guid') != url or item.findtext(DC_CREATOR) != author.get('name'):
            errors.append(f'feed.xml: {url} has a different GUID or author')
        try:
            published = parsedate_to_datetime(item.findtext('pubDate'))
            updated = parse_timestamp(item.findtext(ATOM))
            if published != parse_timestamp(post['datePublished']):
                errors.append(f'feed.xml: {url} pubDate differs from datePublished')
            if updated != parse_timestamp(post['dateModified']):
                errors.append(f'feed.xml: {url} atom:updated differs from dateModified')
        except (TypeError, ValueError):
            errors.append(f'feed.xml: {url} has an invalid pubDate or atom:updated')
    if channel is not None and items:
        try:
            latest = max(parse_timestamp(post['dateModified']) for post in posts.values())
            if parsedate_to_datetime(channel.findtext('lastBuildDate')) != latest:
                errors.append('feed.xml: lastBuildDate is not the latest article modification')
        except (KeyError, TypeError, ValueError):
            errors.append('feed.xml: invalid lastBuildDate')


def extract_urls(text):
    return {match.group(0).rstrip('.,;:') for match in URL_RE.finditer(text)}


def check_llms(posts, sitemap_urls, page_records, errors):
    compact = (ROOT / 'llms.txt').read_text()
    full = (ROOT / 'llms-full.txt').read_text()
    compact_urls = extract_urls(compact)
    full_urls = extract_urls(full)
    for url in sitemap_urls:
        if url not in compact_urls:
            errors.append(f'llms.txt: missing {url}')
        if url not in full_urls:
            errors.append(f'llms-full.txt: missing {url}')
    article_urls = set(posts)
    if article_urls & compact_urls != article_urls:
        errors.append('llms.txt: article inventory is incomplete')
    for url, post in posts.items():
        expected = f'- [{post.get("headline")}]({url}): {post.get("description")}'
        if expected not in compact:
            errors.append(f'llms.txt: title or description differs for {url}')
    for stale in ('۱۵ مقاله', '۱۴ مقاله', '۲۰ صفحه سایت', '۲۱ آدرس اصلی', '۱۵ راهنمای تخصصی'):
        if stale in compact or stale in full:
            errors.append(f'llms inventory contains stale count: {stale}')

    sections = {}
    for block in re.split(r'\n---\n\n', full):
        match = re.search(r'^- آدرس: (\S+)$', block, re.M)
        if not match:
            continue
        url = match.group(1)
        if url in sections:
            errors.append(f'llms-full.txt: duplicate section for {url}')
        sections[url] = block
    if set(sections) != set(page_records):
        errors.append('llms-full.txt: sections do not match the canonical page inventory')
    for url, block in sections.items():
        record = page_records.get(url)
        if not record:
            continue
        title = re.search(r'^## (.*)$', block, re.M)
        summary = re.search(r'^- خلاصه: (.*)$', block, re.M)
        if not title or title.group(1) != record['title']:
            errors.append(f'llms-full.txt: title differs for {url}')
        if not summary or summary.group(1) != record['description']:
            errors.append(f'llms-full.txt: summary differs for {url}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write-sitemap', action='store_true',
                        help='Only update lastmod values, never article dates.')
    args = parser.parse_args()
    article_files = sorted((ROOT / 'magazine').glob('*/index.html'))
    core_files = [ROOT / path for path in CORE_PATHS]
    reference_files = [ROOT / path for path in REFERENCE_PATHS]
    files = core_files + article_files + reference_files
    if len(article_files) != EXPECTED_ARTICLES:
        raise SystemExit(f'Expected {EXPECTED_ARTICLES} magazine articles, found {len(article_files)}')
    dates = json.loads((ROOT / 'scripts/editorial-page-dates.json').read_text())
    errors = []
    posts = {}
    page_records = {}
    nodes_by_file = {}
    article_urls = set()

    for file in files:
        relative = file.parent.relative_to(ROOT).as_posix()
        canonical = ORIGIN if relative == '.' else ORIGIN + relative + '/'
        markup = file.read_text()
        actual = canonical_url(markup)
        if actual != canonical:
            errors.append(f'{relative}: canonical must be {canonical}')
        try:
            nodes = list(schema_nodes(markup))
        except (ValueError, TypeError, json.JSONDecodeError) as error:
            errors.append(f'{relative}: invalid JSON-LD ({error})')
            continue
        nodes_by_file[file] = nodes
        if not nodes:
            errors.append(f'{relative}: JSON-LD is missing')
        page_records[canonical] = {
            'title': page_title(markup), 'description': one_meta(markup, 'description', 'name')}
        is_article = file in article_files
        if is_article:
            article_urls.add(canonical)
            post = check_article(relative, markup, canonical, nodes, errors)
            if post:
                posts[canonical] = post
                try:
                    dates[canonical] = iso_day(post['dateModified'])
                except (KeyError, TypeError, ValueError):
                    pass
        elif file in core_files:
            if canonical not in dates:
                errors.append(f'{relative}: missing editorial page date')
            check_social_metadata(relative, markup, errors)

    # The magazine index is checked after all article URLs have been collected.
    magazine_file = ROOT / 'magazine/index.html'
    magazine_markup = magazine_file.read_text()
    magazine_nodes = nodes_by_file.get(magazine_file, [])
    check_magazine_index(magazine_markup, ORIGIN + 'magazine/', magazine_nodes, posts, errors)

    sitemap_path = ROOT / 'sitemap.xml'
    sitemap_text = sitemap_path.read_text()
    original_sitemap = sitemap_text
    try:
        sitemap_root = ET.fromstring(sitemap_text)
        rows = sitemap_root.findall('s:url', NS)
    except ET.ParseError as error:
        raise SystemExit(f'sitemap.xml: {error}')
    seen = [row.findtext('s:loc', namespaces=NS) for row in rows]
    if len(seen) != len(set(seen)):
        errors.append('sitemap: duplicate URLs')
    if len(seen) != EXPECTED_SITEMAP_URLS:
        errors.append(f'sitemap: expected {EXPECTED_SITEMAP_URLS} URLs, found {len(seen)}')
    expected_urls = set(page_records)
    if set(seen) != expected_urls:
        errors.append(f'sitemap: URL inventory differs (missing={sorted(expected_urls-set(seen))}, extra={sorted(set(seen)-expected_urls)})')
    by_url = {row.findtext('s:loc', namespaces=NS): row.findtext('s:lastmod', namespaces=NS)
              for row in rows}
    for url, expected in dates.items():
        if url not in by_url:
            errors.append(f'{url}: missing from sitemap')
            continue
        if by_url[url] == expected:
            continue
        if args.write_sitemap:
            pattern = fr'(<loc>{re.escape(url)}</loc>\s*)<lastmod>[^<]+</lastmod>'
            sitemap_text, count = re.subn(
                pattern, lambda match: match[1] + f'<lastmod>{expected}</lastmod>', sitemap_text)
            if count != 1:
                errors.append(f'{url}: cannot replace one existing lastmod')
        else:
            errors.append(f'{url}: sitemap lastmod {by_url[url]} should be {expected}')

    check_feed(posts, errors)
    check_llms(posts, seen, page_records, errors)
    if errors:
        raise SystemExit('\n'.join(errors))
    if sitemap_text != original_sitemap:
        sitemap_path.write_text(sitemap_text)
    print(f'Editorial SEO passed for {len(files)} pages, {len(posts)} articles and {len(seen)} sitemap URLs.')


if __name__ == '__main__':
    main()
