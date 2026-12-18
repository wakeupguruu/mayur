/*
 * Footer crowd. Fills the bottom of the footer with rows of people and puts the
 * artists Mayur has worked with among them, in the two front rows (more on narrow screens).
 * Hover, tap or tab to an artist to see the name. When the crowd comes into view the artists
 * also stand up with their names by themselves, one after another.
 *
 * To add an artist: add a line to ARTISTS and a drawing to img/home/crowd/<file>.svg.
 */
(function () {
  'use strict';
  const DIR = './img/home/crowd/';
  const VERSION = 3; // raise after changing a drawing
  const FANS = 24;
  // Front row first, left to right, then the row behind it.
  const ARTISTS = [
    ['anuv-jain', 'Anuv Jain'],
    ['mouni-roy', 'Mouni Roy'],
    ['badshah', 'Badshah'],
    ['disha-patani', 'Disha Patani'],
    ['king', 'King'],
    ['shreya-ghoshal', 'Shreya Ghoshal'],
    ['dhanji', 'Dhanji'],
    ['rishab-sharma', 'Rishab Sharma'],
    ['imran-khan', 'Imran Khan'],
    ['purva-mantri', 'Purva Mantri'],
    ['b-praak', 'B Praak'],
    ['darshan-raval', 'Darshan Raval'],
    ['karan-aujla', 'Karan Aujla'],
    ['rohit-zinjurke', 'Rohit Zinjurke'],
    ['hukeykaran', 'Hukeykaran'],
  ];
  const RATIO = 1310 / 1000;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const started = performance.now();

  // Same "random" numbers on every visit, so the crowd always looks the same.
  const noise = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  function hydrated() {
    // Other pages: the site's own footer has started once it has copied its wordmark.
    if (window.SiteOwn || !document.body.classList.contains('home')) return document.querySelector('.footer__logo--trail, .footer.mj-footer');
    const el = document.querySelector('.homeMiniVideo');
    return el && ('_vei' in el || Object.getOwnPropertySymbols(el).some((s) => s.description === '_vei'));
  }

  function picture(file) {
    const img = new Image();
    img.alt = '';
    img.width = 1000;
    img.height = 1310;
    img.loading = 'lazy';
    img.draggable = false;
    img.src = `${DIR}${file}.svg?v=${VERSION}`;
    return img;
  }

  function build(footer) {
    const crowd = document.createElement('ul');
    crowd.className = 'mj-crowd';
    crowd.setAttribute('aria-label', 'Artists Mayur has worked with');
    footer.append(crowd);
    let shown = null;

    // An artist stands up a little and their name grows letter by letter above them; going down
    // is the same movement backwards, at the same speed. Each artist has their own name, so one
    // can leave while the next arrives.
    const NAME_STRETCH = 0.42;
    const NAME_MAX = NAME_STRETCH * 1.3;
    const RISE = 700; // ms, up and down
    const HOLD = 650; // ms a name stays up in the wave
    const GAP = 260; // ms between two artists in the wave
    const spring = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 5));
    const smooth = (t) => t * t * (3 - 2 * t);
    let stars = []; // { li, el, word, box, open, up }
    let frame = 0;
    let before = 0;

    function paint(star) {
      const { li, el, word, open } = star;
      word.draw((i, n) => -0.2 + (NAME_STRETCH + 0.2) * spring(open * 1.45 - 0.45 * i / Math.max(1, n - 1)));
      el.style.clipPath = `inset(${(100 - 100 * Math.min(1, open * 3)).toFixed(1)}% 0 0 0)`; // wipes up from the head
      el.style.visibility = open > 0 ? 'visible' : 'hidden';
      li.style.setProperty('--lift', smooth(open).toFixed(4));
    }

    function tick(now) {
      frame = 0;
      const step = reduced.matches ? 1 : Math.min(50, now - before) / RISE;
      before = now;
      let moving = false;
      stars.forEach((star) => {
        const goal = star.up ? 1 : 0;
        if (star.open === goal) return;
        star.open = star.up ? Math.min(1, star.open + step) : Math.max(0, star.open - step);
        paint(star);
        if (star.open !== goal) moving = true;
      });
      if (moving) frame = requestAnimationFrame(tick);
    }

    function raise(star, up) {
      if (star.up === up) return;
      star.up = up;
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function show(li) {
      if (li) stopWave(); // the visitor takes over
      if (shown === li) return;
      shown = li;
      stars.forEach((star) => {
        star.el.style.zIndex = star.li === li ? 101 : 100;
        if (star.li === li || !timers.length) raise(star, star.li === li);
      });
    }

    function makeStars(people, perRow) {
      const artists = people.filter((li) => li.dataset.name);
      const words = artists.map((li) => window.MJStretch(li.dataset.name));
      const widest = Math.max(...words.map((word) => word.width)) / 1000;
      // Small enough for a whole row of names to be up side by side, where there is room.
      const em = Math.max(width <= 600 ? 26 : 30, Math.min(64, width * 0.032, (width / perRow * 0.96 - 20) / widest));
      let above = 0; // how far the highest name reaches over the top of the crowd
      stars = artists.map((li, i) => {
        const word = words[i];
        const el = document.createElement('div');
        el.className = 'mj-crowd__name';
        el.setAttribute('aria-hidden', 'true');
        el.append(word.svg);
        word.frame(NAME_MAX);
        const w = word.width / 1000 * em + 20;
        const h = (0.71 + NAME_MAX) * em + 16;
        const left = Math.max(12, Math.min(width - w - 12, li.x + li.size * 0.46 - w / 2));
        const top = li.y - li.size * 0.11 - h;
        above = Math.max(above, -top);
        el.style.cssText = `left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`;
        const star = { li, el, word, box: { left, top, right: left + w, bottom: top + h }, open: 0, up: false };
        paint(star);
        return star;
      });
      // Keeps the names clear of the footer links. The phone layout has its own room.
      crowd.style.marginTop = width > 600 ? Math.ceil(above) + 'px' : '';
    }

    // The wave: once the crowd is in view every artist stands up in turn, left to right, the
    // second row first. Nobody goes up while a name that touches theirs, or their face, is up.
    let timers = [];
    function stopWave() {
      timers.forEach(clearTimeout);
      timers = [];
      stars.forEach((star) => { if (star.li !== shown) raise(star, false); });
    }
    function clash(a, b) {
      const hit = (p, q) => p.left < q.right - 4 && q.left < p.right - 4 && p.top < q.bottom - 4 && q.top < p.bottom - 4;
      const face = ({ li }) => ({ left: li.x + li.size * 0.27, right: li.x + li.size * 0.65, top: li.y - li.size * 0.1, bottom: li.y + li.size * 0.45 });
      return hit(a.box, b.box) || hit(a.box, face(b)) || hit(b.box, face(a));
    }
    function startWave() {
      if (shown || timers.length || reduced.matches) return;
      const waiting = [...stars];
      const placed = [];
      let last = -GAP;
      while (waiting.length) {
        const from = waiting.map((star) => Math.max(last + GAP, ...placed.filter((p) => clash(p.star, star)).map((p) => p.at + RISE * 2 + HOLD - 150)));
        const at = Math.min(...from);
        last = at;
        placed.push({ star: waiting.splice(from.indexOf(at), 1)[0], at });
      }
      placed.forEach(({ star, at }) => timers.push(
        setTimeout(() => raise(star, true), at),
        setTimeout(() => raise(star, false), at + RISE + HOLD),
      ));
      timers.push(setTimeout(() => { timers = []; }, last + RISE * 2 + HOLD));
    }

    let width = 0;
    let lastKey = '';
    function layout() {
      const short = innerWidth > 600 && innerHeight < 800;
      const key = crowd.clientWidth + (short ? 's' : '') + (innerWidth > 600 && innerHeight < 500 ? innerHeight : '');
      if (key === lastKey) return;
      lastKey = key;
      width = crowd.clientWidth;
      show(null);
      stopWave();
      const phone = width <= 600;
      const tablet = width <= 1000;
      // A phone turned sideways: enough people across that nobody is taller than 17% of the screen.
      const low = !phone && innerHeight < 500;
      const usual = phone ? 8 : tablet ? 15 : short ? 23 : 19;
      const columns = low ? Math.max(usual, Math.ceil(width * 1.95 / (innerHeight * 0.17))) : usual;
      const rows = phone ? 4 : short ? 3 : 4;
      const artistRows = phone ? 4 : tablet ? 3 : 2;
      const step = width / columns;
      const w = step * 1.95;
      const rise = step * (phone ? 0.74 : 0.68);
      const perRow = Math.ceil(ARTISTS.length / artistRows);
      const front = w * 0.8; // how much of the front row is visible
      crowd.style.setProperty('--h', Math.round(front + rise * (rows - 1) + step * 0.12));
      crowd.style.setProperty('--w', w.toFixed(1));
      const people = [];
      let fan = 0;
      for (let row = rows - 1; row >= 0; row--) {
        const artists = row < artistRows ? ARTISTS.slice(row * perRow, (row + 1) * perRow) : [];
        const shift = row % 2 ? 0 : 0.5;
        const count = columns + (row % 2 ? 1 : 0);
        // Spread this row's artists evenly, with fans between them, in the gaps of the row in front.
        const slots = new Map(artists.map((a, i) => [Math.round((i + (row % 2 ? 0.27 + (artists.length < perRow) : 0.77)) * (count - 1) / perRow), a]));
        for (let i = 0; i < count; i++) {
          const artist = slots.get(i);
          const seed = row * 40 + i;
          const li = document.createElement('li');
          const x = (i + shift) * step - w * 0.46 + (noise(seed) - 0.5) * step * (artist ? 0.1 : 0.3);
          const y = (rows - 1 - row) * rise + step * 0.12 + (noise(seed + 500) - 0.5) * step * (artist ? 0.12 : 0.3);
          li.style.cssText = `--x:${x.toFixed(1)};--y:${y.toFixed(1)};--z:${(rows - row) * 2 + (artist ? 1 : 0)}`;
          if (artist) {
            li.dataset.name = artist[1];
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('aria-label', artist[1]);
            button.append(picture(artist[0]));
            button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(li); });
            button.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') show(null); });
            button.addEventListener('focus', () => { if (button.matches(':focus-visible')) show(li); });
            button.addEventListener('blur', () => show(null));
            button.addEventListener('click', () => show(li));
            li.append(button);
          } else {
            li.setAttribute('aria-hidden', 'true');
            li.append(picture('fan-' + String((fan++ * 7) % FANS + 1).padStart(2, '0')));
          }
          li.x = x;
          li.y = y + (phone ? 24 : 0); // the phone layout moves everyone down (mj-crowd.css)
          li.size = w;
          people.push(li);
        }
      }
      makeStars(people, perRow);
      crowd.replaceChildren(...people, ...stars.map((star) => star.el));
    }
    layout();
    new ResizeObserver(layout).observe(crowd);
    // A change of height alone (a phone turning, or settling after it opens) counts too.
    addEventListener('resize', layout);
    if (document.readyState !== 'complete') addEventListener('load', layout); else layout();
    setTimeout(layout, 1500);
    document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.mj-crowd button')) show(null); });

    let played = false;
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        played = false;
        stopWave();
      } else if (entry.intersectionRatio > 0.7 && !played) {
        played = true;
        startWave();
      }
    }, { threshold: [0, 0.72] }).observe(crowd);

    // The wordmark grows from the moment it comes up until the page ends, left letters first.
    // (Amounts are in em; a capital is 0.69 em high.)
    const stack = footer.querySelector('.footer__logoStack');
    const logo = document.querySelector('header .logo');
    if (!stack) return;
    const title = document.createElement('h2');
    title.className = 'mj-title';
    title.setAttribute('aria-label', 'Mayur Graphixer');
    const big = window.MJStretch('Mayur Graphixer');
    big.svg.setAttribute('aria-hidden', 'true');
    title.append(big.svg);
    stack.before(title);
    const SQUAT = -0.25; // starts shorter than normal; the letters allow up to -0.29
    let max = 0.5;
    let lastSize = '';
    let refresh = 0;
    let runway = 0; // clear black above the wordmark (mj-crowd.css)
    const tallScreen = () => {
      const probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;top:0;width:0;height:100lvh;visibility:hidden';
      document.body.append(probe);
      const height = probe.offsetHeight;
      probe.remove();
      return height || innerHeight;
    };
    const measure = () => {
      // As tall as fits between the Menu button and the bottom of the page.
      runway = innerHeight * parseFloat(getComputedStyle(footer).getPropertyValue('--mj-runway')) / 100;
      const em = big.svg.clientWidth / big.width * 1000;
      const below = crowd.getBoundingClientRect().bottom - title.getBoundingClientRect().bottom;
      // Phones: no limit that shows, and the same height whether or not the address bar is there.
      const phone = innerWidth <= 600;
      max = Math.max(0, Math.min(phone ? 4 : 1.1, ((phone ? tallScreen() : innerHeight) - below - 84) / em - 0.71));
      big.frame(max);
      const size = String(Math.round(title.offsetHeight));
      update();
      if (size !== lastSize) {
        lastSize = size;
        // The page got longer or shorter: every scroll animation must measure again.
        if (window.SiteOwn) return; // React pages have none
        clearTimeout(refresh);
        refresh = setTimeout(() => import(new URL('./_nuxt/OS4hgONa.js', document.baseURI).href).then(({ S }) => S.refresh()).catch(() => {}), 150);
      }
    };
    const update = () => {
      const top = footer.getBoundingClientRect().top + runway;
      const left = document.documentElement.scrollHeight - innerHeight - scrollY;
      const em = big.svg.clientWidth / big.width * 1000;
      const rest = top - left;
      const done = innerHeight - top - em * 0.5;
      const progress = reduced.matches ? 1 : done <= 0 ? 0 : Math.min(1, done / Math.max(1, innerHeight - rest - em * 0.5 - 2));
      let tallest = SQUAT;
      big.draw((i, n) => {
        const t = Math.max(0, Math.min(1, progress * 1.5 - 0.5 * i / (n - 1)));
        const amount = SQUAT + (max - SQUAT) * t * t * (3 - 2 * t);
        tallest = Math.max(tallest, amount);
        return amount;
      });
      footer.style.setProperty('--mj-rise', ((max - tallest) * em).toFixed(1));
      const box = title.getBoundingClientRect();
      if (logo) document.documentElement.classList.toggle('mj-footer-title', box.bottom > 0 && box.top < logo.getBoundingClientRect().bottom + 40);
    };
    addEventListener('scroll', update, { passive: true });
    new ResizeObserver(measure).observe(crowd);
    addEventListener('resize', measure);
    measure();
  }

  function mount() {
    const footer = document.querySelector('section.footer');
    if (footer && (hydrated() || performance.now() - started > 8000)) build(footer);
    else if (performance.now() - started < 15000) setTimeout(mount, 50);
  }
  mount();
})();
