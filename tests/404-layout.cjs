const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const notFound = fs.readFileSync(path.join(root, '404.html'), 'utf8');
const notFoundPage = fs.readFileSync(path.join(root, '404-page.html'), 'utf8');
const cases = [
  {
    name: 'custom domain nested URL',
    origin: 'http://www.denjeno.com',
    url: 'http://www.denjeno.com/a/b/missing?from=old#top',
    prefix: '/',
  },
  {
    name: 'GitHub Pages subpath nested URL',
    origin: 'http://tiktakocom-cmyk.github.io',
    url: 'http://tiktakocom-cmyk.github.io/denjeno-1/a/b/missing?from=old#top',
    prefix: '/denjeno-1/',
  },
  {
    name: 'custom domain root URL',
    origin: 'http://www.denjeno.com',
    url: 'http://www.denjeno.com/missing',
    prefix: '/',
  },
  {
    name: 'GitHub Pages subpath root URL',
    origin: 'http://tiktakocom-cmyk.github.io',
    url: 'http://tiktakocom-cmyk.github.io/denjeno-1/missing',
    prefix: '/denjeno-1/',
  },
];

async function checkCase(browser, testCase) {
  const context = await browser.newContext({ viewport: { width: 390, height: 900 } });
  const page = await context.newPage();
  const badRequests = [];
  try {
    await page.route('**/*', async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.resourceType() === 'document') {
        const isErrorPage = url.pathname.endsWith('/404-page.html');
        return route.fulfill({
          status: isErrorPage ? 200 : 404,
          body: isErrorPage ? notFoundPage : notFound,
          contentType: 'text/html',
        });
      }
      if (url.origin !== testCase.origin) return route.abort();
      if (!url.pathname.startsWith(testCase.prefix)) {
        badRequests.push(url.href);
        return route.fulfill({ status: 404, body: 'wrong base' });
      }
      const relative = url.pathname.slice(testCase.prefix.length);
      const file = path.resolve(root, relative);
      if (file.startsWith(root + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()) {
        return route.fulfill({ path: file });
      }
      badRequests.push(url.href);
      return route.fulfill({ status: 404, body: 'missing asset' });
    });
    await page.goto(testCase.url, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => {
        image.loading = 'eager';
        return image.decode().catch(() => {});
      }));
    });
    await page.waitForTimeout(100);
    const result = await page.evaluate(() => ({
      base: document.baseURI,
      styles: [...document.styleSheets].map(sheet => sheet.href),
      images: [...document.images].map(image => ({
        src: image.currentSrc || image.src,
        loaded: image.complete && image.naturalWidth > 0,
      })),
      links: [...document.querySelectorAll('a[href]')].map(link => link.href),
    }));
    const expectedBase = new URL(testCase.prefix, testCase.origin).href;
    assert.equal(result.base, expectedBase, `${testCase.name}: base URI`);
    assert(result.styles.length >= 2, `${testCase.name}: stylesheets missing`);
    for (const href of result.styles) {
      const url = new URL(href);
      assert.equal(url.origin, testCase.origin, `${testCase.name}: stylesheet origin`);
      assert(url.pathname.startsWith(testCase.prefix), `${testCase.name}: stylesheet base`);
    }
    for (const image of result.images) {
      const url = new URL(image.src);
      assert.equal(url.origin, testCase.origin, `${testCase.name}: image origin`);
      assert(url.pathname.startsWith(testCase.prefix), `${testCase.name}: image base`);
      assert(image.loaded, `${testCase.name}: image did not load: ${image.src}`);
    }
    for (const href of result.links) {
      const url = new URL(href);
      if (url.origin === testCase.origin) {
        assert(url.pathname.startsWith(testCase.prefix), `${testCase.name}: link base: ${href}`);
      }
    }
    assert.deepEqual(badRequests, [], `${testCase.name}: failed local requests`);
    console.log(`404 layout passed: ${testCase.name}`);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const testCase of cases) await checkCase(browser, testCase);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
