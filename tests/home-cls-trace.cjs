const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const width of [412, 412, 412, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
      const session = await page.context().newCDPSession(page);
      await session.send('Network.enable');
      await session.send('Network.setCacheDisabled', { cacheDisabled: true });
      await session.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 204800, uploadThroughput: 80000 });
      await session.send('Emulation.setCPUThrottlingRate', { rate: 1.2 });
      await page.addInitScript(() => {
        const selectors = {
          header: 'header', title: '.home-yalda-hero h1', description: '.home-yalda-hero p',
          actions: '.home-yalda-hero a[href="#contact"]', image: '.home-yalda-hero figure',
        };
        const report = window.homeTrace = { geometry: [], shifts: [], lcp: [], fonts: [] };
        let previous;
        function sample() {
          const geometry = Object.fromEntries(Object.entries(selectors).map(([key, selector]) => {
            const node = document.querySelector(selector);
            const rect = (key === 'actions' ? node?.parentElement : key === 'image' ? node?.parentElement : node)?.getBoundingClientRect();
            return [key, rect ? [Math.round(rect.y), Math.round(rect.height)] : null];
          }));
          const json = JSON.stringify(geometry);
          if (json !== previous && geometry.image) {
            report.geometry.push({ time: Math.round(performance.now()), ...geometry });
            previous = json;
          }
          requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
        new PerformanceObserver(list => {
          for (const e of list.getEntries()) if (!e.hadRecentInput) report.shifts.push({
            time: e.startTime, value: e.value, sources: e.sources.map(s => ({
              tag: s.node?.nodeName, classes: s.node?.getAttribute?.('class'),
              from: s.previousRect.toJSON(), to: s.currentRect.toJSON(),
            })),
          });
        }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver(list => {
          for (const e of list.getEntries()) report.lcp.push({ time: e.startTime, url: e.url });
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      });
      const response = await page.goto(process.env.HOME_TRACE_URL || 'https://www.denjeno.com/', { waitUntil: 'domcontentloaded', timeout: 45000 });
      if (!response?.ok()) throw new Error(`Homepage HTTP status: ${response?.status()}`);
      await page.waitForTimeout(8000);
      const result = await page.evaluate(() => {
        const report = window.homeTrace;
        let cls = 0, score = 0, start = -Infinity, last = -Infinity;
        for (const { time, value } of report.shifts) {
          if (time - last >= 1000 || time - start >= 5000) { start = time; score = 0; }
          last = time;
          score += value;
          cls = Math.max(cls, score);
        }
        report.fonts = performance.getEntriesByType('resource').filter(e => e.name.includes('.woff2'))
          .map(e => ({ url: e.name, end: Math.round(e.responseEnd) }));
        return { cls, versionedCSS: document.querySelector('link[href*="home-editorial.css"]')?.getAttribute('href'), ...report };
      });
      console.log(JSON.stringify({ width, url: page.url(), browser: browser.version(), ...result }));
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
