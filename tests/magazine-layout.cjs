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
      .filter(file => fs.existsSync(file))
      // Redirect alias directories are not articles.
      .filter(file => !fs.readFileSync(file, 'utf8').includes('http-equiv="refresh"'));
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
        const articleMain = fs.readFileSync(file, 'utf8').split('<main', 2)[1];
        const officialMinutes = articleMain.match(/([۰-۹]+) دقیقه مطالعه/)?.[1];
        assert(officialMinutes && (await card.innerText()).includes(officialMinutes + ' دقیقه'), `Reading time differs: ${href}`);
        if (await card.getAttribute('data-category')) archivePaths.push(file);
        assert.match(await read.innerText(), /خواندن مقاله/);
        await read.click({ trial: true, timeout: 3000 });
      }
      assert.deepEqual(archivePaths.sort(), [...articles].sort(), 'Exactly one archive card per article');
      await page.unroute('**/*');
      console.log(`${await cards.count()} magazine reading links passed at ${width}px`);
    }
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
      await page.goto(archiveUrl);
      const pageImages = page.locator('.journal-editorial img');
      assert.equal(await pageImages.first().getAttribute('fetchpriority'), 'high');
      assert(await pageImages.first().getAttribute('srcset'));
      assert.equal(await page.locator('.journal-editorial img[loading="lazy"]').count(), (await pageImages.count()) - 1);
      const layout = await page.evaluate(async () => {
        const images = [...document.querySelectorAll('.journal-editorial img')];
        await Promise.all(images.map(image => { image.loading = 'eager'; return image.decode().catch(() => {}); }));
        const data = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
        const list = data['@graph'].find(node => node['@type'] === 'ItemList');
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          images: images.filter(image => image.naturalWidth && image.alt && new URL(image.src).protocol === 'file:').length,
          schemaOrder: list.itemListElement.map(entry => new URL(entry.url).pathname),
          schemaPositions: list.itemListElement.map(entry => entry.position),
          visibleOrder: [...document.querySelectorAll('.journal-card .journal-read-link')].map(link => '/magazine/' + link.getAttribute('href')),
        };
      });
      assert(!layout.overflow, `Magazine archive overflows at ${width}px`);
      assert.equal(layout.images, articles.length + 4);
      assert.deepEqual(layout.schemaOrder, layout.visibleOrder);
      assert.deepEqual(layout.schemaPositions, Array.from({length: articles.length}, (_, i) => i + 1));
      await page.locator('.journal-tab[data-filter="materials"]').click();
      assert.equal(await page.locator('.journal-card:visible').count(), 4);
      await page.locator('.hot-tag[data-search-term="رنگ"]').click();
      assert.equal(await page.locator('#journal-search-input').inputValue(), 'رنگ');
      assert((await page.locator('.journal-card:visible').count()) > 0);
      await page.locator('#journal-search-input').fill('not-a-real-query-10');
      assert(await page.locator('#journal-empty').isVisible());
      await page.locator('#journal-reset-btn').click();
      assert.equal(await page.locator('.journal-card:visible').count(), articles.length);
      if (width === 390) {
        await page.locator('#magazine-mobile-menu summary').click();
        await page.locator('#magazine-mobile-menu [data-topic="pricing"]').click();
        assert.equal(await page.locator('.journal-card:visible').count(), 2);
        // The shared menu closes in a zero-delay callback after the topic click.
        await page.waitForFunction(() => !document.querySelector('#magazine-mobile-menu').open);
        assert.equal(await page.locator('#magazine-mobile-menu').getAttribute('open'), null);
      }
      await page.unroute('**/*');
      console.log(`Magazine archive search, filters, images and metadata passed at ${width}px`);
    }
    // The consultation must stay visible even when the contents need their own scroll.
    for (const [width, height] of [[1568, 702], [1366, 600]]) {
      await page.setViewportSize({ width, height });
      await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
      for (const file of articles) {
        const label = `${path.basename(path.dirname(file))} sidebar at ${width}×${height}`;
        await page.goto(pathToFileURL(file).href);
        await page.evaluate(async () => {
          await document.fonts.ready;
          const top = document.querySelector('.mag-layout').getBoundingClientRect().top + scrollY;
          scrollTo({ top: top + 160, behavior: 'instant' });
        });
        const sidebar = page.locator('.mag-contents');
        const toc = sidebar.locator('nav');
        const cta = sidebar.locator('a[href*="wa.me"]').or(sidebar.getByRole('link', { name: /درخواست مشاوره/ })).first();
        const initial = await sidebar.boundingBox();
        await page.evaluate(() => scrollBy({ top: 100, behavior: 'instant' }));
        assert.equal(await sidebar.evaluate(el => getComputedStyle(el).position), 'sticky', label);
        assert(Math.abs((await sidebar.boundingBox()).y - initial.y) < 2, label);
        assert.equal(await sidebar.evaluate(el => getComputedStyle(el).overflowY), 'visible', label);
        const button = await cta.boundingBox();
        assert(button && button.y >= 0 && button.y + button.height <= height, `${label}: clipped consultation link`);
        await toc.locator('a').last().focus();
        assert(await toc.evaluate(nav => {
          const link = document.activeElement.getBoundingClientRect();
          const bounds = nav.getBoundingClientRect();
          return link.top >= bounds.top - 1 && link.bottom <= bounds.bottom + 1;
        }), `${label}: final section link is not visible on focus`);
        await page.keyboard.press('Tab');
        assert(await cta.evaluate(el => el === document.activeElement), `${label}: consultation is not next in keyboard order`);
      }
      await page.unroute('**/*');
      console.log(`${articles.length} sticky sidebars passed at ${width}×${height}`);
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
            validOrder: indexOf('site.css') >= 0 && indexOf('magazine-article.css') > indexOf('site.css'), faq: [...document.querySelectorAll('.mag-body details')].every(item => item.classList.contains('mag-faq')) && [...document.querySelectorAll('.mag-body .mag-faq')].every(item => { const summary = item.querySelector(':scope > summary'); const answer = summary.nextElementSibling; const style = getComputedStyle(summary); const mark = getComputedStyle(summary, '::after'); const itemStyle = getComputedStyle(item); const answerStyle = getComputedStyle(answer); return style.display === 'flex' && style.justifyContent === 'space-between' && ['flex-start', 'flow-start'].includes(style.alignItems) && summary.getBoundingClientRect().height >= 66 && style.fontSize === '17px' && style.lineHeight === '30px' && style.fontWeight === '700' && style.color === 'rgb(30, 58, 47)' && mark.width === '30px' && mark.height === '30px' && mark.borderTopColor === 'rgb(181, 148, 91)' && itemStyle.borderBottomColor === 'rgb(222, 212, 195)' && answerStyle.fontSize === '16px' && answerStyle.lineHeight === '32px' && answerStyle.color === 'rgb(74, 82, 77)'; }),
          };
        });
        if (path.basename(path.dirname(file)) === 'pencil-behind-ear-cabinet-industry') {
          const note = await page.evaluate(() => {
            const cover = document.querySelector('.mag-cover img');
            const summary = document.querySelector('#linkedin .bg-light-primary');
            const screenshot = document.querySelector('#linkedin figure img');
            return {
              cover: cover.getAttribute('src'),
              coverHeight: cover.clientHeight, coverWidth: cover.clientWidth,
              fit: getComputedStyle(cover).objectFit,
              screenshot: screenshot.getAttribute('src'),
              outsideCard: !summary.contains(screenshot),
              label: summary.textContent,
            };
          });
          assert(note.cover.endsWith('/pencil-behind-ear-article-cover.webp'), label);
          assert(note.coverWidth <= 720 && Math.abs(note.coverWidth / note.coverHeight - (width < 768 ? 4 / 3 : 16 / 9)) < 0.02, label);
          assert.equal(note.fit, 'cover', label);
          assert(note.screenshot.endsWith('/pencil-behind-ear-linkedin.webp') && note.outsideCard, label);
          assert.match(note.label, /خلاصهٔ مطلب/, label);
          if (width >= 1024) {
            // Equivalent to an 8/4 split on the reference's 12-track, 32px-gap grid.
            assert(layout.bodyWidth <= 720.5, label);
          }
        }
        if (path.basename(path.dirname(file)) === 'cabinet-measurement-guide') {
          assert.equal(await page.locator('#sec-7 table tbody tr').count(), 7, label);
          assert.equal(await page.locator('#sec-7 a').first().getAttribute('href'), 'https://www.denjeno.com/#estimator', label);
          assert.equal(await page.locator('#sec-7 a').last().getAttribute('href'), 'https://www.denjeno.com/cabinet-price/', label);
          assert.equal(await page.locator('a[rel="author"]:not([aria-hidden])').textContent(), 'مهندس حامد بغیری', label);
          for (const selector of ['img[src$="cabinet-measurement-cover.webp"]']) {
            const image = page.locator(selector);
            await image.evaluate(node => node.decode());
            assert.equal(await image.count(), 1, label);
          }
          for (const selector of ['#sec-2 svg[role="img"]', '#sec-3 svg[role="img"]']) {
            const diagram = page.locator(selector);
            assert.equal(await diagram.count(), 1, label);
            assert((await diagram.boundingBox()).width > 0, label);
          }
          assert(await page.locator('.mag-contents nav a').evaluateAll(links => links.every(link => document.getElementById(link.hash.slice(1)))), label);
        }
        if (path.basename(path.dirname(file)) === 'osta-edar-and-voroojak') {
          const photos = page.locator('main img');
          assert.equal(await photos.count(), 4, label);
          const player = page.locator('#sec-reels video[controls][playsinline][preload="none"]');
          assert.equal(await player.count(), 1, label);
          assert.match(await player.locator('source').getAttribute('src'), /osta-voroojak-first-meeting\.mp4$/, label);
          assert.equal(await page.locator('#sec-reels iframe, #sec-reels a[href*="aparat"]').count(), 0, label);
          const sources = await photos.evaluateAll(async images => {
            for (const image of images) image.loading = "eager";
            await Promise.all(images.map(image => image.decode()));
            return images.map(image => image.getAttribute('src'));
          });
          assert.equal(new Set(sources).size, sources.length, label);
        }
        const spec = await page.evaluate(() => ({ h1: parseFloat(getComputedStyle(document.querySelector('.mag-page h1')).fontSize), body: parseFloat(getComputedStyle(document.querySelector('.mag-body')).fontSize), bodyWidth: document.querySelector('.mag-body').getBoundingClientRect().width, author: (() => { const img = document.querySelector('a[rel="author"] > img'); if (!img) return null; const style = getComputedStyle(img); const rect = img.getBoundingClientRect(); return { width: rect.width, height: rect.height, radius: style.borderTopLeftRadius, fit: style.objectFit, position: style.objectPosition, transform: style.transform }; })() })); assert.equal(spec.h1, width < 768 ? 30 : width < 1280 ? 40 : 44, label); assert.equal(spec.body, width < 768 ? 17 : 18, label); assert(width < 768 || width >= 1024 ? spec.bodyWidth <= 720.5 : true, label); assert(layout.validOrder, `${label}: component CSS must follow site.css`);      assert(!spec.author || (spec.author.width === 48 && spec.author.height === 48 && spec.author.radius === '24px' && spec.author.fit === 'cover' && ['50% 20%', '50% 25%'].includes(spec.author.position) && spec.author.transform === 'none'), `${label}: author avatar must keep its pre-circular 48px rounded-xl crop`); assert(layout.faq, `${label}: FAQ must use the homepage-style 66px row, circled plus at inline-end, divider and answer type`);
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
