#!/usr/bin/env python3
"""Independently reconcile magazine article URL sets across real outputs.

This checker deliberately does not read data/magazine-inventory.json.
Equal counts are not enough: the canonical URL set of real article pages
must equal the set in archive cards, ItemList, RSS and sitemap, with no
duplicates anywhere. Featured cards and alias .html redirects are
separated from archive cards and article pages.
"""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://www.denjeno.com/"
ARTICLE_URL = re.compile(r"^https://www\.denjeno\.com/magazine/([a-z0-9-]+)/$")
PERSIAN = str.maketrans("۰۱۲۳۴۵۶۷۸۹", "0123456789")


def main():
    errors = []

    def check_set(label, urls):
        duplicates = sorted({u for u in urls if urls.count(u) > 1})
        if duplicates:
            errors.append(f"{label}: duplicate URLs {duplicates}")
        return set(urls)

    # Real article pages and their canonical URLs.
    pages = []
    dir_aliases = []
    for page in sorted((ROOT / "magazine").glob("*/index.html")):
        markup = page.read_text()
        if 'http-equiv="refresh"' in markup:
            dir_aliases.append(page)
            continue
        match = re.search(r'<link rel="canonical" href="([^"]+)"', markup)
        if not match:
            errors.append(f"{page.relative_to(ROOT)}: missing canonical")
            continue
        canonical = match.group(1)
        expected = f"{ORIGIN}magazine/{page.parent.name}/"
        if canonical != expected:
            errors.append(
                f"{page.relative_to(ROOT)}: canonical {canonical} != {expected}")
        if re.search(r'<meta name="robots" content="[^"]*noindex', markup):
            errors.append(f"{page.relative_to(ROOT)}: article page is noindex")
        pages.append(canonical)
    real = check_set("article pages", pages)

    # Alias redirects are not articles.
    aliases = []
    for alias in sorted((ROOT / "magazine").glob("*.html")):
        if alias.name == "index.html":
            continue
        markup = alias.read_text()
        match = re.search(r'<link rel="canonical" href="([^"]+)"', markup)
        target = match.group(1) if match else None
        if target not in real:
            errors.append(f"{alias.relative_to(ROOT)}: alias target not an article: {target}")
        if 'http-equiv="refresh"' not in markup:
            errors.append(f"{alias.relative_to(ROOT)}: alias has no refresh redirect")
        aliases.append(alias.name)
    for alias in dir_aliases:
        markup = alias.read_text()
        match = re.search(r'<link rel="canonical" href="([^"]+)"', markup)
        target = match.group(1) if match else None
        if target not in real:
            errors.append(f"{alias.relative_to(ROOT)}: alias target not an article: {target}")
        aliases.append(alias.parent.name + "/")

    index = (ROOT / "magazine/index.html").read_text()

    # Archive cards only: journal-card articles. Featured cards live
    # outside the archive grid and are not counted here.
    cards = []
    for match in re.finditer(
            r'<article\b[^>]*class="[^"]*\bjournal-card\b[^"]*"[^>]*>(.*?)</article>',
            index, re.S):
        href = re.search(r'<h3\b[^>]*>\s*<a href="([a-z0-9-]+)/"', match.group(1))
        if not href:
            errors.append("archive card without title link")
            continue
        cards.append(f"{ORIGIN}magazine/{href.group(1)}/")
    card_set = check_set("archive cards", cards)

    itemlist, itemlist_count = [], None
    for payload in re.findall(
            r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', index, re.S):
        try:
            data = json.loads(payload)
        except json.JSONDecodeError:
            errors.append("magazine/index.html: invalid JSON-LD")
            continue
        for node in (data.get("@graph", [data]) if isinstance(data, dict) else data):
            if isinstance(node, dict) and node.get("@type") == "ItemList":
                entries = node.get("itemListElement", [])
                itemlist = [e.get("url") for e in entries]
                itemlist_count = node.get("numberOfItems")
                positions = [e.get("position") for e in entries]
                if positions != list(range(1, len(entries) + 1)):
                    errors.append("ItemList: positions are not consecutive from 1")
    itemlist_set = check_set("ItemList", itemlist)
    if itemlist_count != len(itemlist):
        errors.append(
            f"ItemList: numberOfItems {itemlist_count} != {len(itemlist)} entries")

    feed_root = ET.parse(ROOT / "feed.xml").getroot()
    feed = [item.findtext("link") for item in feed_root.iter("item")]
    feed_set = check_set("RSS", feed)

    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    sitemap_root = ET.parse(ROOT / "sitemap.xml").getroot()
    sitemap_all = [row.findtext("s:loc", namespaces=ns)
                   for row in sitemap_root.findall("s:url", ns)]
    if len(sitemap_all) != len(set(sitemap_all)):
        errors.append("sitemap: duplicate URLs")
    sitemap = [u for u in sitemap_all if u and ARTICLE_URL.match(u)]
    sitemap_set = check_set("sitemap articles", sitemap)

    for label, found in (("archive cards", card_set), ("ItemList", itemlist_set),
                         ("RSS", feed_set), ("sitemap articles", sitemap_set)):
        if found != real:
            errors.append(
                f"{label}: URL set differs from real article pages "
                f"(missing={sorted(real - found)}, extra={sorted(found - real)})")

    # Visible counters must show the real article count.
    count_fa = str(len(real)).translate(str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹"))
    for phrase in (f"{count_fa} پژوهش تخصصی", f"فهرست کامل {count_fa} مقاله",
                   f"نمایش همه {count_fa} مقاله"):
        if phrase not in index:
            errors.append(f"magazine/index.html: visible counter missing: {phrase}")
    journal_count = re.search(r'id="journal-count"[^>]*>([^<]+)<', index)
    if not journal_count or count_fa not in journal_count.group(1):
        errors.append("magazine/index.html: journal-count does not show article count")

    # llms-full: entries are "- آدرس:" slug lines; other URL mentions are
    # in-text references and are reported separately, never counted as entries.
    llms_full = (ROOT / "llms-full.txt").read_text()
    entries = re.findall(
        r"^- آدرس: (https://www\.denjeno\.com/magazine/[a-z0-9-]+/)$", llms_full, re.M)
    entry_set = check_set("llms-full entries", entries)
    references = re.findall(r"https://www\.denjeno\.com/magazine/[a-z0-9-]+/", llms_full)
    if entry_set != real:
        errors.append(
            "llms-full entries: URL set differs from real article pages "
            f"(missing={sorted(real - entry_set)}, extra={sorted(entry_set - real)})")

    if errors:
        print("Magazine output check failed:", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1
    print(
        f"Magazine outputs reconciled: {len(real)} articles across pages, "
        f"archive cards, ItemList, RSS and sitemap; "
        f"{len(aliases)} alias redirects separated; "
        f"llms-full {len(entries)} entries, {len(references)} URL references.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
