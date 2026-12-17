/*
 * Text and dividing lines fade away just under the logo, so nothing scrolls through it.
 * Only those are faded: videos, pictures and section backgrounds are left alone.
 * To remove, delete this file and its <script> tag in the pages that load it.
 *
 * Kept cheap: nothing runs at the top of the page, the page is searched at most every
 * RESCAN ms, and each pass measures everything first and changes styles afterwards.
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
  const RESCAN = 400; // ms between searches of the page, however often it changes
  let searched = -RESCAN;
  let later = 0;
  let faded = false; // is anything changed from its normal look right now?
  const written = new WeakMap();

  // Fixed things stay where they are, so they never scroll into the logo.
  // `known` lasts one search, so shared parents are asked only once.
  function fixed(el, known) {
    if (!el || el === document.body) return false;
    if (!known.has(el)) known.set(el, getComputedStyle(el).position === 'fixed' || fixed(el.parentElement, known));
    return known.get(el);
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
  function unit(el, pictured = new Map()) {
    // A scrolling title is faded together with the lines around it.
    const whole = el.closest('.marqueeText') || el.closest(WHOLE);
    if (whole) {
      if (!pictured.has(whole)) pictured.set(whole, !!whole.querySelector(MEDIA));
      if (!pictured.get(whole)) return whole;
    }
    while (el.parentElement && getComputedStyle(el).display === 'inline') el = el.parentElement;
    return el.querySelector(MEDIA) || el === document.body ? null : el;
  }

  function collect() {
    const found = new Set();
    const known = new Map();
    const pictured = new Map();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement;
      if (!walker.currentNode.nodeValue.trim() || parent.closest(SKIP)) continue;
      const el = unit(parent, pictured);
      if (el) found.add(el);
    }
    document.body.querySelectorAll('*').forEach((el) => {
      if (!el.closest(SKIP) && !el.closest('.splitting') && ruled(el)) found.add(el);
    });
    texts.forEach((el) => { if (!found.has(el)) mask(el, ''); });
    // A piece inside another piece is already covered by it.
    texts = [...found].filter((el) => {
      for (let up = el.parentElement; up; up = up.parentElement) if (found.has(up)) return false;
      return !fixed(el, known);
    });
    stale = false;
  }

  // Sets the mask of one piece of text, only when it differs from what it has.
  function mask(el, image) {
    if ((written.get(el) || '') === image && (!image || el.style.maskImage)) return;
    written.set(el, image);
    el.style.maskImage = image;
    if (!image) return;
    el.style.maskSize = '100% calc(100% + ' + 2 * SPILL + 'px)';
    el.style.maskPosition = '0 -' + SPILL + 'px';
    el.style.maskRepeat = 'no-repeat';
    el.style.maskClip = 'no-clip';
  }

  function update() {
    if (document.documentElement.classList.contains('mj-intro')) return; // nothing to fade behind the opening
    frame = 0;
    // Nothing is faded at the very top, where the opening titles sit close to the logo.
    const strength = Math.max(0, Math.min(1, scrollY / 120));
    if (!strength && !faded) return;
    const logo = document.querySelector('header .logo');
    if (!logo) return;
    if (stale) {
      const wait = searched + RESCAN - performance.now();
      if (wait <= 0 || !texts.length) { collect(); searched = performance.now(); }
      else if (!later) later = setTimeout(() => { later = 0; queue(); }, wait);
    }
    // Measure everything first, change it after: mixing the two makes the browser lay the
    // page out again for every single item.
    const gone = logo.getBoundingClientRect().bottom;
    const cards = [...document.querySelectorAll(CARDS)].map((card) => {
      if (!inks.has(card)) inks.set(card, getComputedStyle(card).borderTopColor);
      return [card, card.getBoundingClientRect().top];
    });
    const tops = new Map(cards);
    const measured = texts.map((el) => {
      const box = el.getBoundingClientRect();
      const near = strength && box.height && box.top - SPILL <= gone + FADE;
      return [el, box, near ? el.closest(CARDS) : null, near];
    });
    faded = false;
    cards.forEach(([card, top]) => {
      const t = Math.max(0, Math.min(1, (top - gone + FADE) / FADE));
      const solid = 1 - strength * (1 - t);
      const colour = solid < 1 ? 'color-mix(in srgb, ' + inks.get(card) + ' ' + (solid * 100).toFixed(1) + '%, transparent)' : '';
      if (colour) faded = true;
      if ((written.get(card) || '') !== colour) { written.set(card, colour); card.style.borderTopColor = colour; }
    });
    measured.forEach(([el, box, card, near]) => {
      if (!near) { mask(el, ''); return; }
      faded = true;
      // Text on a card stays solid while the card itself is still below the logo.
      const ease = card ? Math.max(0, Math.min(FADE, tops.get(card) - gone + FADE)) : 0;
      const from = gone - ease - box.top + SPILL;
      mask(el, 'linear-gradient(to bottom, rgba(0,0,0,' + (1 - strength).toFixed(3) + ') ' +
        from.toFixed(1) + 'px, #000 ' + (from + FADE).toFixed(1) + 'px)');
    });
  }

  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  const rescan = () => { stale = true; queue(); };
  addEventListener('scroll', queue, { passive: true, capture: true });
  addEventListener('resize', rescan);
  // The smooth scroll moves the page in the middle of a frame, before the scroll event arrives.
  // Checking every frame while the page moves keeps the fade from trailing one frame behind.
  // At rest nothing runs: asking where the page is makes the browser redo its layout.
  const REST = 300; // ms without any sign of movement
  let lastY = -1;
  let until = 0;
  let following = 0;
  function follow(now) {
    following = now < until ? requestAnimationFrame(follow) : 0;
    if (scrollY === lastY) return;
    lastY = scrollY;
    update();
  }
  function wake() {
    until = performance.now() + REST;
    if (!following) following = requestAnimationFrame(follow);
  }
  ['scroll', 'wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown'].forEach((type) =>
    addEventListener(type, wake, { passive: true, capture: true }));

  const loaded = () => {
    wake();
    new MutationObserver(rescan).observe(document.body, { childList: true, subtree: true });
    rescan();
  };
  // this file may arrive after the page has loaded
  if (document.readyState === 'complete') loaded(); else addEventListener('load', loaded);
})();
