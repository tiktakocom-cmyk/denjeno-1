const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const width of [390, 796, 1024, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
      await page.goto(pathToFileURL(path.resolve('index.html')).href);
      const hero = page.locator('.home-yalda-hero');
      const images = await hero.locator('figure img').evaluateAll(nodes => nodes.map(img => ({
        name: new URL(img.currentSrc).pathname.split('/').pop(), loading: img.loading, loaded: img.complete && img.naturalWidth > 0,
      })));
      assert.equal(images.length, 4);
      for (const [i, name] of ['home-kitchen-neoclassic', 'wardrobe-shelves', 'modern-kitchen-project', 'iran-gallery-amt-display'].entries()) {
        assert.ok(images[i].name.startsWith(name) && images[i].loaded && images[i].loading === 'eager');
      }
      assert.equal(await hero.locator('figure:first-of-type').first().evaluate(figure => {
        const image = figure.querySelector('img');
        return getComputedStyle(image).objectPosition === '100% 100%' &&
          figure.querySelector('figcaption').getBoundingClientRect().top >= image.getBoundingClientRect().bottom;
      }), true);
      assert.equal(await page.locator('a[href^="https://nshn.ir/"]').count(), 1);
      assert.equal(await page.locator('#contact a.btn-brass[href="https://nshn.ir/157bvSaENxFTc8"]').isVisible(), true);
      assert.equal(await page.locator('a[href*="google.com/preferences/favorites"], a[href^="https://news.google.com/"]').count(), 0);
      const news = page.getByRole('link', { name: 'دنج نو در Google News', exact: true });
      assert.equal(await news.count(), 1);
      const newsUrl = new URL(await news.getAttribute('href'));
      assert.equal(newsUrl.origin + newsUrl.pathname, 'https://www.google.com/search');
      assert.equal(newsUrl.searchParams.get('q'), 'site:denjeno.com');
      assert.equal(newsUrl.searchParams.get('tbm'), 'nws');
      assert.equal(await page.getByText("امتیاز دنج نو در گوگل: ۵ از ۵، بر پایهٔ ۳۶ رأی", { exact: true }).count(), 1);
      assert.equal(await page.locator("#contact").getByText(/امتیاز دنج نو در گوگل/).count(), 0);
      const selects = await page.locator('#home-contact-form select').evaluateAll(nodes => nodes.map(node => getComputedStyle(node).direction === 'rtl' && node.clientWidth > 0));
      assert.deepEqual(selects, [true, true]);
      assert.equal(await page.locator('#estimator input[type=radio]').count(), 6);
      assert.equal(await page.locator('#winter-grandpa').evaluate(node => getComputedStyle(node).display === 'none'), width < 1024);
      assert.equal(await page.locator('.home-winter-note').isVisible(), width < 1024);
      const faq = page.locator('#home-faq details');
      assert.equal(await faq.count(), 5);
      await faq.first().locator('summary').focus();
      await page.keyboard.press('Enter');
      assert.equal(await faq.first().getAttribute('open'), '');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), true);
      await page.close();
      console.log(`Homepage UI checks passed at ${width}px.`);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
