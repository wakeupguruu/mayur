/*
 * Rows react to the mouse only when the mouse itself moves onto them, never because the page
 * scrolled them under it: <html> then has the class "mj-scrolling", which the hover styles check.
 *
 * Moving the mouse counts at once, also while the page is still gliding to a stop. The row it
 * points at stays lit until that row has left the cursor; the last bit of the glide may still
 * carry the cursor over the edge of the next row, and then that one lights.
 */
(function () {
  'use strict';
  const NUDGE = 3; // px; the hand shakes a little while it turns the wheel
  const GLIDE = 40; // px the page may still drift after the mouse was moved
  const root = document.documentElement;
  const rowAt = (el) => (el && el.closest ? el.closest('a, li') : null);
  let mouse = null; // where the mouse last was
  let still = null; // where it was when the page took over
  let row = null;   // what it was moved onto
  let scrolled = -1e4; // time of the last scroll
  let settle = null; // page position, if the mouse was moved while the page was gliding

  addEventListener('scroll', () => {
    scrolled = performance.now();
    if (root.classList.contains('mj-scrolling')) return;
    if (mouse && rowAt(document.elementFromPoint(mouse.x, mouse.y)) === row) return;
    if (settle !== null && Math.abs(scrollY - settle) < GLIDE) return;
    still = mouse;
    root.classList.add('mj-scrolling');
  }, { passive: true });

  addEventListener('pointermove', (e) => {
    // Browsers also report a move when only the page moved, so compare positions.
    if (mouse && e.screenX === mouse.sx && e.screenY === mouse.sy) return;
    mouse = { x: e.clientX, y: e.clientY, sx: e.screenX, sy: e.screenY };
    if (root.classList.contains('mj-scrolling')) {
      if (still && Math.hypot(mouse.sx - still.sx, mouse.sy - still.sy) < NUDGE) return;
      root.classList.remove('mj-scrolling');
    }
    row = rowAt(e.target);
    settle = performance.now() - scrolled < 150 ? scrollY : null;
  }, { passive: true });
})();
