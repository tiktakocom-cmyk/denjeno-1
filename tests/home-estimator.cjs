const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    const result = page.locator('#est-result');
    const message = async () => new URL(await page.locator('#est-wa-link').getAttribute('href')).searchParams.get('text');
    assert.match(await result.innerText(), /۱۲۰ تا ۱۴۲ میلیون تومان/);
    assert.match(await message(), /120 تا 142 میلیون تومان/);
    await page.locator('#est-meters').fill('10');
    assert.match(await result.innerText(), /۱۵۰ تا ۱۷۷ میلیون تومان/);
    assert.match(await message(), /متراژ تقریبی: 10 متر/);
    assert.match(await message(), /150 تا 177 میلیون تومان/);
    console.log('Home estimator and WhatsApp message passed at 8m and 10m');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
