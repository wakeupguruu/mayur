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
    /* The same picture-tube look as the site itself: these are the values of .wrapper:after,
       .scanlines and .vignette in the pages' own styles. Change them together. */
    .mj-curtain::before { content: ""; position: absolute; left: -10rem; top: -10rem; z-index: 2;
      width: calc(100% + 20rem); height: calc(100% + 20rem); background: url(/img/noise.png) 50%;
      mix-blend-mode: overlay; opacity: .3; animation: mj-grain .5s steps(1) infinite; }
    .mj-lines, .mj-vignette { position: absolute; top: 0; left: 0; width: 100%; height: 100vh; height: 100dvh;
      overflow: hidden; pointer-events: none; }
    .mj-lines { z-index: 3; opacity: .25; }
    .mj-lines::before, .mj-lines::after { content: ""; display: block; position: absolute; }
    .mj-lines::before { width: 100%; height: clamp(2px, .1vw, 3px); background: rgba(0,0,0,.7);
      background-size: 100% .6vw; opacity: .8; transform: translate3d(0,-10vh,0); animation: mj-bar 8s linear infinite; }
    .mj-lines::after { inset: 0; background: linear-gradient(180deg, transparent 50%, rgba(0,0,0,.3) 51%);
      background-size: 100% .4vw; animation: mj-crawl 1s steps(60) infinite; }
    .mj-vignette { z-index: 4; }
    .mj-vignette::before { content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 100%;
      background: url(/img/crt.png) no-repeat; background-size: 100% 100%; opacity: .7; transform: scale(1.02); }
    @media screen and (max-width: 600px) {
      .mj-curtain::before { display: none; }
      .mj-lines::before { background-size: 100% .6vh; opacity: .5; }
      .mj-lines::after { background-size: 100% .4vh; }
    }
    @keyframes mj-bar { from { transform: translate3d(0,110vh,0); } to { transform: translate3d(0,-200vh,0); } }
    @keyframes mj-crawl { from { background-position: 0 50%; } }
    @keyframes mj-grain { 0% { transform: translate3d(0,9rem,0); } 10% { transform: translate3d(-1rem,-4rem,0); }
      20% { transform: translate3d(-8rem,2rem,0); } 30% { transform: translate3d(9rem,-9rem,0); }
      40% { transform: translate3d(-2rem,7rem,0); } 50% { transform: translate3d(-9rem,-4rem,0); }
      60% { transform: translate3d(2rem,6rem,0); } 70% { transform: translate3d(7rem,-8rem,0); }
      80% { transform: translate3d(-9rem,1rem,0); } 90% { transform: translate3d(6rem,-5rem,0); }
      100% { transform: translate3d(-7rem,0,0); } }`;
  const dress = (screen) => ['mj-lines', 'mj-vignette'].forEach((name) => {
    const layer = document.createElement('div');
    layer.className = name;
    screen.append(layer);
  });
  const curtain = document.createElement('div');
  curtain.className = 'mj-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  dress(curtain);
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
      if (smooth < 6 && waited < 1500) { requestAnimationFrame(check); return; }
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
    dress, // mj-intro.js uses the same screen
    go(url) {
      if (leaving) return; // a second click while the screen is on its way up
      if (still.matches) { location.assign(url); return; }
      try { sessionStorage.setItem('mj-curtain', '1'); } catch (e) { /* private window */ }
      leaving = true;
      waiting += 1;
      cover();
      // Once covered: stop the downloads made ahead of time so the next page has the connection,
      // and ask again if it has not arrived after a while, instead of leaving a dark screen.
      const leave = () => {
        dispatchEvent(new Event('mj:leave'));
        location.assign(url);
        setTimeout(() => { if (leaving) location.assign(url); }, 8000);
      };
      slide('100%', '0%', 500).then(leave, leave);
    },
  };

  let chosen = false;
  try { chosen = sessionStorage.getItem('mj-curtain') === '1'; sessionStorage.removeItem('mj-curtain'); } catch (e) { /* private window */ }
  const entry = performance.getEntriesByType('navigation')[0];
  const arrive = document.currentScript && 'arrive' in document.currentScript.dataset; // the 404 screen
  if (!still.matches && (arrive || chosen || (entry && entry.type === 'back_forward'))) {
    root.classList.add('mj-curtain-arrive'); // mj-intro.js skips its own opening
    reveal();
  }

  // A button that leads to the Let's talk form: remember its words, so mj-start.js can fill the
  // form to match. localStorage, because some of these open in a new tab.
  const note = (e) => {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link || !/\/(lets-talk|start|start\.html)\/?$/.test(new URL(link.href, location.href).pathname)) return;
    const from = link.textContent.replace(/[^\w\s'"’-]/g, '').replace(/\s+/g, ' ').trim();
    try { localStorage.setItem('mj-topic', JSON.stringify({ from, at: Date.now() })); } catch (err) { /* empty form */ }
  };
  addEventListener('click', note, true);
  addEventListener('auxclick', note, true);

  // Links to other pages of the site (footer, "All work" and the like). site-local.js takes the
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
