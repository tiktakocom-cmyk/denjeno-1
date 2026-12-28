#!/usr/bin/env python3
"""Sync the registered static cabinet price outputs, or report drift without writing."""
import argparse
import json
import re
import sys
from pathlib import Path
from html import unescape
from urllib.parse import quote, unquote

ROOT = Path(__file__).resolve().parents[1]
FA = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')
# Match changed digits too, so manually editing a single rate is detected and repairable.
RANGE = r'[۰-۹0-9]+\s+تا\s+[۰-۹0-9]+'


def check_generated_homepage(text, low, high):
    """Validate the prerendered homepage without patching its hydrated bundle."""
    text = re.sub(r'<!--.*?-->', '', text, flags=re.S)
    price = f'{low} تا {high}'.translate(FA)
    total = f'{8 * low} تا {8 * high}'.translate(FA)
    fields = {
        'schema': (r'"priceRange":\s*"([^"]+)"', f'{price} میلیون تومان به‌ازای هر متر طول کابینت'),
        'summary': (rf'طراحی و اجرای کامل با برآورد اولیهٔ ({RANGE}) میلیون تومان', price),
        'pricing card': (rf'<span\b[^>]*data-price-role="plan"[^>]*>({RANGE})</span>', price),
        'estimator copy': (rf'بازهٔ اولیهٔ دنج نو ({RANGE}) میلیون تومان به‌ازای هر متر طول است\.', price),
        'estimator formula': (rf'۸ متر طول\s*×\s*({RANGE}) میلیون تومان', price),
        'initial estimate': (rf'<span\b[^>]*id="est-amount"[^>]*>({RANGE})</span>', total),
        'slider bounds and default': (r'<input\b(?=[^>]*\bid="est-meters")(?=[^>]*\bmin="3")(?=[^>]*\bmax="20")[^>]*\bvalue="([^"]+)"', '8'),
        'estimator rate source': (r'<input\b(?=[^>]*\bid="est-meters")[^>]*data-rate-min="(\d+)"\s+data-rate-max="(\d+)"', (str(low), str(high))),
    }
    errors = [name for name, (pattern, expected) in fields.items()
              if re.findall(pattern, text) != [expected]]
    links = re.findall(r'<a\b(?=[^>]*\bid="est-wa-link")[^>]*\bhref="https://wa\.me/989224011362\?text=([^"]+)"', text)
    if len(links) != 1 or not unquote(unescape(links[0])).endswith(
            f'\nبازه برآورد اولیه: {8 * low} تا {8 * high} میلیون تومان'):
        errors.append('WhatsApp fallback')
    if errors:
        raise ValueError('generated homepage price drift or missing fields: ' + ', '.join(errors)
                         + '; rebuild from data/cabinet-pricing.json')


def sync(root, write=False, generated_homepage=None):
    rate = json.loads((root / 'data/cabinet-pricing.json').read_text())
    low, high = rate['minimum'], rate['maximum']
    if (type(low) is not int or type(high) is not int or not 0 < low <= high
            or (rate['currency'], rate['unit'], rate['status']) !=
            ('million_toman', 'linear_meter', 'estimate_only')):
        raise ValueError('Invalid cabinet-pricing.json: expected a positive estimate in million toman per linear meter')

    def price(m=1):
        return f'{m * low} تا {m * high}'.translate(FA)

    def amount(prefix, meters=1, suffix=''):
        return (re.escape(prefix) + RANGE + re.escape(suffix), prefix + price(meters) + suffix)

    rates = (r'id="est-meters" data-rate-min="[0-9]+" data-rate-max="[0-9]+"',
             f'id="est-meters" data-rate-min="{low}" data-rate-max="{high}"')

    def whatsapp(match):
        message = unquote(match[2])
        head, sep, _ = message.rpartition('\nبازه برآورد اولیه: ')
        if not sep:
            raise ValueError('Homepage WhatsApp fallback is missing its estimate line')
        return match[1] + quote(f'{head}{sep}{8 * low} تا {8 * high} میلیون تومان', safe='')

    rules = {
        'index.html': [rates,
            amount('"priceRange": "', suffix=' میلیون تومان به‌ازای هر متر طول کابینت"'),
            amount('text-light-secondary-container">', suffix=' میلیون تومان</span>'),
            amount('بازهٔ اولیهٔ دنج نو ', suffix=' میلیون تومان به‌ازای هر متر طول است.'),
            amount('id="est-amount">', 8, '</span>'),
            (r'(id="est-wa-link" href="https://wa\.me/989224011362\?text=)([^"\n]+)', whatsapp),
        ],
        'cabinet-price/index.html': [rates,
            amount('در تهران و کرج، ', suffix=' میلیون تومان به‌ازای هر متر طول،'),
            amount('برآورد اولیهٔ طراحی و اجرای کابینت در دنج نو: ', suffix=' میلیون تومان'),
            amount('بازهٔ بودجهٔ اولیهٔ دنج نو ', suffix=' میلیون تومان به‌ازای هر متر طول است.'),
            amount('برای ۸ متر طول، برآورد حسابی ', 8, ' میلیون تومان است.'),
            amount('text-light-primary font-semibold tabular-nums">', suffix=' میلیون تومان</td>'),
            amount('text-light-on-surface tabular-nums">', 8, ' میلیون تومان؛ برآورد اولیه</td>'),
            amount('id="est-range">', 8, ' میلیون تومان</div>'),
            amount('id="est-p10">', suffix=' م/متر</span>'),
            *(amount(f'{str(m).translate(FA)} متر: ', m, ending) for m, ending in
              [(6, '؛'), (8, '؛'), (10, '؛'), (12, ' میلیون تومان.')]),
            amount('بازهٔ اولیهٔ دنج نو ', suffix=' میلیون تومان به‌ازای هر متر طول است.'),
            amount('برای ۸ متر طول، حاصل ضرب بازهٔ متری دنج نو ', 8, ' میلیون تومان است.'),
            (r'(href="https://wa\.me/989224011362\?text=)([^"\n]+)(?=" id="est-wa-link")', whatsapp),
        ],
        'llms.txt': [amount('بازهٔ برآورد اولیه ', suffix=' میلیون تومان به‌ازای هر متر طول کابینت است')],
        'llms-full.txt': [
            amount('گزینه ایده‌آل برای خانه‌دارهایی که می‌خواهند نتیجه‌ای بی‌نقص و ماندگار داشته باشند.\n\n',
                   suffix=' میلیون تومان\n\nبه‌ازای هر متر طول کابینت'),
            amount('بازهٔ برآورد اولیه\n\n', 8, ' میلیون تومان'),
        ],
    }
    if generated_homepage is not None:
        check_generated_homepage(generated_homepage.read_text(), low, high)
    # Once installed as index.html, the generated HTML is validated, not patched;
    # patching SSR text alone would leave browser-side calculations stale.
    homepage = (root / 'index.html').read_text()
    if '<meta name="denjeno-homepage-build" content="reference">' in homepage:
        check_generated_homepage(homepage, low, high)
        del rules['index.html']
    updates = {}
    for filename, replacements in rules.items():
        path = root / filename
        original = text = path.read_text()
        for pattern, replacement in replacements:
            matches = list(re.finditer(pattern, text))
            if len(matches) != 1:
                raise ValueError(f'{filename}: expected one registered price field, found {len(matches)}: {pattern}')
            match = matches[0]
            expected = replacement(match) if callable(replacement) else replacement
            if match[0] != expected and not write:
                line = text.count('\n', 0, match.start()) + 1
                print(f'{filename}:{line}: price drift; expected {unquote(expected)!r}', file=sys.stderr)
            text = text[:match.start()] + expected + text[match.end():]
        if original != text:
            updates[path] = text
    if write:
        for path, text in updates.items():
            path.write_text(text)
            print(f'Updated {path.relative_to(root)}')
    return write or not updates


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--check', action='store_true')
    mode.add_argument('--write', action='store_true')
    parser.add_argument("--generated-homepage", type=Path, help="also validate a prerendered homepage candidate")
    args = parser.parse_args()
    try:
        if not sync(ROOT, args.write, args.generated_homepage):
            sys.exit('Run: python3 scripts/sync-site-data.py --write')
    except (OSError, ValueError, KeyError) as error:
        sys.exit(f'Site data: {error}')
    print('Cabinet pricing is consistent.')
