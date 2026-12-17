/*
 * The strips that close over a section as the next one comes up, for the pages other than the
 * homepage (which has its own in mj-order.js; keep the timing the same).
 *
 *   const update = MJStrips(overlays, slowOverlays); // call update() on scroll and resize
 *   const overlay = MJStrips.make();                  // an overlay with its ten bars
 */
window.MJStrips = (function () {
  'use strict';
  const bars = () => Array.from({ length: 10 }, () => document.createElement('div'));

  function strips(joins, slowly) {
    joins.forEach((join) => join.classList.add('mj-strips'));
    return () => {
      const height = innerHeight;
      joins.forEach((join) => {
        while (join.children.length > 10) join.lastElementChild.remove(); // the site adds its own ten
        const bottom = join.getBoundingClientRect().bottom;
        // Before the footer (and on Edit notes) they close more slowly, still forming above what comes up.
        const slow = [].concat(slowly).includes(join);
        const each = slow ? 0.1 : 0.04;
        // A join that is already on screen when the page opens starts from there.
        // The slow ones start before that, so strips show before the footer does.
        const start = Number(join.dataset.mjStart) || (slow ? 1.35 : 1); // screen heights
        const from = Math.min(height * start, bottom + scrollY);
        const distance = slow ? height * 1.1 : Math.min(height * 0.8, from);
        // Closed strips overlap by 3%, or the section behind shows through as hairlines.
        const last = join.children.length - 1;
        const time = Math.max(0, Math.min(1, (from - bottom) / distance)) * (0.5 + each * last);
        [...join.children].forEach((bar, i) => {
          const t = Math.max(0, Math.min(1, (time - each * (last - i)) / 0.5));
          bar.style.setProperty('--mj-strip', (1.03 * (1 - Math.pow(1 - t, slow ? 2 : 5))).toFixed(4));
        });
      });
    };
  }

  strips.make = () => {
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.append(...bars());
    return overlay;
  };
  return strips;
})();
