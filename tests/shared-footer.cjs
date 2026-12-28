const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const data = require('../data/footer.json');

(async () => {
  const files = execFileSync('git', ['ls-files', '-z', '*.html']).toString().split('\0')
    .filter(file => file && /<footer\b/.test(readFileSync(file, 'utf8')) && file !== 'index.html');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
      await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
      let reference;
      for (const file of ['index.html', ...files]) {
        await page.goto(pathToFileURL(resolve(file)).href);
        const footer = page.locator('footer');
        await footer.scrollIntoViewIfNeeded();
        const snapshot = await footer.evaluate(async el => {
          await Promise.all([...el.querySelectorAll('img')].map(img => img.decode()));
          await document.fonts.ready;
          const origin = el.getBoundingClientRect();
          return [el, ...el.querySelectorAll('div,nav,h3,p,ul,li,a,img,svg')].map(node => {
            const box = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            return [node.tagName, Math.round(box.x - origin.x), Math.round(box.y - origin.y), Math.round(box.width), Math.round(box.height), style.color, style.backgroundColor];
          });
        });
        if (file === 'index.html') reference = snapshot;
        else assert.deepEqual(snapshot, reference, `${file}: footer layout differs at ${width}px`);
        for (const item of data.google) {
          const link = footer.getByRole('link', { name: new RegExp(item.label) });
          assert.equal(await link.count(), 1, file);
          assert.equal(await link.getAttribute('href'), item.href, file);
          assert.equal(await link.isVisible(), true, file);
        }
        if (file !== 'index.html') {
          const links = footer.getByRole('link');
          assert.equal(await links.first().evaluate(a => a.href), pathToFileURL(resolve('.') + '/').href, file);
          const contact = footer.getByRole('link', { name: 'درخواست مشاوره رایگان' });
          assert.equal(await contact.evaluate(a => a.href), pathToFileURL(resolve('.') + '/').href + '#contact', file);
        }
      }
      await page.close();
      console.log(`Shared footer layout and links passed on ${files.length + 1} pages at ${width}px.`);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
