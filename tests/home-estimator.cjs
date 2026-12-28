const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { minimum, maximum } = require('../data/cabinet-pricing.json');
const expected = (m, format = String) => `${format(m * minimum)} تا ${format(m * maximum)} میلیون تومان`;
const fa = (n) => new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(n);
const faGrouped = new Intl.NumberFormat('fa-IR').format;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    const noScript = await browser.newPage({ javaScriptEnabled: false });
    await noScript.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
    await noScript.goto(pathToFileURL(path.resolve('index.html')).href);
    assert.match(await noScript.locator('#est-result').textContent(), new RegExp(expected(8, fa)));
    assert.equal(await noScript.locator('#est-meters').inputValue(), '8');
    const cabinetUrl = pathToFileURL(path.resolve('cabinet-price/index.html')).href;
    assert.match(new URL(await noScript.locator('#est-wa-link').getAttribute('href')).searchParams.get('text'), new RegExp(expected(8)));
    await noScript.goto(cabinetUrl);
    assert.equal(await noScript.locator('#est-range').textContent(), expected(8, faGrouped));
    const noScriptCabinetMessage = new URL(await noScript.locator('#est-wa-link').getAttribute('href')).searchParams.get('text');
    assert.match(noScriptCabinetMessage, /متراژ تقریبی: 8 متر طول/);
    assert.match(noScriptCabinetMessage, new RegExp(expected(8)));
    await noScript.close();
    const cabinet = await browser.newPage();
    await cabinet.route('**/*', route => route.request().url().startsWith('file:') ? route.continue() : route.abort());
    await cabinet.goto(cabinetUrl);
    const cabinetMessage = async () => new URL(await cabinet.locator('#est-wa-link').getAttribute('href')).searchParams.get('text');
    assert.match(await cabinetMessage(), /متراژ تقریبی: 8 متر طول/);
    assert.match(await cabinetMessage(), new RegExp(expected(8)));
    for (const width of [390, 1440]) {
      await cabinet.setViewportSize({ width, height: 900 });
      for (const meters of [3, 8, 20]) {
        await cabinet.locator('#est-meters').fill(String(meters));
        assert.equal(await cabinet.locator('#est-range').textContent(), expected(meters, faGrouped));
        assert.match(await cabinetMessage(), new RegExp(`متراژ تقریبی: ${meters} متر طول`));
        assert.match(await cabinetMessage(), new RegExp(expected(meters)));
      }
    }
    await cabinet.close();
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const id of ['est-material', 'est-tier']) {
        await page.locator(`#${id}`).evaluate(select => {
          const style = getComputedStyle(select);
          if (style.direction !== 'rtl' || style.appearance !== 'none' ||
              !['16px 50%', 'left 16px 50%'].includes(style.backgroundPosition) || style.backgroundImage === 'none' ||
              parseFloat(style.paddingLeft) < 44 || parseFloat(style.paddingRight) !== 18) {
            throw new Error(`Unexpected RTL dropdown styles for ${select.id}: ${[style.direction,style.appearance,style.backgroundPosition,style.backgroundImage,style.paddingLeft,style.paddingRight]}`);
          }
        });
      }
      if (width !== 320 && process.env.ESTIMATOR_SCREENSHOT_DIR) {
        await page.locator('#estimator').screenshot({ path: path.join(process.env.ESTIMATOR_SCREENSHOT_DIR, `estimator-rtl-${width}.png`) });
      }
    }
    const result = page.locator('#est-result');
    const message = async () => new URL(await page.locator('#est-wa-link').getAttribute('href')).searchParams.get('text');
    assert.match(await result.textContent(), new RegExp(expected(8, fa)));
    assert.match(await message(), new RegExp(expected(8)));
    await page.locator('#est-meters').fill('10');
    assert.match(await result.textContent(), new RegExp(expected(10, fa)));
    assert.match(await message(), /متراژ تقریبی: 10 متر/);
    assert.match(await message(), new RegExp(expected(10)));
    const range = page.locator('#est-meters');
    await range.press('ArrowLeft');
    assert.equal(await range.inputValue(), '11');
    await range.press('ArrowRight');
    assert.equal(await range.inputValue(), '10');
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await range.scrollIntoViewIfNeeded();
      const box = await range.boundingBox();
      await range.click({ position: { x: box.width - 2, y: box.height / 2 } });
      assert.equal(await range.inputValue(), '3', `Minimum must be on the right at ${width}px`);
      assert.match(await message(), new RegExp(expected(3)));
      await range.click({ position: { x: 2, y: box.height / 2 } });
      assert.equal(await range.inputValue(), '20', `Maximum must be on the left at ${width}px`);
      assert.match(await message(), new RegExp(expected(20)));
    }
    const resultBox = result.locator('..');
    const material = page.locator('#est-material');
    const tier = page.locator('#est-tier');
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready);
      const size = async () => {
        const { width, height } = await resultBox.boundingBox();
        return { width, height };
      };
      const initial = await size();
      for (const amount of ['3', '6', '8', '10', '20']) {
        await range.fill(amount);
        for (const materialIndex of [0, 3]) {
          await material.selectOption({ index: materialIndex });
          for (const tierIndex of [0, 1]) {
            await tier.selectOption({ index: tierIndex });
            assert.match(await message(), new RegExp(expected(Number(amount))));
            assert.deepEqual(await size(), initial, `Result box resized at ${width}px and ${amount}m`);
          }
        }
      }
      assert(await result.evaluate(el => {
        const [amount, unit] = [...el.children].map(node => node.getBoundingClientRect());
        return el.scrollWidth <= el.clientWidth && unit.right <= amount.left &&
          unit.bottom > amount.top && unit.top < amount.bottom;
      }), `Currency must fit on the left of the amount at ${width}px`);
    }
    console.log('Home estimator and WhatsApp message passed at 8m and 10m and RTL endpoints');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
