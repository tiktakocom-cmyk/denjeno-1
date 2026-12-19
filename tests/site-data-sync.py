#!/usr/bin/env python3
"""Prove one-page edits fail CI and a source change can be synced, without touching the checkout."""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
paths = ['data/cabinet-pricing.json', 'scripts/sync-site-data.py',
         'index.html', 'cabinet-price/index.html', 'llms-full.txt']
with tempfile.TemporaryDirectory() as directory:
    temp = Path(directory)
    for file in paths:
        destination = temp / file
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(root / file, destination)

    def run(mode):
        return subprocess.run([sys.executable, str(temp / paths[1]), mode],
                              capture_output=True, text=True)

    assert run('--check').returncode == 0
    homepage = temp / 'index.html'
    original = homepage.read_text()
    data_file = temp / paths[0]
    rates = json.loads(data_file.read_text())
    fa = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
    visible = f'{rates["minimum"]} تا {rates["maximum"]} میلیون تومان</span>'.translate(fa)
    changed = original.replace(visible, "۱ تا ۲ میلیون تومان</span>", 1)
    assert changed != original
    homepage.write_text(changed)
    failed = run('--check')
    assert failed.returncode == 1 and 'index.html:' in failed.stderr
    assert homepage.read_text() == changed, '--check must not rewrite working files'
    written = run('--write')
    assert written.returncode == 0, written.stderr
    assert homepage.read_text() == original

    rates['maximum'] += 1
    data_file.write_text(json.dumps(rates))
    failed = run('--check')
    assert failed.returncode == 1
    assert all(f'{file}:' in failed.stderr for file in paths[2:]), failed.stderr
    written = run('--write')
    assert written.returncode == 0, written.stderr
    assert run('--check').returncode == 0
    print('One-page price drift rejected; source change synchronized across every registered output.')
