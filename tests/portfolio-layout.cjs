const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
    const url = pathToFileURL(path.resolve('portfolio/index.html')).href;
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      const result = await page.evaluate(async () => {
        const images = [...document.querySelectorAll('main img')];
        await Promise.all(images.map(image => {
          image.loading = 'eager';
          return image.decode().catch(() => {});
        }));
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          missingImages: images.filter(image => !image.naturalWidth).map(image => image.src),
          invalidAlts: images.filter(image => !image.alt.trim() || /[<>]/.test(image.alt)).map(image => image.src),
          ids: [...document.querySelectorAll('[id]')].map(node => node.id),
          videos: [...document.querySelectorAll('#iran-gallery video')].map(video => ({
            controls: video.controls,
            preload: video.preload,
            assets: [video.getAttribute('poster'), video.querySelector('source')?.getAttribute('src')],
          })),
        };
      });
      assert(result.overflow <= 0, `Portfolio overflows at ${width}px`);
      assert.deepEqual(result.missingImages, []);
      assert.deepEqual(result.invalidAlts, [], 'Image alt text must be plain text');
      assert.equal(result.ids.length, new Set(result.ids).size);
      for (const id of ['fereshteh', 'iran-gallery', 'taha-clinic', 'azizi', 'rad', 'karimi', 'mehrshahr',
        'damavand', 'pasdaran', 'reza-sadeghi', 'arch-5m', 'joinery-details', 'notable-projects']) {
        assert(result.ids.includes(id), `Missing project anchor: ${id}`);
      }
      assert.equal(result.videos.length, 2);
      for (const { controls, preload, assets } of result.videos) {
        assert(controls && preload === 'none');
        for (const asset of assets) assert(asset && fs.existsSync(path.resolve('portfolio', asset)), `Missing video asset: ${asset}`);
      }
      for (const [category, count] of Object.entries({ residential: 4, commercial: 2, villa: 4, engineering: 2, all: 12 })) {
        const button = page.locator(`[data-filter="${category}"]`);
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator('.portfolio-item:visible').count(), count, `${category} at ${width}px`);
      }
      console.log(`Portfolio passed at ${width}px`);
    }
  } finally {
    await browser.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
