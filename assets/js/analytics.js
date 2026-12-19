(() => {
  // Collect production telemetry only, not visits on local or review deployments.
  if (!['www.denjeno.com', 'denjeno.com'].includes(location.hostname)) return;
  const clarityId = document.currentScript.dataset.clarity;
  const layer = window.dataLayer = window.dataLayer || [];
  if (clarityId) {
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
  }
  const load = (url) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = url;
    document.head.append(script);
  };
  const start = () => {
    layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    load('https://www.googletagmanager.com/gtm.js?id=GTM-PR5ZGC57');
    if (clarityId) load('https://www.clarity.ms/tag/' + encodeURIComponent(clarityId));
  };
  const schedule = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 2000 });
    else window.setTimeout(start, 0);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
})();
