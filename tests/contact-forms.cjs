const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const [file, prefix, source] of [['index.html', 'home-contact', 'home'], ['about/index.html', 'contact', 'about']]) {
      for (const scenario of ['success', 'rejected', 'http-error', 'network-error']) {
        const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
        page.setDefaultTimeout(6000);
        const posts = [];
        let release;
        const pending = new Promise(resolve => { release = resolve; });
        try {
          await page.route('**/*', async route => {
            const request = route.request();
            if (request.url().startsWith('file:')) return route.continue();
            if (request.method() !== 'POST' || new URL(request.url()).hostname !== 'script.google.com') return route.abort();
            posts.push(request.postDataJSON());
            await pending;
            if (scenario === 'network-error') return route.abort();
            return route.fulfill({
              status: scenario === 'http-error' ? 503 : 200,
              headers: { 'access-control-allow-origin': '*' },
              json: { success: scenario !== 'rejected', stored: true, notified: true },
            });
          });
          await page.goto(pathToFileURL(path.resolve(file)).href);
          const form = page.locator(`#${prefix}-form`);
          const status = page.locator(prefix === "contact" ? "#contact-form-status" : "#home-contact-status");
          const fallback = page.locator(`#${prefix}-fallback`);
          const button = form.locator('button[type=submit]');
          const name = form.locator('[name=name]');
          const phone = form.locator('[name=phone]');
          const notes = form.locator('[name=message]');
          const successText = source === 'home' ? 'درخواست شما با موفقیت ثبت شد. تیم دنج نو از طریق روش انتخابی با شما تماس می‌گیرد.' : (await status.locator('p').textContent()).trim();
          await name.fill('نمونهٔ آزمایشی');
          await phone.fill('۰۹۱۲۰۰۰۰۰۰۰');
          await notes.fill('توضیحات آزمایشی');
          await button.click();
          await status.getByText(/در حال ارسال/).waitFor();
          assert(await button.isDisabled());
          assert.match(await status.innerText(), /در حال ارسال/);
          // Exercise duplicate submit events while the first request is pending.
          await form.evaluate(el => { el.requestSubmit(); el.requestSubmit(); });
          release();
          await page.waitForFunction(id => !document.querySelector(`#${id} button[type=submit]`).disabled, `${prefix}-form`);
          assert.equal(posts.length, 1);
          assert.equal(posts[0].source, source);
          assert.equal(posts[0].phone, '09120000000');
          assert.equal(posts[0].message, 'توضیحات آزمایشی');
          if (scenario === 'success') {
            assert.equal((await status.locator('p').innerText()).trim(), successText);
            assert.equal(await name.inputValue(), '');
            assert.equal(await notes.inputValue(), '');
            assert(!(await fallback.isVisible()));
          } else {
            assert.match(await status.innerText(), /ارسال درخواست با مشکل مواجه شد/);
            assert.equal(await name.inputValue(), 'نمونهٔ آزمایشی');
            assert.equal(await phone.inputValue(), '09120000000');
            assert.equal(await notes.inputValue(), 'توضیحات آزمایشی');
            assert(await fallback.isVisible());
            const target = new URL(await page.locator(`#${prefix}-wa`).getAttribute('href'));
            assert.equal(target.hostname, 'wa.me');
            assert.match(target.searchParams.get('text'), /09120000000/);
            assert.match(target.searchParams.get('text'), /توضیحات آزمایشی/);
          }
          console.log(`${source}: ${scenario} passed (mock only)`);
        } finally {
          release();
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
