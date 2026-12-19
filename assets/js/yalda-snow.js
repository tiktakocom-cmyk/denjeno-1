(() => {
  const button = document.querySelector('.yalda-snow-toggle');
  if (!button) return;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.className = 'yalda-snow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'denjeno-yalda-snow';
  let choice;
  try { choice = localStorage.getItem(key); } catch (_) { /* Storage is optional. */ }
  let frame, flakes, lastTime;

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    flakes = Array.from({ length: innerWidth < 640 ? 32 : 64 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: 1.2 + Math.random() * 2.6, speed: 16 + Math.random() * 32,
      drift: (Math.random() - .5) * 20,
    }));
  }

  function draw(time) {
    const step = lastTime ? Math.min((time - lastTime) / 1000, .05) : 0;
    lastTime = time;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'rgba(255,255,255,.94)';
    context.strokeStyle = 'rgba(43,69,60,.58)';
    context.lineWidth = .85;
    context.beginPath();
    for (const flake of flakes) {
      flake.x = (flake.x + flake.drift * step + canvas.width) % canvas.width;
      flake.y = (flake.y + flake.speed * step) % canvas.height;
      context.moveTo(flake.x + flake.r, flake.y);
      context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    }
    context.fill();
    context.stroke();
    frame = requestAnimationFrame(draw);
  }

  function enabled() { return choice != null ? choice === 'on' : !motion.matches; }

  function sync() {
    const on = enabled();
    button.setAttribute('aria-pressed', String(on));
    canvas.hidden = !on;
    if (frame != null) cancelAnimationFrame(frame);
    frame = undefined;
    lastTime = undefined;
    if (on && !document.hidden) {
      resize();
      frame = requestAnimationFrame(draw);
    }
  }

  button.addEventListener('click', () => {
    choice = enabled() ? 'off' : 'on';
    try { localStorage.setItem(key, choice); } catch (_) { /* Still toggles on this page. */ }
    sync();
  });
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', () => { if (enabled()) resize(); });
  button.hidden = false;
  sync();
})();
