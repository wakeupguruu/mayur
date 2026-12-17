/* The screen between pages. Choosing a page in the menu: the menu closes, a dark screen with
   the picture-tube lines swipes up, and the next page appears from the top down.
   Back and Forward: the browser leaves at once, so only the appearing part plays.
   Loaded first in <head>, without defer, so it covers the page before anything is drawn. */
(function () {
  'use strict';
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.7,0,.25,1)';

  const style = document.createElement('style');
  style.textContent = `
    .mj-curtain { position: fixed; top: 0; left: 0; width: 100%; height: 100vh; height: 100lvh;
      z-index: 2147483000; overflow: hidden; background: #171717; visibility: hidden; }
    .mj-curtain.is-on { visibility: visible; }
    .mj-curtain::before { content: ""; position: absolute; inset: -40px; opacity: .35;
      background: url(/img/noise.png) center; animation: mj-curtain-grain .4s steps(1) infinite; }
    .mj-curtain::after { content: ""; position: absolute; inset: 0; background:
      repeating-linear-gradient(to bottom, rgba(255,255,255,.055) 0 1px, transparent 1px 3px),
      radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.7) 100%); }
    @keyframes mj-curtain-grain { 25% { translate: -12px 8px; } 50% { translate: 10px -14px; } 75% { translate: -6px -9px; } }`;
  const curtain = document.createElement('div');
  curtain.className = 'mj-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  (document.head || root).append(style);
  root.append(curtain);

  const clear = () => curtain.getAnimations().forEach((animation) => animation.cancel());
  const slide = (from, to, duration) => curtain.animate(
    [{ transform: 'translateY(' + from + ')' }, { transform: 'translateY(' + to + ')' }],
    { duration, easing: EASE, fill: 'forwards' }).finished;

  function cover() {
    clear();
    curtain.classList.add('is-on');
  }

  // Wait until the page underneath has started up, then move the screen down and off it.
  let waiting = 0;
  function reveal() {
    cover();
    const id = ++waiting;
    const since = performance.now();
    let last = since;
    let smooth = 0;
    const check = (now) => {
      if (id !== waiting) return;
      const waited = now - since;
      const ready = document.body && (document.body.classList.contains('loaded') || (document.readyState === 'complete' && waited > 500));
      // Moving while the page is still busy would jump straight to the end, so also wait
      // for a few frames in a row to arrive on time.
      smooth = ready && now - last < 40 ? smooth + 1 : 0;
      last = now;
      if (smooth < 6 && waited < 3500) { requestAnimationFrame(check); return; }
      slide('0%', '100%', 650).then(() => {
        curtain.classList.remove('is-on');
        clear();
        root.classList.remove('mj-curtain-arrive');
      }, () => {});
    };
    requestAnimationFrame(check);
  }

  let leaving = false;
  window.MJCurtain = {
    go(url) {
      if (leaving) return; // a second click while the screen is on its way up
      if (still.matches) { location.assign(url); return; }
      try { sessionStorage.setItem('mj-curtain', '1'); } catch (e) { /* private window */ }
      leaving = true;
      waiting += 1;
      cover();
      slide('100%', '0%', 500).then(() => location.assign(url), () => location.assign(url));
    },
  };

  let chosen = false;
  try { chosen = sessionStorage.getItem('mj-curtain') === '1'; sessionStorage.removeItem('mj-curtain'); } catch (e) { /* private window */ }
  const entry = performance.getEntriesByType('navigation')[0];
  if (!still.matches && (chosen || (entry && entry.type === 'back_forward'))) {
    root.classList.add('mj-curtain-arrive'); // tv-boot.js skips its own opening
    reveal();
  }

  // A button that leads to the Let's talk form: remember its words, so mj-start.js can fill the
  // form to match. localStorage, because some of these open in a new tab.
  const note = (e) => {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link || !/\/(lets-talk|start|pxpush-start\.html)\/?$/.test(new URL(link.href, location.href).pathname)) return;
    const from = link.textContent.replace(/[^\w\s'"’-]/g, '').replace(/\s+/g, ' ').trim();
    try { localStorage.setItem('mj-topic', JSON.stringify({ from, at: Date.now() })); } catch (err) { /* empty form */ }
  };
  addEventListener('click', note, true);
  addEventListener('auxclick', note, true);

  // Links to other pages of the site (footer, "All work" and the like). pxpush-local.js takes the
  // logo and most others first and calls go() itself; mj-nav.js does the menu's.
  addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.target === '_blank' || link.hasAttribute('download') || link.closest('.mjn')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || /\.(?!html$)\w+$/i.test(url.pathname)) return; // other sites and files
    if (url.hash && url.pathname === location.pathname && url.search === location.search) return; // a place on this page
    e.preventDefault();
    window.MJCurtain.go(url.href);
  });

  // A page kept in memory for Back and Forward is stored already covered, so it never flashes.
  addEventListener('pagehide', (e) => { if (e.persisted && !still.matches) { waiting += 1; cover(); } });
  addEventListener('pageshow', (e) => {
    leaving = false;
    if (!e.persisted) return;
    try { sessionStorage.removeItem('mj-curtain'); } catch (err) { /* private window */ }
    if (!still.matches) reveal();
  });
})();
