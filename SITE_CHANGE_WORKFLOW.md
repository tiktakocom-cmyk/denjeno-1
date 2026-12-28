# Site change consistency

Technical reference for the pricing contract. Active approval, change-track, and merge rules are in `AGENTS.md`.

## Cabinet pricing

`data/cabinet-pricing.json` is the source of truth for the estimate range in **million toman per linear meter**, not an offer or quote. Update `minimum` and `maximum` there, then run:

```sh
npm ci --prefix homepage-build --ignore-scripts --no-audit --no-fund
bash scripts/build-homepage.sh
python3 scripts/sync-site-data.py --write
python3 scripts/sync-site-data.py --check
python3 tests/site-data-sync.py
```

Review and commit the source and all generated changes in one PR. The synchronizer rewrites only the explicitly registered price fields: visible ranges and worked examples, initial HTML and slider rate attributes, homepage JSON-LD and WhatsApp fallback, and the registered ranges in `llms.txt` and `llms-full.txt`. The homepage build imports the shared JSON and regenerates both its initial HTML and browser code. The synchronizer validates this generated homepage without patching it. The cabinet-price estimator reads its generated slider rates. Do not edit individual ranges directly. If a content redesign moves or adds a price field, update the registry in `scripts/sync-site-data.py` in that PR; a missing or ambiguous registered field fails the check rather than being silently skipped.

The **Site consistency / site-consistency** workflow runs on every PR and on pushes to `main`. It rebuilds the homepage in the CI checkout and fails if the generated HTML differs from the committed version. It does not deploy. The existing **Site layout / browser** workflow tests both calculators, no-JavaScript output, range endpoints and the generated WhatsApp message without sending it.

Add other shared data (contact details, Neshan, ratings, payment/warranty) as separate validated contracts after confirming the canonical value and intended exceptions. Do not bulk-replace incidental numbers or copy unrelated settings across pages.

## Shared footer

Edit `data/footer.json` for shared footer contact facts and link destinations. Run
`bash scripts/build-homepage.sh` and `python3 scripts/sync-footer.py`, then commit the
rendered HTML with the data change. CI checks for drift. Existing page layouts
remain in their own HTML; footer data is resolved before deployment, not fetched
by the browser. Redirect stubs do not have a footer; the actual 404 page does.
