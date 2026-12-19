#!/usr/bin/env python3
"""Run cold Lighthouse navigation audits for the sitemap on a deployed or preview origin."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CATEGORIES = ('performance', 'accessibility', 'best-practices', 'seo')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', required=True, help='Origin, e.g. http://localhost:4179')
    parser.add_argument('--output', type=Path, required=True, help='Directory for raw Lighthouse JSON and a Markdown matrix')
    parser.add_argument('--route', action='append', help='Audit just this path; repeat as needed. Default: whole sitemap')
    parser.add_argument('--lighthouse', default='lighthouse', help='Path to Lighthouse CLI')
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    routes = args.route or list(dict.fromkeys(urlsplit(node.text).path for node in
        ET.parse(ROOT / 'sitemap.xml').findall('.//{*}loc')))
    rows = []
    for index, route in enumerate(routes):
        for mode in ['mobile', 'desktop']:
            output = args.output / f'{index:02d}-{mode}.json'
            output.unlink(missing_ok=True)
            cmd = [args.lighthouse, args.base.rstrip('/') + route, '--quiet', '--output=json',
                   f'--output-path={output}', f'--only-categories={",".join(CATEGORIES)}',
                   '--chrome-flags=' + os.getenv('LIGHTHOUSE_CHROME_FLAGS', '--headless')]
            if mode == 'desktop':
                cmd.append('--preset=desktop')
            subprocess.run(cmd, check=True)
            report = json.loads(output.read_text())
            audits = report['audits']
            scores = [round(report['categories'][k]['score'] * 100) for k in CATEGORIES]
            metrics = [audits[k]['displayValue'] for k in ('first-contentful-paint',
                        'largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time')]
            row = [route, mode, *map(str, scores), *metrics]
            rows.append('| ' + ' | '.join(row) + ' |')
            print(' '.join(row), flush=True)
    summary = ['| Route | Device | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT |',
               '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|', *rows]
    (args.output / 'matrix.md').write_text('\n'.join(summary) + '\n')


if __name__ == '__main__':
    main()
