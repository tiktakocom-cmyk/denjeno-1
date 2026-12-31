const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL, fileURLToPath } = require('node:url');
const { chromium } = require('playwright');

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
    const url = pathToFileURL(path.resolve('services/index.html')).href;
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      const pageImages = page.locator('main img');
      assert.equal(await pageImages.first().getAttribute('fetchpriority'), 'high');
      assert(await pageImages.first().getAttribute('srcset'));
      assert.equal(await page.locator('main img[loading="lazy"]').count(), (await pageImages.count()) - 1);
      const layout = await page.evaluate(async () => {
        const images = [...document.querySelectorAll('main img')];
        await Promise.all(images.map(image => {
          image.loading = 'eager';
          return image.decode().catch(() => {});
        }));
        const table = document.querySelector('#comparison table').parentElement;
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          imageCount: images.length,
          workshopImages: [...document.querySelectorAll('#workshop-standard img')].map(image => image.getAttribute('src')),
          invalidImages: images.filter(image => !image.naturalWidth || !image.alt || /[<>]/.test(image.alt)).map(image => image.src),
          anchors: [...document.querySelectorAll('main[id], main [id]')].map(el => el.id),
          tableOverflow: table.scrollWidth - table.clientWidth,
          links: [...document.querySelectorAll('a[href]')].map(a => a.href),
        };
      });
      assert(layout.overflow <= 0, `Page overflows at ${width}px (${layout.overflow}px)`);
      assert.equal(layout.imageCount, 12);
      assert.deepEqual(layout.invalidImages, []);
      assert.deepEqual(layout.workshopImages, [
        '../images/workshop-production.webp', '../images/workshop-arch-assembly.webp',
      ]);
      for (const id of ['top', 'services-list', 'kitchen', 'wardrobe-closet', 'tv-wall-arch', 'renovation', 'architects', 'workshop-standard', 'comparison']) {
        assert(layout.anchors.includes(id), `Missing service anchor: ${id}`);
      }
      if (width < 640) assert(layout.tableOverflow > 0, 'Table should scroll inside its region');
      if (width === 390) {
        const targets = [...new Set(layout.links.filter(href => href.startsWith('file:')))];
        for (const href of targets) {
          const link = new URL(href);
          let file = link.pathname === '/' ? path.resolve('index.html') : fileURLToPath(link);
          if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
          assert(fs.existsSync(file), `Missing local destination: ${href}`);
          if (link.hash) {
            const id = decodeURIComponent(link.hash.slice(1));
            const ids = [...fs.readFileSync(file,'utf8').matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
            assert(ids.includes(id), `Missing destination anchor: ${href}`);
          }
        }
        console.log(`${targets.length} local services destinations passed`);
      }
      const consult = page.locator('#consult-dropdown-btn');
      await consult.click();
      assert.equal(await consult.getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Escape');
      assert.equal(await consult.getAttribute('aria-expanded'), 'false');
      if (width < 1024) {
        await page.locator('.services-site-header details summary').click();
        assert(await page.getByRole('navigation', { name: 'منوی موبایل' }).isVisible());
      }
      console.log(`Services passed at ${width}px`);
    }
  } finally {
    await browser.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
