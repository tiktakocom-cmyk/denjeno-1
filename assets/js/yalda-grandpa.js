(() => {
  const root = document.querySelector('#yalda-grandpa');
  const main = document.querySelector('main');
  if (!root || !main) return;
  if (main.classList.contains('mag-page')) {
    const button = root.querySelector('.grandpa-character');
    const bubble = root.querySelector('.grandpa-bubble');
    const close = root.querySelector('.grandpa-close');
    const header = document.querySelector('header');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let revealMessage;
    root.classList.add('grandpa-article');
    function setMessage(open) {
      bubble.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    }
    function align() {
      root.style.setProperty('--grandpa-article-top', `${Math.max(0, header?.getBoundingClientRect().bottom || 0) + 12}px`);
    }
    function start() {
      window.setTimeout(() => {
        align();
        root.hidden = false;
        revealMessage = window.setTimeout(() => setMessage(true), reduceMotion.matches ? 0 : 1350);
      }, 3000);
    }
    button.addEventListener('click', () => { clearTimeout(revealMessage); setMessage(bubble.hidden); });
    close.addEventListener('click', () => { setMessage(false); button.focus({preventScroll: true}); });
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !bubble.hidden) close.click();
    });
    window.addEventListener('resize', align);
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, {once:true});
    return;
  }
  const selector = 'figure.rounded-xl, #services a.rounded-xl, #portfolio article, #pricing .rounded-xl, #estimator .rounded-xl, article.rounded-xl, section .rounded-xl';
  const candidates = [...main.querySelectorAll(selector)].filter(node => !node.closest('form, #contact, #estimator'));
  const roofs = candidates.filter(node => !candidates.some(other => other !== node && other.contains(node)));
  if (!roofs.length) roofs.push(main.querySelector('section') || main);
  const quietZones = 'form, #contact, #estimator, #price-estimator';
  const character = root.querySelector('.grandpa-character');
  const frame = root.querySelector('.grandpa-frame');
  const bubble = root.querySelector('.grandpa-bubble');
  const close = root.querySelector('.grandpa-close');
  const copy = root.querySelector('.grandpa-copy');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const welcome = copy.textContent;
  const messages = [welcome, 'یلدات مبارک بابا! یه انار مهمون من؛ برای طراحی آشپزخونه‌ات هم روی دنج نو حساب کن.', 'خونه‌تون گرم و دلتون شاد! اگه برای کابینت ایده می‌خوای، بیا با هم گپ بزنیم.'];
  const sprites = ['idle', 'walk-1', 'walk-2', 'offer'].map(name => new URL(`${name}.webp`, frame.src).href);
  const mobileSource = root.querySelector('[data-grandpa-mobile]');
  const mobileMedia = mobileSource && matchMedia(mobileSource.media);
  const mobileSprites = mobileSource && sprites.map(src => new URL('mobile/' + src.split('/').pop(), src).href);
  const activeSprites = () => mobileMedia?.matches ? mobileSprites : sprites;
  const stageAssets = root.hasAttribute('data-stage-assets');
  const warm = src => {
    const image = new Image();
    if (stageAssets) image.fetchPriority = 'low';
    image.src = src;
  };
  if (!stageAssets) sprites.forEach(warm);
  let prepared = false;
  function prepareAssets() {
    if (!stageAssets || prepared) return;
    prepared = true;
    root.querySelectorAll('img[data-src]').forEach(image => {
      image.fetchPriority = 'low';
      image.src = image.dataset.src;
    });
    if (!motion.matches) activeSprites().slice(1, 3).forEach(warm);
  }
  let box = roofs[0], target, phase = 'peek', elapsed = 0, last, x = 0, y = 0;
  let side = 1, dismissed = false, hovered = false, message = 0, offerUntil = 0, origin, destination, landingSide;
  let headerBottom = 0, artWidth = 48, artHeight = 88, bubbleWidth = 220, bubbleHeight = 145;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
  const smooth = t => t * t * (3 - 2 * t);
  let raf, visited = 1, quiet = false, settled = false;
  function measure() {
    artWidth = character.offsetWidth;
    artHeight = character.offsetHeight;
    headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom || 0;
  }
  function location(node, edge) {
    const rect = node.getBoundingClientRect();
    const padding = Math.min(rect.width / 2, artWidth / 2 + 7);
    return { x: clamp(edge > 0 ? rect.right - padding : rect.left + padding, artWidth / 2 + 6, innerWidth - artWidth / 2 - 6), y: rect.top + scrollY };
  }
  function choose() {
    return roofs.filter(node => {
      const rect = node.getBoundingClientRect();
      return node !== box && rect.top >= Math.max(0, headerBottom) + artHeight && rect.top <= innerHeight - 20 && rect.width >= artWidth;
    }).flatMap(node => [-1, 1].map(entry => ({ node, entry, point: location(node, entry) })))
      .sort((a, b) => Math.hypot(a.point.x - x, a.point.y - y) - Math.hypot(b.point.x - x, b.point.y - y))[0];
  }
  function state(next) { phase = next; elapsed = 0; }
  function pose(name, sprite = 0) {
    if (root.dataset.pose !== name) root.dataset.pose = name;
    if (mobileSource && mobileSource.srcset !== mobileSprites[sprite]) mobileSource.srcset = mobileSprites[sprite];
    if (frame.src !== sprites[sprite]) frame.src = sprites[sprite];
  }
  function positionBubble() {
    const gap = artWidth / 2 + 10;
    const left = x - gap - bubbleWidth >= 8 || innerWidth - x < x;
    const bx = clamp(left ? x - gap - bubbleWidth : x + gap, 8, innerWidth - bubbleWidth - 8);
    const minTop = scrollY + Math.max(8, headerBottom + 6);
    const by = clamp(y - bubbleHeight, minTop, scrollY + innerHeight - bubbleHeight - 8);
    bubble.dataset.side = left ? 'left' : 'right';
    bubble.style.left = `${bx - x}px`;
    bubble.style.top = `${by - y}px`;
    bubble.style.setProperty('--tail-y', `${clamp(y - artHeight * .62 - by, 12, bubbleHeight - 12)}px`);
  }
  function showBubble(show) {
    if (bubble.hidden === show) {
      bubble.hidden = !show;
      character.setAttribute('aria-expanded', String(show));
      if (show) { bubbleWidth = bubble.offsetWidth; bubbleHeight = bubble.offsetHeight; }
    }
    if (show) positionBubble();
  }
  function park() {
    if (phase === 'jump' && target) { box = target; side = landingSide; }
    if (phase === 'walk' && elapsed > 0) {
      const near = location(box, side);
      const far = location(box, -side);
      if (Math.abs(x - far.x) < Math.abs(x - near.x)) side = -side;
    }
    settled = true;
    state('rest');
  }
  function draw(now) {
    const focused = root.contains(document.activeElement);
    if (!hovered && !focused && now >= offerUntil) elapsed += Math.min(now - (last ?? now), 50);
    last = now;
    const edge = location(box, side), far = location(box, -side);
    let show = false, lean = 0, bob = 0, facing = 1;
    if (phase === 'peek') {
      if (elapsed >= 900) prepareAssets();
      const rise = smooth(clamp(elapsed / 600, 0, 1));
      const climb = smooth(clamp((elapsed - 1400) / 850, 0, 1));
      const cover = (.98 - .28 * rise) * (1 - climb);
      x = edge.x; y = edge.y + artHeight * cover;
      lean = elapsed >= 600 && elapsed < 1400 ? Math.sin((elapsed - 600) / 800 * Math.PI * 2) * 4 : 0;
      root.style.setProperty('--grandpa-clip', `${cover * 100}%`);
      pose('peek');
      if (elapsed >= 2250) state('walk');
    } else if (phase === 'walk') {
      const duration = clamp(Math.abs(far.x - edge.x) * 22, 1700, 6200);
      const t = clamp(elapsed / duration, 0, 1);
      const stride = elapsed / 275;
      const frames = [1, 0, 2, 0];
      x = edge.x + (far.x - edge.x) * smooth(t); y = edge.y;
      facing = side;
      lean = -side * Math.sin(Math.PI * t) * 2;
      bob = -Math.sin(Math.PI * t) * Math.abs(Math.sin(Math.PI * stride / 2)) * 2;
      pose('walk', frames[Math.floor(stride) % frames.length]);
      if (t >= 1) { side = -side; state('rest'); }
    } else if (phase === 'jump') {
      const t = clamp(elapsed / 1150, 0, 1);
      const dx = destination.x - origin.x, dy = destination.y - origin.y;
      const peak = clamp(44 + Math.abs(dx) * .08 + Math.abs(dy) * .14, 54, 106);
      x = origin.x + dx * smooth(t);
      y = origin.y + dy * t - 4 * peak * t * (1 - t);
      facing = dx > 0 ? -1 : 1;
      lean = -facing * Math.sin(Math.PI * t) * 4;
      pose('jump', t < .75 ? 1 : 0);
      if (t >= 1) { box = target; side = landingSide; visited++; state('walk'); }
    } else {
      prepareAssets();
      x = edge.x; y = edge.y;
      pose(quiet || (settled && now >= offerUntil) ? 'idle' : now < offerUntil ? 'offer' : 'rest', !quiet && now < offerUntil ? 3 : 0);
      show = !dismissed && !quiet;
      if (!settled && !motion.matches && !focused && !hovered && now >= offerUntil && elapsed >= 8500) {
        const next = visited < 2 ? choose() : null;
        if (next) { origin = {x, y}; destination = next.point; target = next.node; landingSide = next.entry; state('jump'); }
        else if (visited >= 2 || elapsed >= 12500) park();
      }
    }
    frame.style.setProperty('--grandpa-facing', facing);
    frame.style.setProperty('--grandpa-lean', `${lean}deg`);
    frame.style.setProperty('--grandpa-bob', `${bob}px`);
    root.style.transform = `translate3d(${x}px,${y}px,0)`;
    const roofClear = y - scrollY - artHeight >= Math.max(0, headerBottom) + 4;
    root.style.visibility = roofClear ? '' : 'hidden';
    showBubble(show && roofClear && (focused || y < scrollY + innerHeight));
    raf = requestAnimationFrame(draw);
  }
  character.addEventListener('click', () => {
    if (quiet) return;
    if (phase === 'jump' && target) { box = target; side = landingSide; }
    state('rest'); dismissed = false; message = (message + 1) % messages.length;
    copy.textContent = messages[message]; offerUntil = performance.now() + 1750;
  });
  close.addEventListener('click', () => { dismissed = true; character.focus({ preventScroll: true }); showBubble(false); });
  root.addEventListener('keydown', event => { if (event.key === 'Escape' && !bubble.hidden) close.click(); });
  root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hovered = true; });
  root.addEventListener('pointerleave', () => { hovered = false; });
  window.addEventListener('scroll', () => { headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom || 0; }, {passive:true});
  window.addEventListener('resize', () => {
    measure();
    if (!bubble.hidden) { bubbleWidth = bubble.offsetWidth; bubbleHeight = bubble.offsetHeight; }
    if (phase === 'jump') { box = target; side = landingSide; state('rest'); }
  });
  function updateQuiet() {
    const next = !!document.activeElement?.closest(quietZones);
    if (next && !quiet) { offerUntil = 0; park(); showBubble(false); }
    quiet = next;
  }
  document.addEventListener('focusin', updateQuiet);
  document.addEventListener('focusout', () => queueMicrotask(updateQuiet));
  motion.addEventListener('change', () => { if (motion.matches) park(); });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf); last = undefined;
    if (!document.hidden) raf = requestAnimationFrame(draw);
  });
  if (motion.matches) park();
  root.hidden = false; measure();
  box = roofs.find(node => node.getBoundingClientRect().top >= Math.max(0, headerBottom) + artHeight + 4) || box;
  raf = requestAnimationFrame(draw);
})();
