#!/usr/bin/env python3
"""Generate magazine index outputs from the legacy inventory + managed articles.

Legacy articles: data/magazine-inventory.json (only source for them).
Managed articles: magazine/content/<slug>.json (only source for them);
status "draft" never enters public outputs. Duplicate slugs across the
two sources are an error.

All outputs are built and validated in memory before anything is written.
Dates come from recorded published_at/modified_at, never from run time,
so a second run with the same input produces no diff.
"""
import argparse
import html
import json
import re
import sys
import xml.etree.ElementTree as ET
from datetime import datetime
from email.utils import format_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://www.denjeno.com/"
PERSIAN = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
JALALI_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
                 "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"]
OUTPUTS = ["README.md", "llms.txt", "feed.xml", "sitemap.xml", "magazine/index.html"]


def fa(number):
    return str(number).translate(PERSIAN)


def jalali_label(dt):
    gy, gm = dt.year - 1600, dt.month - 1
    gmonths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    jmonths = [31] * 6 + [30] * 5 + [29]
    days = (365 * gy + (gy + 3) // 4 - (gy + 99) // 100 + (gy + 399) // 400
            + dt.day - 1 - 79 + sum(gmonths[:gm]))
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
        if days < jmonths[index]:
            index -= 1
            break
        days -= jmonths[index]
    return f"{fa(days + 1)} {JALALI_MONTHS[index + 1]} {fa(jy)}"


def parse_dt(value, slug, field):
    try:
        return datetime.fromisoformat(value)
    except (TypeError, ValueError):
        raise SystemExit(f"{slug}: invalid {field}: {value!r}")


def load_articles():
    inventory = json.loads((ROOT / "data/magazine-inventory.json").read_text())
    articles, seen = {}, {}
    for article in inventory["articles"]:
        slug = article["slug"]
        if slug in seen:
            raise SystemExit(f"duplicate slug in legacy inventory: {slug}")
        seen[slug] = "data/magazine-inventory.json"
        articles[slug] = article
    content_dir = ROOT / "magazine/content"
    if content_dir.is_dir():
        for path in sorted(content_dir.glob("*.json")):
            article = json.loads(path.read_text())
            slug = article.get("slug") or path.stem
            status = article.get("status", "draft")
            if status not in ("draft", "published", "render-test"):
                raise SystemExit(f"{slug}: unknown status {status!r}")
            # render-test converts an existing legacy article for renderer
            # testing only: it never enters public outputs and is the one
            # case allowed to share a slug with the legacy inventory.
            if status == "render-test":
                continue
            if slug in seen:
                raise SystemExit(
                    f"duplicate slug {slug}: in {seen[slug]} and {path.relative_to(ROOT)}")
            seen[slug] = str(path.relative_to(ROOT))
            if status == "draft":
                continue
            article["slug"] = slug
            # Managed articles reference author_id; resolve the display
            # name from the registry instead of duplicating it.
            if article.get("author_id"):
                authors = json.loads(
                    (ROOT / "magazine/templates/authors.json").read_text())
                author = authors.get(article["author_id"])
                if not author:
                    raise SystemExit(f"{slug}: author_id not in registry")
                article["author"] = author["name"]
            cover = article.get("cover") or {}
            if cover.get("src") and not cover.get("url"):
                cover["url"] = ORIGIN + cover["src"]
            articles[slug] = article
    for slug, article in articles.items():
        for field in ("title", "description", "category", "author",
                      "published_at", "modified_at"):
            if not article.get(field):
                raise SystemExit(f"{slug}: missing {field}")
        parse_dt(article["published_at"], slug, "published_at")
        parse_dt(article["modified_at"], slug, "modified_at")
    return inventory, articles


def resolve_orders(inventory, articles):
    orders = {}
    for name in ("archive", "itemlist", "feed", "llms", "readme"):
        order = list(inventory["orders"][name])
        if len(order) != len(set(order)):
            raise SystemExit(f"orders.{name}: duplicate slug")
        unknown = [s for s in order if s not in articles]
        if unknown:
            raise SystemExit(f"orders.{name}: unknown or unpublished slug {unknown}")
        order += [s for s in articles if s not in order]
        orders[name] = order
    # Archive cards, their ItemList and the RSS feed are newest-first by recorded
    # publication date, so a newly published article leads the archive
    # instead of being appended last. The sort is stable: articles
    # sharing a publication date keep their inventory order. Featured
    # editor cards live outside the archive grid and are untouched.
    for name in ("archive", "itemlist", "feed"):
        orders[name] = sorted(
            orders[name],
            key=lambda s: parse_dt(articles[s]["published_at"], s, "published_at"),
            reverse=True)
    sitemap = list(inventory["orders"]["sitemap"])
    if len(sitemap) != len(set(sitemap)):
        raise SystemExit("orders.sitemap: duplicate URL")
    for slug in articles:
        url = f"{ORIGIN}magazine/{slug}/"
        if url not in sitemap:
            sitemap.append(url)
    orders["sitemap"] = sitemap
    return orders


def replace_region(text, marker, body, bootstrap_pattern, label):
    start, end = f"<!-- GENERATED:{marker}:START -->", f"<!-- GENERATED:{marker}:END -->"
    region = f"{start}\n{body}\n{end}"
    if start in text and end in text:
        new = re.sub(re.escape(start) + r".*?" + re.escape(end),
                     lambda _: region, text, count=1, flags=re.S)
    else:
        new, count = re.subn(bootstrap_pattern, lambda _: region, text, count=1, flags=re.S)
        if count != 1:
            raise SystemExit(f"{label}: cannot locate generated region or bootstrap block")
    return re.sub(re.escape(end) + r"(?=[^\n])", end + "\n", new, count=1)


def esc(text):
    return html.escape(str(text), quote=True)


def feed_item(article):
    if article.get("feed_item_xml"):
        return article["feed_item_xml"]
    slug = article["slug"]
    url = f"{ORIGIN}magazine/{slug}/"
    published = parse_dt(article["published_at"], slug, "published_at")
    return "\n".join([
        "    <item>",
        f"      <title>{esc(article['title'])}</title>",
        f"      <link>{url}</link>",
        f'      <guid isPermaLink="true">{url}</guid>',
        f"      <description>{esc(article['description'])}</description>",
        f"      <dc:creator>{esc(article['author'])}</dc:creator>",
        f"      <pubDate>{format_datetime(published)}</pubDate>",
        f"      <category>{esc(article['category'])}</category>",
        f"      <atom:updated>{article['modified_at']}</atom:updated>",
        "    </item>",
    ])


def sitemap_line(article):
    if article.get("sitemap_line"):
        return article["sitemap_line"]
    modified = parse_dt(article["modified_at"], article["slug"], "modified_at")
    return (f'  <url><loc>{ORIGIN}magazine/{article["slug"]}/</loc>'
            f"<lastmod>{modified.date().isoformat()}</lastmod>"
            "<changefreq>monthly</changefreq><priority>0.8</priority></url>")


def llms_line(article):
    if article.get("llms_line"):
        line = article["llms_line"]
    else:
        desc = article.get("llms_description") or article["description"]
        line = (f"- [{article['title']}]"
                f"({ORIGIN}magazine/{article['slug']}/): {desc}")
    return line + ("\n" if article.get("llms_blank_after") else "")


def card_date(article):
    published = parse_dt(article["published_at"], article["slug"], "published_at")
    return (f'<time datetime="{published.date().isoformat()}" '
            'class="font-label text-label-sm text-light-on-surface-variant">'
            f'{jalali_label(published)}</time>')


def card_html(article):
    if article.get("card_html"):
        return article["card_html"]
    slug = article["slug"]
    card = article.get("card") or {}
    cover = article.get("cover") or {}
    src = cover.get("url", "").replace(ORIGIN, "../")
    return "\n".join([
        f'            <article data-category="{esc(card.get("data_category", "guidance"))}" '
        f'data-search="{esc(card.get("data_search", article["title"]))}" '
        f'data-topic-group="{esc(card.get("data_topic_group", "guidance"))}" '
        'class="card-link-wrap journal-card group bg-light-surface-container-lowest '
        'border border-light-outline-variant hover:border-light-primary rounded-xl '
        'overflow-hidden flex flex-col justify-between h-full transition-colors">',
        '              <div class="flex flex-col">',
        '                <div class="overflow-hidden h-48 border-b bg-light-surface-container-low border-light-outline-variant">',
        f'                  <img width="{cover.get("width", 1600)}" height="{cover.get("height", 900)}" '
        f'loading="lazy" decoding="async" src="{esc(src)}" alt="{esc(cover.get("alt", ""))}" '
        'class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300">',
        "                </div>",
        '                <div class="p-gutter-lg flex flex-col gap-gutter-xs">',
        '                  <div class="flex items-center justify-between font-label text-label-sm">',
        f'                    <span class="text-light-secondary">{esc(card.get("category_label") or article["category"])}</span>',
        f'                    <span class="text-light-on-surface-variant">{esc(card.get("reading_time") or article.get("reading_time", ""))}</span>',
        "                  </div>",
        f'                  <h3 class="font-title text-title-lg text-light-on-surface text-balance"><a href="{slug}/">{esc(article["title"])}</a></h3>',
        f'                  <p class="font-body text-body-md text-light-on-surface-variant">{esc(card.get("description") or article["description"])}</p>',
        "                </div>",
        "              </div>",
        '              <div class="px-gutter-lg pb-gutter-lg pt-gutter-xs flex items-center justify-between">',
        f'                <a href="{slug}/" class="journal-read-link inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline">خواندن مقاله ←</a>',
        f'                {card_date(article)}',
        "              </div>",
        "            </article>",
    ])


def build_readme(text, articles, orders):
    body = "\n".join(f"  - `magazine/{slug}/`" for slug in orders["readme"])
    return replace_region(
        text, "MAGAZINE-ARTICLES", body,
        r"(?:  - `magazine/[a-z0-9-]+/`\n?)+", "README.md")


def build_llms(text, articles, orders):
    body = "\n".join(llms_line(articles[slug]) for slug in orders["llms"])
    text = replace_region(
        text, "MAGAZINE-ARTICLES", body,
        r"(?:- \[[^\]]+\]\(https://www\.denjeno\.com/magazine/[a-z0-9-]+/\): [^\n]*\n\n?)+",
        "llms.txt")
    count = len(articles)
    total = len(orders["sitemap"])
    latest = max(parse_dt(a["modified_at"], a["slug"], "modified_at")
                 for a in articles.values())
    summary = (f"- **آخرین به‌روزرسانی مقالات:** {jalali_label(latest)} "
               f"({latest.date().isoformat()})")
    text, n = re.subn(r"- \*\*آخرین به‌روزرسانی مقالات:\*\* [^\n]*", summary, text)
    if n != 1:
        raise SystemExit("llms.txt: summary date line not found exactly once")
    replacements = [
        (r"آرشیو [۰-۹]+ راهنمای تخصصی", f"آرشیو {fa(count)} راهنمای تخصصی"),
        (r"## مقالات و راهنماهای تخصصی \([۰-۹]+ مقاله\)",
         f"## مقالات و راهنماهای تخصصی ({fa(count)} مقاله)"),
        (r"تمام [۰-۹]+ صفحه سایت \(۵ صفحه اصلی، [۰-۹]+ مقاله مجله و ۲ صفحه مرجع\)",
         f"تمام {fa(total)} صفحه سایت (۵ صفحه اصلی، {fa(count)} مقاله مجله و ۲ صفحه مرجع)"),
        (r"فهرست و خلاصه [۰-۹]+ مقاله تخصصی", f"فهرست و خلاصه {fa(count)} مقاله تخصصی"),
        (r"فهرست کامل [۰-۹]+ آدرس اصلی", f"فهرست کامل {fa(total)} آدرس اصلی"),
    ]
    for pattern, replacement in replacements:
        text, n = re.subn(pattern, replacement, text)
        if n != 1:
            raise SystemExit(f"llms.txt: count pattern not found exactly once: {pattern}")
    return text


def build_feed(text, articles, orders):
    body = "\n".join(feed_item(articles[slug]) for slug in orders["feed"])
    text = replace_region(
        text, "FEED-ITEMS", body, r"(?:[ ]*<item>.*?</item>\n?)+", "feed.xml")
    latest = max(parse_dt(a["modified_at"], a["slug"], "modified_at")
                 for a in articles.values())
    text, n = re.subn(r"<lastBuildDate>[^<]+</lastBuildDate>",
                      f"<lastBuildDate>{format_datetime(latest)}</lastBuildDate>", text)
    if n != 1:
        raise SystemExit("feed.xml: lastBuildDate not found exactly once")
    return text


def build_sitemap(text, articles, orders):
    static = {}
    for line in text.splitlines():
        match = re.search(r"<loc>([^<]+)</loc>", line)
        if match and not re.search(r"/magazine/[a-z0-9-]+/$", match.group(1)):
            static[match.group(1)] = line
    lines = []
    for url in orders["sitemap"]:
        match = re.search(r"/magazine/([a-z0-9-]+)/$", url)
        if match:
            slug = match.group(1)
            if slug not in articles:
                raise SystemExit(f"sitemap order: unknown article {slug}")
            lines.append(sitemap_line(articles[slug]))
        elif url in static:
            line = static[url]
            if url == f"{ORIGIN}magazine/":
                # Archive lastmod tracks the newest recorded article change.
                latest = max(parse_dt(a["modified_at"], a["slug"], "modified_at")
                             for a in articles.values())
                line, n = re.subn(r"<lastmod>[^<]+</lastmod>",
                                  f"<lastmod>{latest.date().isoformat()}</lastmod>", line)
                if n != 1:
                    raise SystemExit("sitemap.xml: magazine lastmod not found exactly once")
            lines.append(line)
        else:
            raise SystemExit(f"sitemap order: static URL not in current sitemap: {url}")
    body = "\n".join(lines)
    return replace_region(
        text, "SITEMAP-URLS", body,
        r"(?:  <url>.*?</url>\n?)+", "sitemap.xml")


def build_magazine_index(text, articles, orders):
    count = len(articles)
    entries = []
    for position, slug in enumerate(orders["itemlist"], 1):
        article = articles[slug]
        image = article.get("itemlist_image") or (article.get("cover") or {}).get("url", "")
        entry = {"@type": "ListItem", "position": position, "name": article["title"],
                 "url": f"{ORIGIN}magazine/{slug}/", "image": image}
        entries.append("          " + json.dumps(entry, ensure_ascii=False))
    itemlist_body = ",\n".join(entries)
    # ItemList lives inside JSON-LD, where HTML comments would break the JSON;
    # generate it with an anchored replacement instead of markers.
    pattern = (r'("numberOfItems": )\d+(,\s*\n\s*"itemListElement": \[\n)'
               r'.*?(?=\n\s*\]\n\s*\}\n\s*\]\n\s*\}\n\s*</script>)')
    text, n = re.subn(
        pattern,
        lambda m: f"{m.group(1)}{count}{m.group(2)}{itemlist_body}",
        text, count=1, flags=re.S)
    if n != 1:
        raise SystemExit("magazine/index.html: ItemList block not found exactly once")
    cards = "\n\n".join(card_html(articles[slug]) for slug in orders["archive"])
    text = replace_region(
        text, "ARCHIVE-CARDS", cards,
        r"(?:[ ]*(?:<!--[^>]*-->\n[ ]*)*<article[^>]+class=\"[^\"]*journal-card[^\"]*\"[^>]*>.*?</article>\n*)+",
        "magazine/index.html")
    # Visible counters are plain text; regenerate the number in each known phrase.
    counter_patterns = [
        r"([۰-۹]+)( پژوهش تخصصی و راهنمای اجرا)",
        r"(فهرست کامل )([۰-۹]+)( مقاله)",
        r'(id="journal-count"[^>]*>)([۰-۹]+)( مقاله)',
        r"(نمایش همه )([۰-۹]+)( مقاله)",
        r'(<span class="font-title text-title-lg text-light-primary tabular-nums">)([۰-۹]+)( مقاله</span>)',
    ]
    for pattern in counter_patterns:
        def repl(match):
            groups = list(match.groups())
            for i, group in enumerate(groups):
                if group and re.fullmatch(r"[۰-۹]+", group):
                    groups[i] = fa(count)
            return "".join(groups)
        text, n = re.subn(pattern, repl, text)
        if n != 1:
            raise SystemExit(f"magazine/index.html: counter not found exactly once: {pattern}")
    return text


def validate(outputs, articles):
    expected = {f"{ORIGIN}magazine/{slug}/" for slug in articles}

    def check_set(label, urls):
        if len(urls) != len(set(urls)):
            raise SystemExit(f"{label}: duplicate article URL")
        if set(urls) != expected:
            raise SystemExit(
                f"{label}: URL set differs "
                f"(missing={sorted(expected - set(urls))}, extra={sorted(set(urls) - expected)})")

    feed_root = ET.fromstring(outputs["feed.xml"])
    check_set("feed.xml", [i.findtext("link") for i in feed_root.iter("item")])
    sitemap_root = ET.fromstring(outputs["sitemap.xml"])
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    check_set("sitemap.xml", [u for u in
              (row.findtext("s:loc", namespaces=ns) for row in sitemap_root.findall("s:url", ns))
              if re.search(r"/magazine/[a-z0-9-]+/$", u or "")])
    index = outputs["magazine/index.html"]
    cards = re.findall(
        r'<article[^>]+class="[^"]*journal-card[^"]*"[^>]*>.*?<a href="([a-z0-9-]+)/"',
        index, re.S)
    check_set("archive cards", [f"{ORIGIN}magazine/{s}/" for s in cards])
    card_blocks = re.findall(
        r'<article[^>]+class="[^"]*journal-card[^"]*"[^>]*>.*?</article>',
        index, re.S)
    card_dates = []
    for block, slug in zip(card_blocks, cards):
        if block.count(card_date(articles[slug])) != 1:
            raise SystemExit(f"archive card {slug}: publication date missing or wrong")
        card_dates.append(parse_dt(articles[slug]["published_at"], slug, "published_at"))
    if card_dates != sorted(card_dates, reverse=True):
        raise SystemExit("archive cards: not newest-first by publication date")
    itemlist_urls = []
    for payload in re.findall(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>',
                              index, re.S):
        data = json.loads(payload)
        for node in (data.get("@graph", [data]) if isinstance(data, dict) else data):
            if isinstance(node, dict) and node.get("@type") == "ItemList":
                itemlist_urls = [e.get("url") for e in node.get("itemListElement", [])]
    check_set("ItemList", itemlist_urls)
    if itemlist_urls != [f"{ORIGIN}magazine/{s}/" for s in cards]:
        raise SystemExit("ItemList: order differs from archive cards")
    check_set("README.md", [f"{ORIGIN}magazine/{s}/" for s in
              re.findall(r"^\s*- `magazine/([a-z0-9-]+)/`", outputs["README.md"], re.M)])
    check_set("llms.txt", [f"{ORIGIN}magazine/{s}/" for s in re.findall(
              r"^- \[[^\]]+\]\(https://www\.denjeno\.com/magazine/([a-z0-9-]+)/\)",
              outputs["llms.txt"], re.M)])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--write", action="store_true", help="Write generated outputs.")
    group.add_argument("--check", action="store_true",
                       help="Fail if generated outputs differ from disk.")
    args = parser.parse_args()

    inventory, articles = load_articles()
    orders = resolve_orders(inventory, articles)
    current = {name: (ROOT / name).read_text() for name in OUTPUTS}
    outputs = {
        "README.md": build_readme(current["README.md"], articles, orders),
        "llms.txt": build_llms(current["llms.txt"], articles, orders),
        "feed.xml": build_feed(current["feed.xml"], articles, orders),
        "sitemap.xml": build_sitemap(current["sitemap.xml"], articles, orders),
        "magazine/index.html": build_magazine_index(
            current["magazine/index.html"], articles, orders),
    }
    validate(outputs, articles)
    changed = [name for name in OUTPUTS if outputs[name] != current[name]]
    if args.check:
        if changed:
            print("Generated outputs are stale: " + ", ".join(changed), file=sys.stderr)
            print("Run: python3 scripts/sync-magazine-inventory.py --write", file=sys.stderr)
            return 1
        print(f"Magazine inventory outputs are current ({len(articles)} articles).")
        return 0
    for name in changed:
        (ROOT / name).write_text(outputs[name])
    print("Updated: " + (", ".join(changed) if changed else "nothing (already current)"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
