/*
 * Homepage order: proof first. Moves the intro, and the small video that belongs to
 * it, from under the hero to under the work section (styles in mj-order.css).
 *
 * Nuxt must finish taking over the original markup before anything moves, so this
 * waits until Vue has attached its click handler to the small video.
 */
(function () {
  'use strict';
  const started = performance.now();

  function hydrated(el) {
    return '_vei' in el || Object.getOwnPropertySymbols(el).some((s) => s.description === '_vei');
  }

  function move() {
    const intro = document.querySelector('#intro')?.closest('section');
    const mini = document.querySelector('.homeMiniVideo');
    const work = document.querySelector('.homeworksSection');
    if (!intro || !mini || !work || (!hydrated(mini) && performance.now() - started < 8000)) {
      if (performance.now() - started < 15000) setTimeout(move, 50);
      return;
    }
    // Let the components' own mounted hooks run first.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const wrap = document.createElement('div');
      wrap.className = 'mj-intro-wrap';
      work.after(wrap);
      wrap.append(intro, mini);

      // Strips between sections. The work section still runs the site's own into the intro; these
      // are the other three joins, with the same size, order and timing. Driven here because the
      // site drops and rebuilds its scroll animations while it loads.
      // The intro never had any: the blue section used to follow the work section.
      const blue = document.createElement('div');
      blue.className = 'overlay overlay__blue';
      blue.append(...Array.from({ length: 10 }, () => document.createElement('div')));
      wrap.append(blue);
      const joins = [blue, ...document.querySelectorAll('.banner__hero > .overlay, section:has(.benefits) > .overlay')];
      joins.forEach((strips) => strips.classList.add('mj-strips'));
      const EACH = 0.04;
      const ONE = 0.5;
      const close = () => {
        const left = document.documentElement.scrollHeight - innerHeight - scrollY;
        joins.forEach((strips) => {
          // The site adds its own ten bars to every transition; twenty would be half as tall.
          while (strips.children.length > 10) strips.lastElementChild.remove();
          const join = strips.getBoundingClientRect().bottom;
          // From the join reaching the bottom of the screen, over 80% of a screen of scrolling,
          // or less where the page ends sooner.
          // Before the footer they close one after another and more slowly, and start before the
          // join is on screen: first strips, then the wordmark.
          const beforeFooter = Boolean(strips.parentNode.querySelector('.benefits'));
          const each = beforeFooter ? 0.1 : EACH;
          // The footer strips start later by the third taken off the pause (mj-order.css).
          const start = beforeFooter ? 1.35 - Math.max(0, 0.3 - 107 / innerHeight) : 1; // screen heights
          const distance = beforeFooter
            ? innerHeight * 1.1
            : Math.min(innerHeight * 0.8, Math.max(1, innerHeight - (join - left) - 4));
          // Closed strips overlap by 3%, or the section behind shows through as hairlines.
          const last = strips.children.length - 1;
          const time = Math.max(0, Math.min(1, (innerHeight * start - join) / distance)) * (ONE + each * last);
          [...strips.children].forEach((strip, i) => {
            const t = Math.max(0, Math.min(1, (time - each * (last - i)) / ONE));
            strip.style.setProperty('--mj-strip', (1.03 * (1 - Math.pow(1 - t, beforeFooter ? 2 : 5))).toFixed(4));
          });
        });
      };
      addEventListener('scroll', close, { passive: true });
      addEventListener('resize', close);
      close();

      // The small video. On wide screens it uncovers, from the top edge down, as the intro's
      // first paragraph and its arrow come onto the screen, follows to the last buttons and stays
      // level with them. It is taken away from its bottom edge up once the strips show, and is
      // always gone from a place before they get there. Runs after close(), which moves them.
      const button = mini.querySelector('.mini-video__button');
      const reveal = () => {
        const clamp = (v) => Math.max(0, Math.min(1, v));
        const height = innerHeight;
        const wide = innerWidth > 600;
        const box = wrap.getBoundingClientRect();
        // How far above the end of the intro the buttons end.
        const park = wide ? Math.max(0, box.bottom - intro.querySelector('.buttons').getBoundingClientRect().bottom) : 0;
        mini.style.setProperty('--mj-park', park.toFixed(1) + 'px');
        const video = button.getBoundingClientRect(); // its full box, whatever is clipped away
        // On phones it sits under the text, so its own position counts there.
        const first = wide ? intro.querySelector('[data-mj-intro-reveal="1"]').getBoundingClientRect() : video;
        const coming = clamp((height - first.top) / (height * 0.25));
        const risen = [...blue.children].filter((bar) => parseFloat(bar.style.getPropertyValue('--mj-strip')) > 0);
        const reached = Math.min(Infinity, ...risen.map((bar) => bar.getBoundingClientRect().top));
        const going = Math.max(
          clamp((height - box.bottom) / (height * 0.3)),
          clamp((video.bottom + 16 - reached) / Math.max(1, video.height)),
        );
        mini.style.setProperty('--mj-intro-in', coming.toFixed(3));
        mini.style.setProperty('--mj-intro-out', going.toFixed(3));
      };
      addEventListener('scroll', reveal, { passive: true });
      addEventListener('resize', reveal);
      reveal();

      // The stacked cards leave together only if they are all the same height.
      const evenCards = () => {
        const cards = [...document.querySelectorAll('.benefits__items--item')];
        cards.forEach((card) => { card.style.minHeight = ''; });
        const tallest = Math.max(0, ...cards.map((card) => card.offsetHeight));
        cards.forEach((card) => { card.style.minHeight = tallest + 'px'; });
      };
      addEventListener('resize', evenCards);
      document.fonts.ready.then(evenCards);
      evenCards();

      // Every scroll animation measured the old positions.
      import(new URL('./_nuxt/OS4hgONa.js', document.baseURI).href)
        .then(({ S }) => {
          // Packages and Film package are hidden in mj-order.css; drop their animations too.
          const removed = [...document.querySelectorAll('section')]
            .filter((s) => s.querySelector('#pricing, .branding__imageStack'));
          S.getAll().forEach((t) => {
            if (removed.some((s) => s.contains(t.trigger))) t.kill(true);
          });
          // Touch screens would otherwise finish these fades only as the text leaves the screen. The site
          // may build them before or after this runs, so set it each time positions are measured.
          S.addEventListener('refreshInit', () => S.getAll().forEach((t) => {
            if (t.trigger && t.trigger.matches('[data-mj-scrub][effect__textFade]')) t.vars.end = 'bottom 80%';
          }));
          S.refresh();
        })
        .catch(() => {});
    }));
  }
  move();
})();
