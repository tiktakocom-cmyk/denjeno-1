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
      for (const [i, name] of ['mehrshahr-kitchen-full', 'wardrobe-shelves', 'modern-kitchen-project', 'iran-gallery-amt-display'].entries()) {
        // Only the main hero image is eager/preloaded; the three tiles below
        // it are lazy so they do not compete with the hero on first load.
        assert.ok(images[i].name.startsWith(name) && images[i].loading === (i === 0 ? 'eager' : 'lazy'));
      }
      assert.ok(images[0].loaded);
      for (const section of ['#services', '#magazine']) {
        const cards = page.locator(`${section} li img`);
        assert.equal(await cards.count(), 4);
        for (const card of await cards.all()) {
          assert.equal(await card.getAttribute('loading'), 'lazy');
          await card.evaluate(async img => { img.loading = 'eager'; await img.decode(); });
        }
      }
      assert.equal(await page.locator('footer a[href="#contact"].btn').count(), 0);
      assert.equal(await page.locator('footer svg [fill="#25D366"], footer svg [fill="#229ED9"], footer svg [fill="#13B5A2"]').count(), 0);

      assert.equal(await hero.locator('figure:first-of-type').first().evaluate(figure => {
        const image = figure.querySelector('img');
        return getComputedStyle(image).objectPosition === '50% 0%' &&
          figure.querySelector('figcaption').getBoundingClientRect().top >= image.getBoundingClientRect().bottom;
      }), true);
      assert.equal(await page.locator('a[href^="https://nshn.ir/"]').count(), 1);
      assert.equal(await page.locator('#contact a.btn-outline[href="https://nshn.ir/157bvSaENxFTc8"]').isVisible(), true);
      assert.equal(await page.locator('footer a[href*="google.com/preferences/favorites"]').count(), 1);
      assert.equal(await page.locator('a[href^="https://news.google.com/"]').count(), 0);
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
      const consult = page.locator('button[aria-controls="consult-menu"]');
      await consult.click();
      assert.equal(await consult.getAttribute('aria-expanded'), 'true');
      assert.equal(await page.locator('#consult-menu').isVisible(), true);
      await page.keyboard.press('Escape');
      assert.equal(await consult.getAttribute('aria-expanded'), 'false');
      assert.equal(await consult.evaluate(button => document.activeElement === button), true);
      if (width < 1024) {
        const mobile = page.locator('button[aria-controls="mobile-menu"]');
        await mobile.click();
        assert.equal(await page.locator('#mobile-menu').isVisible(), true);
        await consult.click();
        assert.equal(await page.locator('#mobile-menu').isVisible(), false);
        await page.keyboard.press('Escape');
      }
      const projects = page.locator('[data-project-category]');
      const allProjects = await projects.count();
      const filter = page.locator('[data-project-filter]:not([data-project-filter="all"])').first();
      const category = await filter.getAttribute('data-project-filter');
      await filter.click();
      assert.equal(await filter.getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('[data-project-category]:visible').count(), await page.locator(`[data-project-category="${category}"]`).count());
      await page.locator('[data-project-filter="all"]').click();
      assert.equal(await page.locator('[data-project-category]:visible').count(), allProjects);
      const plan = page.locator('[data-project-type]').last();
      await plan.click();
      assert.equal(await page.locator('#home-project').inputValue(), await plan.getAttribute('data-project-type'));
      await page.close();
      console.log(`Homepage UI checks passed at ${width}px.`);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
