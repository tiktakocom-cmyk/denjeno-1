const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const cases = [['example.json', 'editorial-technical'], ['example-note.json', 'editorial-note']];
const selectors = ['main h1', 'main a[rel="author"] img', '.mag-cover', '.mag-contents', '.mag-body'];
const fileUrl = file => pathToFileURL(path.resolve(file)).href;

async function check() {
  for (const [file, name] of cases) {
    execFileSync('python3', ['scripts/render-magazine-preview.py', `magazine/templates/${file}`, '--name', name]);
  }
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const geometry = () => page.evaluate(selectors => selectors.map(selector => {
      const { x, width } = document.querySelector(selector).getBoundingClientRect();
      return { x, width };
    }), selectors);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(fileUrl('magazine/cabinet-measurement-guide/index.html'));
      await page.evaluate(() => document.fonts.ready);
      const reference = await geometry();
      for (const [, name] of cases) {
        const label = `${name} at ${width}px`;
        await page.goto(fileUrl(`.arena/${name}/index.html`));
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex, nofollow');
        assert.equal(await page.locator('link[rel="canonical"], script[type="application/ld+json"]').count(), 0);
        assert.equal(await page.locator('footer.denjeno-shared-footer, main h1').count(), 2);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label);
        assert(await page.locator('.mag-contents nav a').evaluateAll(links => links.length && links.every(link => document.getElementById(link.hash.slice(1)))), label);
        await page.locator('main img').evaluateAll(images => Promise.all(images.map(image => { image.loading = 'eager'; return image.decode(); })));
        assert.equal(await page.locator('.mag-body table, .mag-body video, .mag-body details, .mag-body figure, .mag-body aside').count(), name === 'editorial-technical' ? 5 : 0, label);
        assert.equal(await page.locator('main a[rel="author"]:not([aria-hidden]):not([tabindex="-1"])').textContent(), 'مهندس حامد بغیری');
        assert.equal(await page.locator('.editorial-tip img[src$="cabinet-measurement-osta.webp"]').count(), name === 'editorial-technical' ? 1 : 0);
        if (name === "editorial-technical") assert.equal(Math.round((await page.locator(".editorial-tip img").boundingBox()).width), 64, label);
        const actual = await geometry();
        for (const i of reference.keys()) {
          assert(Math.abs(actual[i].x - reference[i].x) < 2 && Math.abs(actual[i].width - reference[i].width) < 2, `${label}: ${selectors[i]} differs from reference`);
        }
        if ([390, 1440].includes(width)) await page.screenshot({ path: `.arena/${name}/${width}.png`, fullPage: true });
        console.log(`${label}: layout, image loading, anchors and optional blocks passed`);
      }
    }
  } finally {
    await browser.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
