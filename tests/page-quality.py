#!/usr/bin/env python3
"""Quality gate for every canonical page (not only the homepage).

Fail: missing file, not exactly one H1, empty seo_title, seo_title == H1,
missing meta description, duplicate seo_title, directory out of sync.
Warn: seo_title differs from H1 only by a brand suffix (Act item, PDCA).
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import importlib.util

spec = importlib.util.spec_from_file_location("page_directory", ROOT / "scripts" / "page-directory.py")
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

BRAND_SUFFIXES = (" | دنج نو", " | مجله دنج نو")


def main() -> int:
    sync = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "page-directory.py"), "--check"],
        capture_output=True, text=True,
    )
    errors, warnings = [], []
    if sync.returncode:
        errors.append(sync.stdout.strip() or "page directory out of sync")

    data = mod.build()
    seen_titles = {}
    for page in data["pages"]:
        path = page["path"]
        if not mod.page_file(path).exists():
            errors.append(f"{path}: file missing")
            continue
        if page["h1_count"] != 1:
            errors.append(f"{path}: expected exactly one H1, found {page['h1_count']}")
        if not page["seo_title"]:
            errors.append(f"{path}: seo_title empty")
        if page["seo_title"] and page["seo_title"] == page["h1"]:
            errors.append(f"{path}: seo_title must stay separate from H1")
        if not page["description"]:
            errors.append(f"{path}: meta description missing")
        if page["seo_title"] in seen_titles:
            errors.append(f"{path}: duplicate seo_title also on {seen_titles[page['seo_title']]}")
        seen_titles[page["seo_title"]] = path
        for suffix in BRAND_SUFFIXES:
            if page["seo_title"] == page["h1"] + suffix:
                warnings.append(f"{path}: seo_title differs from H1 only by brand suffix")

    for warning in warnings:
        print(f"WARN {warning}")
    if errors:
        for error in errors:
            print(f"FAIL {error}")
        print(f"page-quality: FAIL ({len(errors)} errors, {len(warnings)} warnings, {data['page_count']} pages)")
        return 1
    print(f"page-quality: PASS ({data['page_count']} pages, {len(warnings)} brand-suffix warnings)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
