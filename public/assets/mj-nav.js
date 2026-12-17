/*
 * Layered top drawer.
 *
 * Open:  cream, red and blue drop one right after another (the mirror of the close), a
 *        dark blue band sweeps down through the blue panel and settles as a line
 *        at its bottom, then the links rise one by one and the side column fades in.
 * Close: the dark band climbs up from the bottom while the panel lifts away,
 *        then red and cream follow it up.
 *
 * Every step uses the Web Animations API. Toggling mid-animation freezes each
 * element where it is and animates from there, so it never jumps.
 *
 * Mode: <script src="mj-nav.js" data-mode="button"> gives a Menu button on the
 * top left. data-mode="bar" adds a full-width bar; a press anywhere on it opens.
 */
(function () {
  'use strict';

  const script = document.currentScript;
  const MODE = (script && script.dataset.mode) || 'button';

  const LINKS = [
    { label: 'Home', href: '/' },
    { label: 'All work', href: '/work' },
    { label: 'About', href: '/about' },
    { label: 'Journal', href: '/journal' },
    { label: "Let's talk", href: '/lets-talk' },
  ];
  const SIDE_TOP = ['Mayur Joshi', 'Story. Rhythm. Detail.'];
  const SIDE_LINKS = [
    { label: 'Service details', href: '/terms' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Credits', href: '#credits' },
  ];

  const UP = 'translateY(-100%)';    // layer or panel hidden above the screen
  const DOWN = 'translateY(100%)';   // panel frame, counter-moving
  const HOME = 'translateY(0)';
  const OUT_EXPO = 'cubic-bezier(.16,1,.3,1)';
  const IN_OUT = 'cubic-bezier(.7,0,.25,1)';

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function samePage(href) {
    if (href === '/lets-talk' && /^\/(start|start\.html)$/.test(location.pathname)) return true; // while that page loads
    try { return new URL(href, location.href).pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, ''); }
    catch (e) { return false; }
  }

  function build() {
    root.dataset.mjnMode = MODE;

    const bar = document.createElement('div');
    bar.className = 'mjn-bar';
    bar.setAttribute('aria-hidden', 'true');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mjn-button';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'mjn-drawer');
    button.innerHTML =
      '<span class="mjn-button__icon" aria-hidden="true"></span>' +
      '<span class="mjn-button__label"><span>Menu</span><span aria-hidden="true">Close</span></span>';

    const drawer = document.createElement('div');
    drawer.className = 'mjn';
    drawer.id = 'mjn-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Site menu');
    drawer.innerHTML =
      '<div class="mjn__dim"></div>' +
      '<div class="mjn__layer mjn__layer--1"></div>' +
      '<div class="mjn__layer mjn__layer--2"></div>' +
      '<div class="mjn__panel"><div class="mjn__frame">' +
        '<div class="mjn__inner">' +
          '<div class="mjn__side"><div class="mjn__side-top"></div><div class="mjn__side-bottom"></div></div>' +
          '<nav aria-label="Main"><ul class="mjn__links"></ul></nav>' +
        '</div>' +
        '<div class="mjn__sweep"></div>' +
      '</div></div>';

    const list = drawer.querySelector('.mjn__links');
    LINKS.forEach((item, i) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'mjn__link';
      a.href = item.href;
      if (samePage(item.href)) a.setAttribute('aria-current', 'page');
      a.innerHTML = '<span class="mjn__index" aria-hidden="true"></span><span class="mjn__word"></span>';
      a.querySelector('.mjn__index').append(String(i + 1).padStart(2, '0'));
      a.querySelector('.mjn__word').textContent = item.label;
      li.appendChild(a);
      list.appendChild(li);
    });

    const top = drawer.querySelector('.mjn__side-top');
    SIDE_TOP.forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      top.appendChild(p);
    });
    const bottom = drawer.querySelector('.mjn__side-bottom');
    SIDE_LINKS.forEach((item) => {
      const a = document.createElement('a');
      a.href = item.href;
      a.textContent = item.label;
      a.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 8h13M9 3l5 5-5 5"/></svg>');
      bottom.appendChild(a);
    });

    document.body.append(drawer, bar, button);
    return { bar, button, drawer };
  }

  function start() {
    const { bar, button, drawer } = build();
    const dim = drawer.querySelector('.mjn__dim');
    const layer1 = drawer.querySelector('.mjn__layer--1');
    const layer2 = drawer.querySelector('.mjn__layer--2');
    const panel = drawer.querySelector('.mjn__panel');
    const frame = drawer.querySelector('.mjn__frame');
    const sweep = drawer.querySelector('.mjn__sweep');
    const links = Array.from(drawer.querySelectorAll('.mjn__link'));
    const sideItems = Array.from(drawer.querySelectorAll('.mjn__side p, .mjn__side a'));
    const moving = [dim, layer1, layer2, panel, frame, sweep, ...links, ...sideItems];

    let state = 'closed'; // closed | opening | open | closing
    let run = 0;          // increments on every toggle; stale finish handlers ignore themselves
    let lastFocus = null;
    let leaveStep = () => {}; // tells mj-back.js that the menu has closed

    // Freeze an element where it is now, drop its animations, and animate on from there.
    function go(el, frames, opts) {
      el.getAnimations().forEach((a) => {
        try { a.commitStyles(); } catch (e) { /* element not rendered */ }
        a.cancel();
      });
      const speed = reduced.matches ? 0 : 1;
      return el.animate(frames, {
        fill: 'both',
        ...opts,
        duration: (opts.duration || 0) * speed,
        delay: (opts.delay || 0) * speed,
      });
    }

    function reset() {
      moving.forEach((el) => {
        el.getAnimations().forEach((a) => a.cancel());
        el.removeAttribute('style');
      });
    }

    function open() {
      if (state === 'open' || state === 'opening') return;
      const fromRest = state === 'closed';
      const id = ++run;
      state = 'opening';
      leaveStep = window.MJBack ? window.MJBack.open(close) : leaveStep;
      lastFocus = document.activeElement;
      root.classList.remove('mjn-closing');
      root.classList.add('mjn-open');
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('aria-label', 'Close menu');

      go(dim, [{ opacity: 1 }], { duration: 700, easing: 'ease-out' });

      const H = panel.offsetHeight;
      const band = sweep.offsetHeight || H * 0.4;
      // Band placement in panel pixels: top edge and height.
      const bandAt = (top, height) => `translateY(${top}px) scaleY(${Math.max(height, 0) / band})`;

      // The layers drop in the exact mirror of the close: same curve, same
      // speeds, same gaps. Cream leads, red follows, blue last, one smooth glide
      // each. The frame moves the other way with the panel, keeping the content still.
      const glide = (delay, duration) => ({ duration, delay: fromRest ? delay : 0, easing: IN_OUT });
      const panelTiming = glide(140, 560);
      go(layer1, [{ transform: HOME }], glide(0, 560));
      go(layer2, [{ transform: HOME }], glide(60, 540));
      go(panel, [{ transform: HOME }], panelTiming);
      go(frame, [{ transform: HOME }], panelTiming);

      // Dark band sweeps down through the blue and ends as a line at its bottom.
      go(sweep, fromRest
        ? [
            { transform: bandAt(0, 0) },
            { transform: bandAt(0.01 * H, 0.29 * H), offset: 0.25 },
            { transform: bandAt(0.52 * H, 0.38 * H), offset: 0.7 },
            { transform: bandAt(H - 3, 3) },
          ]
        : [{ transform: bandAt(H - 3, 3) }],
        { duration: fromRest ? 620 : 400, delay: fromRest ? 260 : 0, easing: 'cubic-bezier(.45,0,.2,1)' });

      // Links rise out of their masks, top to bottom, as the band clears them.
      links.forEach((a, i) => {
        go(a, [{ transform: 'translateY(0)' }], {
          duration: 950, delay: (fromRest ? 520 : 120) + i * 80, easing: OUT_EXPO,
        });
      });
      sideItems.forEach((el, i) => {
        go(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], {
          duration: 600, delay: (fromRest ? 660 : 160) + i * 45, easing: OUT_EXPO,
        });
      });

      if (reduced.matches) go(drawer, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });

      links[0].focus({ preventScroll: true });
      Promise.all(panel.getAnimations().map((a) => a.finished)).then(() => {
        if (id === run) state = 'open';
      }, () => {});
    }

    function close() {
      if (state === 'closed' || state === 'closing') return;
      const id = ++run;
      state = 'closing';
      leaveStep();
      root.classList.add('mjn-closing');
      root.classList.remove('mjn-open');
      button.setAttribute('aria-expanded', 'false');
      button.removeAttribute('aria-label');

      // The links stay put and are wiped away by the band and the rising panel.
      links.forEach((a) => go(a, [{}], { duration: 0 }));
      sideItems.forEach((el) => go(el, [{ opacity: 0 }], { duration: 250, easing: 'ease-in' }));

      const H = panel.offsetHeight;
      const band = sweep.offsetHeight || H * 0.4;
      go(sweep, [
        { offset: 0 },
        { transform: `translateY(${0.58 * H}px) scaleY(${(0.42 * H) / band})`, offset: 0.45 },
        { transform: `translateY(0) scaleY(${H / band})` },
      ], { duration: 520, easing: 'cubic-bezier(.5,0,.3,1)' });
      const panelTiming = { duration: 560, delay: 90, easing: IN_OUT };
      go(panel, [{ transform: UP }], panelTiming);
      go(frame, [{ transform: DOWN }], panelTiming);
      go(layer2, [{ transform: UP }], { duration: 540, delay: 170, easing: IN_OUT });
      const last = go(layer1, [{ transform: UP }], { duration: 560, delay: 230, easing: IN_OUT });
      go(dim, [{ opacity: 0 }], { duration: 500, delay: 220, easing: 'ease-in-out' });
      if (reduced.matches) go(drawer, [{ opacity: 0 }], { duration: 200 });

      if (lastFocus === button || drawer.contains(document.activeElement)) button.focus({ preventScroll: true });

      return last.finished.then(() => {
        if (id !== run) return;
        state = 'closed';
        root.classList.remove('mjn-closing');
        reset();
        drawer.getAnimations().forEach((a) => a.cancel());
        drawer.removeAttribute('style');
      }, () => {});
    }

    // Back and Forward bring a page back as it was left, menu and all. Close it at once, so
    // it is clear which page you have arrived on.
    function shut() {
      if (state === 'closed') return;
      run += 1;
      state = 'closed';
      leaveStep();
      root.classList.remove('mjn-open', 'mjn-closing');
      button.setAttribute('aria-expanded', 'false');
      button.removeAttribute('aria-label');
      if (document.activeElement && (document.activeElement === button || drawer.contains(document.activeElement))) document.activeElement.blur();
      reset();
      drawer.getAnimations().forEach((animation) => animation.cancel());
      drawer.removeAttribute('style');
    }
    addEventListener('pageshow', (e) => { if (e.persisted) shut(); });
    addEventListener('popstate', shut);

    function toggle() {
      if (state === 'open' || state === 'opening') close();
      else open();
    }

    button.addEventListener('click', toggle);
    bar.addEventListener('click', toggle);
    dim.addEventListener('click', close);

    // A link to the page you are on just closes the menu. Any other: close, then the dark
    // screen of mj-curtain.js, then the page. New-tab clicks are left to the browser.
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => {
      if (a.getAttribute('aria-current') === 'page') { e.preventDefault(); close(); return; }
      if (!window.MJCurtain || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const closed = close();
      if (!closed) return; // already on the way
      const id = run;
      const go = () => { if (id === run) window.MJCurtain.go(a.dataset.mjTo || a.href); };
      closed.then(() => window.MJBack && window.MJBack.ready()).then(go, go);
    }));

    const isOpen = () => state === 'open' || state === 'opening';

    // Keyboard: Esc closes; Tab stays inside the button and the drawer.
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {
        const items = [button, ...drawer.querySelectorAll('a')];
        const i = items.indexOf(document.activeElement);
        const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i === items.length - 1 ? 0 : i + 1);
        e.preventDefault();
        items[next].focus({ preventScroll: true });
        return;
      }
      if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)
          && !(e.key === ' ' && e.target.tagName === 'BUTTON')) {
        e.preventDefault();
      }
    }, true);

    // The page does not scroll under an open menu. Capture runs before the
    // site's smooth-scroll listeners, so stopping here stops them too.
    function blockScroll(e) {
      if (!isOpen()) return;
      e.stopPropagation();
      // A sideways swipe on a trackpad is the browser's Back, which closes the menu.
      if (e.type === 'wheel' && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
    }
    addEventListener('wheel', blockScroll, { capture: true, passive: false });
    addEventListener('touchmove', blockScroll, { capture: true, passive: false });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
