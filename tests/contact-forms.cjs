const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');

const scenarios = [
  { name: 'success', kind: 'success', body: { success: true, stored: true, notified: true } },
  { name: 'rejected', kind: 'error', body: { success: false } },
  { name: 'empty', kind: 'error', body: '' },
  { name: 'invalid-json', kind: 'error', body: 'not JSON' },
  { name: 'empty-object', kind: 'error', body: {} },
  { name: 'null', kind: 'error', body: null },
  { name: 'legacy-success', kind: 'error', body: { success: true } },
  { name: 'stored-unconfirmed', kind: 'warning', body: { success: true, stored: true, notified: false } },
  { name: 'duplicate', kind: 'duplicate', body: { success: true, stored: false, duplicate: true, notified: false } },
  { name: 'honeypot', kind: 'error', body: { success: true, stored: false, duplicate: false, notified: false } },
  { name: 'http-error', kind: 'error', status: 503, body: { success: true, stored: true, notified: true } },
  { name: 'network-error', kind: 'error', network: true },
];

async function routeSite(page, handler) {
  await page.route('**/*', async route => {
    const request = route.request();
    if (request.url().startsWith('file:')) return route.continue();
    if (request.method() !== 'POST' || new URL(request.url()).hostname !== 'script.google.com') return route.abort();
    return handler(route, request);
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const [file, prefix, source] of [['index.html', 'home-contact', 'home'], ['about/index.html', 'contact', 'about']]) {
      for (const scenario of scenarios) {
        const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
        page.setDefaultTimeout(6000);
        const posts = [];
        let release;
        const pending = new Promise(resolve => { release = resolve; });
        try {
          await routeSite(page, async (route, request) => {
            posts.push(request.postDataJSON());
            await pending;
            if (scenario.network) return route.abort();
            const response = {
              status: scenario.status || 200,
              headers: { 'access-control-allow-origin': '*' },
            };
            if (typeof scenario.body === 'string') response.body = scenario.body;
            else response.json = scenario.body;
            return route.fulfill(response);
          });
          await page.goto(pathToFileURL(path.resolve(file)).href);
          const form = page.locator(`#${prefix}-form`);
          const status = page.locator(prefix === 'contact' ? '#contact-form-status' : '#home-contact-status');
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
          // Duplicate submit events while the first request is pending must not duplicate the POST.
          await form.evaluate(el => { el.requestSubmit(); el.requestSubmit(); });
          release();
          await page.waitForFunction(id => !document.querySelector(`#${id} button[type=submit]`).disabled, `${prefix}-form`);
          assert.equal(posts.length, 1);
          assert.equal(posts[0].source, source);
          assert.equal(typeof posts[0].submissionId, 'string');
          assert(posts[0].submissionId.length > 0);
          assert.equal(posts[0].phone, '09120000000');
          assert.equal(posts[0].message, 'توضیحات آزمایشی');

          if (scenario.kind === 'success') {
            assert.equal((await status.locator('p').innerText()).trim(), successText);
            assert.equal(await name.inputValue(), '');
            assert.equal(await notes.inputValue(), '');
            assert(!(await fallback.isVisible()));
          } else if (scenario.kind === 'duplicate') {
            assert.match(await status.innerText(), /قبلاً.*ثبت شده/);
            assert.equal(await name.inputValue(), '');
            assert(!(await fallback.isVisible()));
          } else if (scenario.kind === 'warning') {
            assert.match(await status.innerText(), /ثبت شد.*تأیید ارسال اطلاع‌رسانی/);
            assert.equal(await name.inputValue(), 'نمونهٔ آزمایشی');
            assert(await fallback.isVisible());
          } else {
            assert.match(await status.innerText(), /مشکل مواجه شد|تأیید نشد/);
            assert.equal(await name.inputValue(), 'نمونهٔ آزمایشی');
            assert.equal(await phone.inputValue(), '09120000000');
            assert.equal(await notes.inputValue(), 'توضیحات آزمایشی');
            assert(await fallback.isVisible());
            const target = new URL(await page.locator(`#${prefix}-wa`).getAttribute('href'));
            assert.equal(target.hostname, 'wa.me');
            assert.match(target.searchParams.get('text'), /09120000000/);
            assert.match(target.searchParams.get('text'), /توضیحات آزمایشی/);
          }
          console.log(`${source}: ${scenario.name} passed (mock only)`);
        } finally {
          release();
          await page.close();
        }
      }

      // A retry after a network failure must reuse the attempt ID; a new inquiry
      // after a confirmed success must receive a fresh ID.
      const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
      const posts = [];
      let attempt = 0;
      try {
        await routeSite(page, async (route, request) => {
          posts.push(request.postDataJSON());
          attempt++;
          if (attempt === 1) return route.abort();
          return route.fulfill({
            status: 200,
            headers: { 'access-control-allow-origin': '*' },
            json: { success: true, stored: true, notified: true },
          });
        });
        await page.goto(pathToFileURL(path.resolve(file)).href);
        const form = page.locator(`#${prefix}-form`);
        const button = form.locator('button[type=submit]');
        const status = page.locator(prefix === 'contact' ? '#contact-form-status' : '#home-contact-status');
        await form.locator('[name=name]').fill('نمونهٔ آزمایشی');
        await form.locator('[name=phone]').fill('09120000000');
        await button.click();
        await page.waitForFunction(id => !document.querySelector(`#${id} button[type=submit]`).disabled, `${prefix}-form`);
        assert.match(await status.innerText(), /مشکل مواجه شد/);
        await button.click();
        await page.waitForFunction(id => !document.querySelector(`#${id} button[type=submit]`).disabled, `${prefix}-form`);
        assert.equal(posts.length, 2);
        assert.equal(posts[0].submissionId, posts[1].submissionId);
        assert.equal(await form.locator('[name=name]').inputValue(), '');
        await form.locator('[name=name]').fill('درخواست جدید');
        await form.locator('[name=phone]').fill('09120000000');
        await button.click();
        await page.waitForFunction(id => !document.querySelector(`#${id} button[type=submit]`).disabled, `${prefix}-form`);
        assert.equal(posts.length, 3);
        assert.notEqual(posts[1].submissionId, posts[2].submissionId);
        console.log(`${source}: retry IDs passed (mock only)`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
