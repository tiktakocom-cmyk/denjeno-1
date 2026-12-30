#!/usr/bin/env python3
"""Exercise the editorial checker against valid and deliberately drifted copies."""
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / 'scripts/sync-editorial-seo.py'


def run(root):
    return subprocess.run([sys.executable, str(root / 'scripts/sync-editorial-seo.py')],
                          cwd=root, capture_output=True, text=True)


# The generated magazine lists must stay in step with the inventory, and the
# outputs must reconcile independently. Site consistency CI runs this file,
# so a drifted generator output fails the PR here.
for command in ([sys.executable, 'scripts/sync-magazine-inventory.py', '--check'],
                [sys.executable, 'scripts/check-magazine-outputs.py'],
                [sys.executable, 'tests/magazine-render-parity.py']):
    result = subprocess.run(command, cwd=ROOT, capture_output=True, text=True)
    assert result.returncode == 0, result.stdout + result.stderr
    print(result.stdout.strip())


with tempfile.TemporaryDirectory() as directory:
    temp = Path(directory)
    (temp / 'scripts').mkdir()
    shutil.copyfile(SCRIPT, temp / 'scripts/sync-editorial-seo.py')
    shutil.copyfile(ROOT / 'scripts/editorial-page-dates.json',
                    temp / 'scripts/editorial-page-dates.json')
    for file in ROOT.rglob('*.html'):
        if any(part in {'node_modules', '.git', 'reports'} for part in file.parts):
            continue
        destination = temp / file.relative_to(ROOT)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(file, destination)
    for name in ('feed.xml', 'llms.txt', 'llms-full.txt', 'sitemap.xml'):
        shutil.copyfile(ROOT / name, temp / name)

    baseline = run(temp)
    assert baseline.returncode == 0, baseline.stderr

    article = temp / 'magazine/air-fryer-cabinetry/index.html'
    original = article.read_text()
    changed = original.replace('datetime="2026-12-15" data-editorial-date="published"',
                               'datetime="2026-12-14" data-editorial-date="published"', 1)
    assert changed != original
    article.write_text(changed)
    failed = run(temp)
    assert failed.returncode != 0 and 'visible published date' in failed.stderr, failed.stderr
    article.write_text(original)

    changed = re.sub(r'<title>.*?</title>', '<title>drifted title</title>', original,
                     count=1, flags=re.S)
    assert changed != original
    article.write_text(changed)
    failed = run(temp)
    assert failed.returncode != 0 and 'page title differs from BlogPosting.headline' in failed.stderr, failed.stderr
    article.write_text(original)

    feed = temp / 'feed.xml'
    original = feed.read_text()
    changed = original.replace('<guid isPermaLink="true">', '<guid isPermaLink="true">drift', 1)
    assert changed != original
    feed.write_text(changed)
    failed = run(temp)
    assert failed.returncode != 0 and 'feed.xml:' in failed.stderr, failed.stderr
    feed.write_text(original)

    compact = temp / 'llms.txt'
    original = compact.read_text()
    url = 'https://www.denjeno.com/magazine/pencil-behind-ear-cabinet-industry/'
    changed = original.replace(url, '', 1)
    assert changed != original
    compact.write_text(changed)
    failed = run(temp)
    assert failed.returncode != 0 and 'llms.txt:' in failed.stderr, failed.stderr

print('Editorial checker accepted the inventory and rejected visible-date, title, RSS and llms drift.')
