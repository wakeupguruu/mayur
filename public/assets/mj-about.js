/*
 * About page: the same strips between sections as the homepage (see mj-order.js), also into
 * the footer, and the small titles drawn over the same scroll distance as the big moving ones.
 */
(function () {
  'use strict';
  const started = performance.now();

  function start() {
    const faqs = document.querySelector('.faqs');
    // The site's own footer copies its wordmark once Nuxt has taken over the page.
    if (!faqs || (!document.querySelector('.footer__logo--trail') && performance.now() - started < 8000)) {
      if (performance.now() - started < 15000) setTimeout(start, 50);
      return;
    }
    const intro = document.querySelector('.about__intro');
    const opening = intro.querySelector('.layout');
    const row = document.createElement('div');
    row.className = 'mj-about-row monospace';
    row.innerHTML = '<span><b>Scroll</b> <b>↓</b></span><ul><li>Concerts</li><li>Events</li><li>Brand reels</li></ul>';
    opening.append(row);
    // The site slides the title in when the page opens, then slides in everything inside the intro.
    // Move the title into the intro only after both are set up, or it slides in twice.
    const title = document.querySelector('.wrapper > .marqueeText');
    const moveTitle = () => {
      if (!document.body.classList.contains('loaded') && performance.now() - started < 15000) { setTimeout(moveTitle, 50); return; }
      setTimeout(() => opening.append(title), 100);
    };
    moveTitle();
    const text = intro.querySelector('p.lead');
    const list = row.querySelector('ul');
    const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

    const last = MJStrips.make();
    faqs.append(last);
    const close = MJStrips([...document.querySelectorAll('.about__intro > .overlay, .team > .overlay'), last], last);
    const titles = [...document.querySelectorAll('.team__founderHeader')];

    const update = () => {
      const height = innerHeight;
      close();
      // While the opening is held still, the three lines rise one after another and stop just
      // under the paragraph, and "Scroll" goes.
      const held = Math.max(0, Math.min(1, scrollY / Math.max(1, (intro.offsetHeight - height) * 0.8)));
      const room = list.getBoundingClientRect().top - text.getBoundingClientRect().bottom - Math.max(22, innerWidth * 0.022);
      [...list.children].forEach((line, i) => {
        line.style.setProperty('--mj-up', (Math.max(0, room) * ease(held * 1.4 - 0.2 * i)).toFixed(1));
      });
      row.style.setProperty('--mj-gone', ease(held * 3).toFixed(3));
      // The big titles draw while their top goes from 90% to 70% of the screen.
      titles.forEach((title) => {
        const t = (height * 0.9 - title.getBoundingClientRect().top) / (height * 0.2);
        title.style.setProperty('--mj-in', Math.max(0, Math.min(1, t)).toFixed(4));
      });
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    new ResizeObserver(update).observe(faqs); // an answer opened or closed
    // Every scroll animation measured the old heights.
    import(new URL('./_nuxt/OS4hgONa.js', document.baseURI).href).then(({ S }) => S.refresh()).catch(() => {});
    update();
  }
  start();
})();
