/* On every React page. Moves to these pages play the dark screen of mj-curtain.js, and relative
   addresses in the other scripts are read from the top of the site. */
(function () {
  'use strict';
  const base = document.createElement('base');
  base.href = '/';
  document.head.appendChild(base);

  const curtained = ['/', '/about', '/lets-talk', '/terms', '/privacy'];
  document.addEventListener('click', (event) => {
    const a = event.target.closest('a');
    if (!a || !a.hasAttribute('href') || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || a.target === '_blank') return;
    const start = a.classList.contains('start') || /^get started/i.test(a.textContent.trim());
    const url = new URL(start ? '/lets-talk' : a.href, location.href);
    if (!start && (url.origin !== location.origin || url.hash || !curtained.includes(url.pathname))) return;
    // Menu links: note where this one should lead and leave the click to mj-nav.js, which
    // closes the menu and plays the change of page first.
    if (a.closest('.mjn')) { a.dataset.mjTo = url.href; return; }
    event.preventDefault();
    event.stopImmediatePropagation();
    if (window.MJCurtain) window.MJCurtain.go(url.href);
    else location.assign(url.href);
  }, true);
})();
