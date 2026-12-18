const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    const directories = fs.readdirSync('magazine', { withFileTypes: true });
    const articles = directories.filter(entry => entry.isDirectory())
      .map(entry => path.resolve('magazine', entry.name, 'index.html'))
      .filter(file => fs.existsSync(file));
    assert(articles.length > 0);
    const archiveUrl = pathToFileURL(path.resolve('magazine/index.html')).href;
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
      await page.goto(archiveUrl);
      const cards = page.locator('article.card-link-wrap');
      assert((await cards.count()) >= articles.length, 'Magazine cards missing');
      const archivePaths = [];
      for (const card of await cards.all()) {
        const title = card.locator('h2 a, h3 a');
        const read = card.locator('a.journal-read-link');
        assert.equal(await read.count(), 1, 'Each card must have one reading link');
        const href = await read.getAttribute('href');
        assert.equal(href, await title.getAttribute('href'), 'Title and reading link must share a destination');
        const file = path.resolve('magazine', href, 'index.html');
        assert(articles.includes(file), `Missing destination: ${href}`);
        if (await card.getAttribute('data-category')) archivePaths.push(file);
        assert.match(await read.innerText(), /خواندن مقاله/);
        await read.click({ trial: true, timeout: 3000 });
      }
      assert.deepEqual(archivePaths.sort(), [...articles].sort(), 'Exactly one archive card per article');
      await page.unroute('**/*');
      console.log(`${await cards.count()} magazine reading links passed at ${width}px`);
    }
    // Test the breakpoint itself as well as narrow mobile and wide desktop.
    for (const width of [320, 768, 1023, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      for (const file of articles) {
        const label = `${path.basename(path.dirname(file))} at ${width}px`;
        await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
        await page.goto(pathToFileURL(file).href);
        await page.unroute('**/*');
        const layout = await page.evaluate(() => {
          const grid = document.querySelector('.mag-layout');
          const body = grid.querySelector('.mag-body').getBoundingClientRect();
          const sidebar = grid.querySelector('.mag-contents').getBoundingClientRect();
          const styles = getComputedStyle(grid);
          const links = [...document.querySelectorAll('link[rel="stylesheet"]')];
          const indexOf = name => links.findIndex(link => new URL(link.href).pathname.endsWith('/' + name));
          return {
            columns: styles.gridTemplateColumns.split(/\s+/).length,
            usableWidth: grid.clientWidth - parseFloat(styles.paddingInlineStart) - parseFloat(styles.paddingInlineEnd),
            bodyWidth: body.width, sideWidth: sidebar.width,
            sideScroll: grid.querySelector('.mag-contents').scrollWidth - grid.querySelector('.mag-contents').clientWidth,
            stacked: sidebar.bottom <= body.top,
            beside: sidebar.right <= body.left && Math.abs(sidebar.top - body.top) < 2,
            overflow: document.documentElement.scrollWidth > innerWidth,
            competingClasses: [...grid.classList].filter(name => name.includes('grid-cols-')),
            validOrder: indexOf('site.css') >= 0 && indexOf('magazine-article.css') > indexOf('site.css'),
          };
        });
        if (path.basename(path.dirname(file)) === 'pencil-behind-ear-cabinet-industry') {
          const note = await page.evaluate(() => {
            const cover = document.querySelector('.mag-cover img');
            const summary = document.querySelector('#linkedin .bg-light-primary');
            const screenshot = document.querySelector('#linkedin figure img');
            return {
              cover: cover.getAttribute('src'),
              coverHeight: cover.clientHeight,
              fit: getComputedStyle(cover).objectFit,
              screenshot: screenshot.getAttribute('src'),
              outsideCard: !summary.contains(screenshot),
              label: summary.textContent,
            };
          });
          assert(note.cover.endsWith('/pencil-behind-ear-article-cover.webp'), label);
          assert.equal(note.coverHeight, width < 768 ? 256 : 420, label);
          assert.equal(note.fit, 'contain', label);
          assert(note.screenshot.endsWith('/pencil-behind-ear-linkedin.webp') && note.outsideCard, label);
          assert.match(note.label, /خلاصهٔ مطلب/, label);
          if (width >= 1024) {
            // Equivalent to an 8/4 split on the reference's 12-track, 32px-gap grid.
            assert(Math.abs(layout.bodyWidth - (layout.usableWidth * 2 / 3 - 32 / 3)) < 2, label);
          }
        }
        assert(layout.validOrder, `${label}: component CSS must follow site.css`);
        assert.deepEqual(layout.competingClasses, [], label);
        assert(!layout.overflow && layout.sideScroll <= 1, `${label}: horizontal overflow`);
        if (width >= 1024) {
          assert.equal(layout.columns, 2, label);
          assert(layout.beside && layout.bodyWidth >= layout.usableWidth * 0.6 && layout.sideWidth >= 230, `${label}: columns squeezed: ${JSON.stringify(layout)}`);
        } else {
          assert.equal(layout.columns, 1, label);
          assert(layout.stacked && layout.bodyWidth >= layout.usableWidth - 1, `${label}: mobile layout`);
        }
      }
      console.log(`${articles.length} articles passed at ${width}px`);
    }
  } finally {
    await browser.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
