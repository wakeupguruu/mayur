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

      // Uncover the small video as the intro comes up the screen.
      const reveal = () => {
        // On phones it sits under the text, so its own position counts there.
        const from = innerWidth > 600 ? wrap : mini;
        const t = (innerHeight * (innerWidth > 600 ? 0.7 : 0.95) - from.getBoundingClientRect().top) / (innerHeight * 0.35);
        mini.style.setProperty('--mj-intro-in', Math.max(0, Math.min(1, t)).toFixed(3));
      };
      addEventListener('scroll', reveal, { passive: true });
      addEventListener('resize', reveal);
      reveal();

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
          const distance = beforeFooter
            ? innerHeight * 1.1
            : Math.min(innerHeight * 0.8, Math.max(1, innerHeight - (join - left) - 4));
          // Closed strips overlap by 3%, or the section behind shows through as hairlines.
          const last = strips.children.length - 1;
          const time = Math.max(0, Math.min(1, (innerHeight * (beforeFooter ? 1.35 : 1) - join) / distance)) * (ONE + each * last);
          [...strips.children].forEach((strip, i) => {
            const t = Math.max(0, Math.min(1, (time - each * (last - i)) / ONE));
            strip.style.setProperty('--mj-strip', (1.03 * (1 - Math.pow(1 - t, beforeFooter ? 2 : 5))).toFixed(4));
          });
        });
      };
      addEventListener('scroll', close, { passive: true });
      addEventListener('resize', close);
      close();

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
