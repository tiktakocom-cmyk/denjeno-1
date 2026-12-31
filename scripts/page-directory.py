#!/usr/bin/env python3
"""Build/check data/page-directory.json from sitemap.xml and live page files.

The directory is the shared before/after baseline: every canonical URL in
sitemap.xml with its real H1, seo_title (<title>) and description presence.
Run with --write to regenerate, --check (default) to verify sync.
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "page-directory.json"
BASE = "https://www.denjeno.com"


def clean(fragment: str) -> str:
    text = re.sub(r"<[^>]+>", " ", fragment)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def page_file(path: str) -> Path:
    rel = path.strip("/")
    return ROOT / (f"{rel}/index.html" if rel else "index.html")


def extract(path: str) -> dict:
    text = page_file(path).read_text(encoding="utf-8", errors="ignore")
    title = re.search(r"<title[^>]*>(.*?)</title>", text, re.S | re.I)
    h1s = re.findall(r"<h1\b[^>]*>(.*?)</h1>", text, re.S | re.I)
    desc = re.search(
        r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)', text, re.I
    ) or re.search(
        r'<meta[^>]+content=["\']([^"\']*)["\'][^>]+name=["\']description', text, re.I
    )
    return {
        "path": path,
        "h1": clean(h1s[0]) if h1s else "",
        "h1_count": len(h1s),
        "seo_title": clean(title.group(1)) if title else "",
        "description": clean(desc.group(1)) if desc else "",
    }


def build() -> dict:
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    paths = re.findall(rf"<loc>{re.escape(BASE)}([^<]*)</loc>", sitemap)
    return {"base": BASE, "page_count": len(paths), "pages": [extract(p) for p in paths]}


def main() -> int:
    data = build()
    rendered = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if "--write" in sys.argv:
        OUT.write_text(rendered, encoding="utf-8")
        print(f"page-directory: wrote {data['page_count']} pages to {OUT.relative_to(ROOT)}")
        return 0
    if not OUT.exists() or OUT.read_text(encoding="utf-8") != rendered:
        print("page-directory: OUT OF SYNC; run: python3 scripts/page-directory.py --write")
        return 1
    print(f"page-directory: OK ({data['page_count']} pages in sync with sitemap)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
