/*
 * Text and dividing lines fade away just under the logo, so nothing scrolls through it.
 * Only those are faded: videos, pictures and section backgrounds are left alone.
 * To remove, delete this file and its <script> tag in the pages that load it.
 */
(function () {
  'use strict';
  const FADE = 56; // px below the logo over which text goes from gone to solid
  const SPILL = 100; // letters may stick out of their box by this much
  const WHOLE = 'h1,h2,h3,h4,h5,h6,p,blockquote,.marqueeText'; // faded as one piece
  const MEDIA = 'img,video,canvas,iframe,picture';
  // The footer is where the page comes to rest, so nothing in it is faded.
  const SKIP = 'header,.footer,.mjn,script,style,noscript,svg,[aria-live]';
  const CARDS = '.benefits__items--item'; // rows with their own background: only their line fades
  const inks = new WeakMap();
  let texts = [];
  let stale = true;
  let frame = 0;

  // Fixed things stay where they are, so they never scroll into the logo.
  function fixed(el) {
    for (; el && el !== document.body; el = el.parentElement) {
      if (getComputedStyle(el).position === 'fixed') return true;
    }
    return false;
  }

  // Does this element draw a horizontal line, itself or with ::before / ::after?
  const lines = new WeakMap();
  function ruled(el) {
    if (!lines.has(el)) {
      const draws = [null, '::before', '::after'].some((part) => {
        const style = getComputedStyle(el, part);
        if (part && style.content === 'none') return false;
        return ['Top', 'Bottom'].some((side) =>
          style['border' + side + 'Style'] !== 'none' && parseFloat(style['border' + side + 'Width']) > 0);
      });
      // Anything with a picture or a background of its own stays as it is.
      lines.set(el, draws && !el.matches(MEDIA) && !el.querySelector(MEDIA) &&
        getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)');
    }
    return lines.get(el);
  }

  // The element to mask for a piece of text.
  function unit(el) {
    // A scrolling title is faded together with the lines around it.
    const whole = el.closest('.marqueeText') || el.closest(WHOLE);
    if (whole && !whole.querySelector(MEDIA)) return whole;
    while (el.parentElement && getComputedStyle(el).display === 'inline') el = el.parentElement;
    return el.querySelector(MEDIA) || el === document.body ? null : el;
  }

  function collect() {
    const found = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement;
      if (!walker.currentNode.nodeValue.trim() || parent.closest(SKIP)) continue;
      const el = unit(parent);
      if (el) found.add(el);
    }
    document.body.querySelectorAll('*').forEach((el) => {
      if (!el.closest(SKIP) && !el.closest('.splitting') && ruled(el)) found.add(el);
    });
    texts.forEach((el) => { if (!found.has(el)) el.style.maskImage = ''; });
    // A piece inside another piece is already covered by it.
    texts = [...found].filter((el) => {
      for (let up = el.parentElement; up; up = up.parentElement) if (found.has(up)) return false;
      return !fixed(el);
    });
    stale = false;
  }

  function update() {
    if (document.documentElement.classList.contains('mj-intro')) return; // nothing to fade behind the opening
    frame = 0;
    const logo = document.querySelector('header .logo');
    if (!logo) return;
    if (stale) collect();
    const gone = logo.getBoundingClientRect().bottom;
    // Nothing is faded at the very top, where the opening titles sit close to the logo.
    const strength = Math.max(0, Math.min(1, scrollY / 120));
    document.querySelectorAll(CARDS).forEach((card) => {
      if (!inks.has(card)) inks.set(card, getComputedStyle(card).borderTopColor);
      const t = Math.max(0, Math.min(1, (card.getBoundingClientRect().top - gone + FADE) / FADE));
      const solid = 1 - strength * (1 - t);
      card.style.borderTopColor = solid < 1 ? 'color-mix(in srgb, ' + inks.get(card) + ' ' + (solid * 100).toFixed(1) + '%, transparent)' : '';
    });
    texts.forEach((el) => {
      const box = el.getBoundingClientRect();
      if (!strength || !box.height || box.top - SPILL > gone + FADE) {
        el.style.maskImage = '';
        return;
      }
      // Text on a card stays solid while the card itself is still below the logo.
      const card = el.closest(CARDS);
      const ease = card ? Math.max(0, Math.min(FADE, card.getBoundingClientRect().top - gone + FADE)) : 0;
      const from = gone - ease - box.top + SPILL;
      el.style.maskImage = 'linear-gradient(to bottom, rgba(0,0,0,' + (1 - strength).toFixed(3) + ') ' +
        from.toFixed(1) + 'px, #000 ' + (from + FADE).toFixed(1) + 'px)';
      el.style.maskSize = '100% calc(100% + ' + 2 * SPILL + 'px)';
      el.style.maskPosition = '0 -' + SPILL + 'px';
      el.style.maskRepeat = 'no-repeat';
      el.style.maskClip = 'no-clip';
    });
  }

  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  const rescan = () => { stale = true; queue(); };
  addEventListener('scroll', queue, { passive: true, capture: true });
  addEventListener('resize', rescan);
  // The smooth scroll moves the page in the middle of a frame, before the scroll event arrives.
  // Checking every frame as well keeps the fade from trailing one frame behind.
  let lastY = -1;
  function follow() {
    requestAnimationFrame(follow);
    if (scrollY === lastY) return;
    lastY = scrollY;
    update();
  }
  addEventListener('load', () => {
    requestAnimationFrame(follow);
    new MutationObserver(rescan).observe(document.body, { childList: true, subtree: true });
    rescan();
  });
})();
