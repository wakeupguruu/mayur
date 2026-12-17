/* The moving titles (.marqueeText), on every page: same narrowing, same centring. */
(function () {
  'use strict';
  const NARROW = 0.68; // width of the title lettering; the height is untouched
  let gsap = null;

  // The hero is a different design, and the drawn wordmark already fits.
  const strips = () => [...document.querySelectorAll('.marqueeText')]
    .filter((strip) => !strip.closest('.homeHeroIntro') && !strip.querySelector('.mj-marquee-wordmark'));

  function narrow(strip) {
    const track = strip.querySelector('.marqueeText__track');
    const titles = strip.querySelectorAll('.marqueeText__title');
    titles.forEach((title) => {
      const dot = title.querySelector('.marqueeText__symbol');
      if (dot) { // widened by as much as the title is narrowed, so it stays round
        dot.style.display = 'inline-block';
        dot.style.scale = (1 / NARROW) + ' 1';
        dot.style.marginInline = (dot.offsetWidth * (1 / NARROW - 1) / 2) + 'px';
      }
      title.style.scale = NARROW + ' 1';
      title.style.transformOrigin = '0 50%';
      title.style.marginRight = (-(1 - NARROW) * title.offsetWidth) + 'px'; // close the gap left behind
    });
    // The site measured how far to move before looping; correct it if the titles have changed since.
    const width = titles[0] && titles[0].getBoundingClientRect().width;
    const tween = gsap && track && gsap.getTweensOf(track)[0];
    if (tween && width && typeof tween.vars.x === 'number' && Math.abs(tween.vars.x + width) > 1) {
      tween.duration(tween.duration() * width / -tween.vars.x);
      tween.vars.x = -width;
      tween.invalidate().restart();
    }
  }

  // Put the capitals and the dot halfway between the two lines.
  function centre(strip) {
    if (!document.getElementById('mj-fontshare')) return; // the previous fonts have their own offsets
    const top = parseFloat(getComputedStyle(strip, '::before').top);
    const bottom = parseFloat(getComputedStyle(strip, '::after').top);
    if (!(bottom > top)) return;
    const middle = (top + bottom) / 2 + 1; // the lines are 2px thick
    strip.querySelectorAll('.marqueeText__name, .marqueeText__symbol').forEach((el) => {
      if (el.querySelector('svg')) return;
      el.style.transform = 'none';
      // The box around the letters themselves; the element around them is laid out differently.
      const letters = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode();
      if (!letters) return;
      const range = document.createRange();
      range.selectNodeContents(letters);
      // The letters slide in when the page opens: measure where they will rest, not where they are.
      const moving = [...el.querySelectorAll('.line__inner, .line')].map((part) => [part, part.style.transform]);
      moving.forEach(([part]) => { part.style.transform = 'none'; });
      const box = range.getBoundingClientRect();
      moving.forEach(([part, transform]) => { part.style.transform = transform; });
      // The dot's ink sits a little below the middle of its own box.
      const ink = el.classList.contains('marqueeText__symbol') ? 0.066 * parseFloat(getComputedStyle(el).fontSize) : 0;
      const shift = middle - (box.top + box.height / 2 + ink - strip.getBoundingClientRect().top);
      el.style.transform = 'translateY(' + shift.toFixed(1) + 'px)';
    });
  }

  const update = () => strips().forEach((strip) => { narrow(strip); centre(strip); });

  function start() {
    update();
    // The site rebuilds the titles as it starts. Placing them again straight away, before the
    // screen is drawn, means they are never seen out of place.
    new MutationObserver((changes) => {
      if (changes.some((change) => change.target.closest && change.target.closest('.marqueeText'))) update();
    }).observe(document.body, { childList: true, subtree: true });
    document.fonts.ready.then(update);
    document.fonts.addEventListener('loadingdone', update);
    addEventListener('resize', update);
    addEventListener('load', () => {
      update();
      if (window.SiteOwn) return; // React pages: no Nuxt runtime to ask
      import(new URL('./_nuxt/OS4hgONa.js', document.baseURI).href)
        .then((runtime) => { gsap = runtime.g; update(); setTimeout(update, 2500); })
        .catch(() => {}); // Work page: no site runtime, no titles
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
