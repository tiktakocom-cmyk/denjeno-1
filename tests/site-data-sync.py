#!/usr/bin/env python3
"""Prove one-page edits fail CI and a source change can be synced, without touching the checkout."""
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
paths = ['data/cabinet-pricing.json', 'scripts/sync-site-data.py',
         'index.html', 'cabinet-price/index.html', 'llms-full.txt', 'llms.txt']
with tempfile.TemporaryDirectory() as directory:
    temp = Path(directory)
    for file in paths:
        destination = temp / file
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(root / file, destination)

    def run(mode):
        return subprocess.run([sys.executable, str(temp / paths[1]), mode],
                              capture_output=True, text=True)

    generated = 'denjeno-homepage-build' in (temp / 'index.html').read_text()
    if generated:
        shutil.copyfile(root / 'data/footer.json', temp / 'data/footer.json')
        shutil.copytree(root / 'homepage-build', temp / 'homepage-build',
                        ignore=shutil.ignore_patterns('node_modules', 'dist'))
        (temp / 'homepage-build/node_modules').symlink_to((root / 'homepage-build/node_modules').resolve(), target_is_directory=True)
        (temp / 'scripts/build-homepage.sh').write_bytes((root / 'scripts/build-homepage.sh').read_bytes())

    def rebuild():
        result = subprocess.run(['bash', 'scripts/build-homepage.sh'], cwd=temp, capture_output=True, text=True)
        assert result.returncode == 0, result.stdout + result.stderr

    assert run('--check').returncode == 0
    homepage = temp / 'index.html'
    original = homepage.read_text()
    data_file = temp / paths[0]
    rates = json.loads(data_file.read_text())
    fa = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
    visible = f'{rates["minimum"]} تا {rates["maximum"]} میلیون تومان</span>'.translate(fa)
    changed = (re.sub(r'(<span\b[^>]*data-price-role="plan"[^>]*>)[^<]+', r'\g<1>۱ تا ۲', original, count=1)
               if generated else original.replace(visible, "۱ تا ۲ میلیون تومان</span>", 1))
    assert changed != original
    homepage.write_text(changed)
    failed = run('--check')
    assert failed.returncode == 1 and ('index.html:' in failed.stderr or 'generated homepage price drift' in failed.stderr)
    assert homepage.read_text() == changed, '--check must not rewrite working files'
    if generated:
        assert run('--write').returncode == 1 and homepage.read_text() == changed
        rebuild()
    else:
        written = run('--write')
        assert written.returncode == 0, written.stderr
    assert homepage.read_text() == original

    summary = temp / 'llms.txt'
    original_summary = summary.read_text()
    estimate = f'{rates["minimum"]} تا {rates["maximum"]} میلیون تومان'.translate(fa)
    changed_summary = original_summary.replace(estimate, '۱۴ تا ۲۴ میلیون تومان', 1)
    assert changed_summary != original_summary
    summary.write_text(changed_summary)
    failed = run('--check')
    assert failed.returncode == 1 and 'llms.txt:' in failed.stderr
    assert summary.read_text() == changed_summary
    written = run('--write')
    assert written.returncode == 0, written.stderr
    assert summary.read_text() == original_summary

    rates['maximum'] += 1
    data_file.write_text(json.dumps(rates))
    failed = run('--check')
    assert failed.returncode == 1
    if generated:
        assert 'generated homepage price drift' in failed.stderr
        rebuild()
        failed = run('--check')
        assert failed.returncode == 1
    assert all(f'{file}:' in failed.stderr for file in (paths[3:] if generated else paths[2:])), failed.stderr
    written = run('--write')
    assert written.returncode == 0, written.stderr
    assert run('--check').returncode == 0
    print('One-page price drift rejected; source change synchronized across every registered output.')
