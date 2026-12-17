/*
 * Back closes what is open on top of the page (menu, video, journal note) instead of leaving it.
 * That covers the Back button, the swipe on phones and the two-finger swipe on laptops.
 *
 *   const done = MJBack.open(close);   // when it opens; close() runs if the visitor goes back
 *   done();                            // when it closes any other way
 *   MJBack.ready().then(...)           // before leaving the page, so a step still under way can finish
 *
 * Each open thing adds one step to the browser's history, marked with how many are open. sync()
 * then keeps the history and the list of open things at the same count.
 * Loaded in <head>, before the site's router, which must not see these steps.
 */
(function () {
  'use strict';
  const list = [];
  let moving = false;
  let waiting = [];
  const depth = () => (history.state && history.state.mjBack) || 0;

  function settle() {
    moving = false;
    sync();
    if (!moving) waiting.splice(0).forEach((run) => run());
  }

  function sync() {
    if (moving) return;
    if (depth() > list.length) {
      moving = true;
      history.go(list.length - depth());
      return;
    }
    while (depth() < list.length) {
      const { under, url } = list[depth()];
      if (under) history.replaceState(history.state, '', under);
      history.pushState({ ...history.state, mjBack: depth() + 1 }, '', url || location.href);
    }
  }

  addEventListener('popstate', (e) => {
    if (moving) { e.stopImmediatePropagation(); settle(); return; }
    const before = list.length;
    while (list.length > depth()) list.pop().close();
    // Forward, onto the step of something already closed: step off it again.
    const stray = depth() > list.length;
    if (before !== list.length || stray) e.stopImmediatePropagation();
    if (stray) sync();
  }, true);

  // Arriving at a page with the browser's Back or Forward shows it from the top, not where it was
  // left. Closing the menu or a video with Back stays on the page, so it is not affected.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  addEventListener('pageshow', (e) => { if (e.persisted) scrollTo(0, 0); }); // kept in memory as it was

  window.MJBack = {
    // url: address while it is open. under: address to go back to, if not the current one.
    open(close, { url, under } = {}) {
      const item = { close, url, under };
      list.push(item);
      sync();
      return () => {
        const at = list.indexOf(item);
        if (at < 0) return;
        list.splice(at, 1);
        sync();
      };
    },
    ready: () => (moving ? new Promise((run) => { waiting.push(run); setTimeout(run, 500); }) : Promise.resolve()),
  };

  // A refresh, or coming back from another page, can land on a step whose menu or video is gone.
  // A journal note has its own address and opens again by itself, so it keeps its step.
  addEventListener('load', () => { if (!/\/journal\/./.test(location.pathname)) sync(); });
})();
