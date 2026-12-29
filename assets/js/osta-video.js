const approvedPlayers = new Set([
  'https://www.aparat.com/video/video/embed/videohash/g50bfv4/vt/frame',
  'https://www.youtube-nocookie.com/embed/hMw1DYrnq90?rel=0&autoplay=1',
]);
for (const button of document.querySelectorAll('#sec-reels button[data-embed-src]')) {
  button.addEventListener('click', () => {
    if (!approvedPlayers.has(button.dataset.embedSrc)) return;
    const player = document.createElement('iframe');
    player.src = button.dataset.embedSrc;
    player.title = button.dataset.embedTitle;
    player.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    button.replaceWith(player);
    player.focus();
  });
}
