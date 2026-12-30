#!/usr/bin/env python3
"""Preview/final parity and managed-article guarantees (Phase 2).

Preview and final must share identical body HTML; allowed differences
are only robots/noindex, canonical and publication metadata in <head>.
Also covers: draft/render-test exclusion from public outputs, publish
refusal for non-published status, duplicate-slug hard error, content
hash guard, and idempotent publish (second run = no diff).
"""
import copy
import json
import re
import shutil
import sys
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load(name, path):
    spec = spec_from_file_location(name, path)
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


renderer = load('renderer', ROOT / 'scripts/render-magazine-preview.py')
inventory = load('inventory', ROOT / 'scripts/sync-magazine-inventory.py')


def body_of(html):
    match = re.search(r'<main id="top".*?</main>', html, re.S)
    assert match, 'main element not found'
    return match.group(0)


def head_of(html):
    return re.search(r'<head>(.*?)</head>', html, re.S).group(1)


# Render test source: converted compare-quotes, excluded from outputs.
source = json.loads(
    (ROOT / 'magazine/content/compare-cabinet-quotes.json').read_text())
assert source['status'] == 'render-test'
assert source['author_id'] == 'hamed-bogheyri' and 'author' not in source
assert source['seo_title'] != source['title']
renderer.validate_managed(source)

preview = renderer.render(source, mode='preview')
# Final rendering of the same source (in memory only; never written,
# the live legacy article must not be replaced by the render test).
final = renderer.render(source, mode='publish')
assert body_of(preview) == body_of(final), 'preview/final body differs'
assert 'noindex' in head_of(preview) and 'canonical' not in head_of(preview)
assert 'noindex' not in head_of(final)
assert 'rel="canonical" href="https://www.denjeno.com/magazine/compare-cabinet-quotes/"' in head_of(final)
assert '"@type": "BlogPosting"' in head_of(final)
assert '"@type": "FAQPage"' in head_of(final)
for marker in ('mag-verdict', 'mag-copyable', 'mag-total-row', 'حرف اوستا',
               'id="article-summary"'):
    assert marker in body_of(final), marker

# Publish refuses draft/render-test.
for status in ('draft', 'render-test'):
    bad = dict(source, status=status)
    try:
        renderer.publish(bad)
    except ValueError:
        pass
    else:
        raise AssertionError(f'publish accepted status {status}')

# Hash guard: content change without deliberate modified_at/hash update.
changed = copy.deepcopy(source)
changed['sections'][0]['blocks'][0]['text'] += ' تغییر'
try:
    renderer.validate_managed(changed)
except ValueError as error:
    assert 'content_hash' in str(error)
else:
    raise AssertionError('hash mismatch accepted')

# Inventory: render-test excluded; published managed articles included.
_, articles = inventory.load_articles()
legacy = json.loads((ROOT / 'data/magazine-inventory.json').read_text())
managed_published = {
    json.loads(path.read_text())['slug']
    for path in (ROOT / 'magazine/content').glob('*.json')
    if json.loads(path.read_text()).get('status') == 'published'
}
assert set(articles) == {a['slug'] for a in legacy['articles']} | managed_published

# Draft exclusion + duplicate slug hard error, via a temporary source.
draft_path = ROOT / 'magazine/content/phase2-parity-draft.json'
try:
    draft = dict(source, slug='phase2-parity-draft', status='draft')
    draft['content_hash'] = renderer.content_hash(draft)
    draft_path.write_text(json.dumps(draft, ensure_ascii=False))
    _, with_draft = inventory.load_articles()
    assert 'phase2-parity-draft' not in with_draft
    assert set(with_draft) == set(articles)
    duplicate = dict(draft, slug='cabinet-measurement-guide',
                     status='published')
    draft_path.write_text(json.dumps(duplicate, ensure_ascii=False))
    try:
        inventory.load_articles()
    except SystemExit as error:
        assert 'duplicate slug' in str(error)
    else:
        raise AssertionError('duplicate slug accepted')
finally:
    draft_path.unlink(missing_ok=True)

# Idempotent publish with every block type, then clean up.
synthetic = {
    'slug': 'phase2-parity-test', 'status': 'published',
    'title': 'مقالهٔ آزمون پاریتی', 'seo_title': 'عنوان سئوی آزمون پاریتی',
    'description': 'توضیح آزمون.', 'category': 'راهنمای کابینت',
    'reading_time': '۱ دقیقه مطالعه', 'author_id': 'hamed-bogheyri',
    'published_at': '2026-12-30T08:00:00+03:30',
    'modified_at': '2026-12-30T08:00:00+03:30',
    'intro': ['مقدمهٔ آزمون.'],
    'cover': source['cover'],
    'sections': [{'title': 'بخش آزمون', 'blocks': [
        {'type': 'text', 'text': 'متن.'},
        {'type': 'quote', 'text': 'سخن نمونه.', 'speaker': 'گویندهٔ نمونه',
         'role': 'نقش نمونه'},
        {'type': 'verdict', 'text': 'نتیجهٔ نمونه.'},
        {'type': 'copyable', 'text': 'متن آماده.'},
        {'type': 'cta', 'heading': 'گام بعدی', 'label': 'مشاوره',
         'href': '../../#contact'},
        {'type': 'checklist', 'items': ['مورد یک']},
        {'type': 'faq', 'items': [['پرسش؟', 'پاسخ.']]},
    ]}],
    'related': [],
}
synthetic['content_hash'] = renderer.content_hash(synthetic)
assert body_of(renderer.render(synthetic, 'preview')) == \
    body_of(renderer.render(synthetic, 'publish'))
destination, changed_first = renderer.publish(synthetic, write=True)
try:
    assert changed_first and destination.is_file()
    _, changed_second = renderer.publish(synthetic, write=True)
    assert not changed_second, 'second publish run produced a diff'
finally:
    shutil.rmtree(destination.parent, ignore_errors=True)

print('Preview/final parity, draft/render-test exclusion, duplicate-slug, '
      'hash guard and idempotent publish all hold.')
