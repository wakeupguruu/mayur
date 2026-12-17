/*
 * Edit notes: a tile grows over the grid into the full note, and the strips close before the
 * footer. The tiles are in pxpush-journal.html and, the same, in _nuxt/CMp1Mc-4.js; the text of
 * the notes comes from video-editor-articles.json.
 */
(function () {
  'use strict';
  const started = performance.now();
  const notes = fetch(new URL('video-editor-articles.json', document.currentScript.src)).then((r) => r.json());
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.7, 0, .15, 1)';
  const play = (el, frames, options) => el.animate(frames, {
    easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards', ...options,
    ...(reduced.matches && { duration: 0, delay: 0 }),
  });
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className || '';
    if (text) node.textContent = text;
    return node;
  };

  function viewer(stage, list) {
    const links = [...stage.querySelectorAll('.mj-tile a')];
    const note = el('article', 'mj-note');
    note.hidden = true;
    note.tabIndex = -1;
    note.setAttribute('role', 'dialog');
    note.setAttribute('aria-labelledby', 'mj-note-title');
    note.innerHTML = '<img class="mj-note__photo" alt=""><div class="mj-note__page">' +
      '<div class="mj-note__bar monospace"><span></span><button type="button">Close ×</button></div>' +
      '<div class="mj-note__read"><h2 id="mj-note-title"></h2></div>' +
      '<div class="mj-note__foot monospace"><button type="button">← Previous</button><button type="button">Next note →</button></div></div>';
    stage.append(note);
    const photo = note.querySelector('img');
    const page = note.querySelector('.mj-note__page');
    const read = note.querySelector('.mj-note__read');
    const title = note.querySelector('h2');
    const [close, previous, next] = note.querySelectorAll('button');
    const tiles = stage.querySelector('.mj-notes__tiles');
    let open = -1;
    let closing = false;
    let leaveStep = () => {}; // tells mj-back.js that the note has closed

    // Inside the note, the place of a tile.
    const place = (index) => {
      const a = note.getBoundingClientRect();
      const b = links[index].getBoundingClientRect();
      return { left: b.left - a.left, top: b.top - a.top, width: b.width, height: b.height, right: a.right - b.right, bottom: a.bottom - b.bottom };
    };
    const px = (n) => n.toFixed(1) + 'px';
    const grow = (index, back) => {
      const t = place(index);
      const options = { duration: back ? 550 : 700, easing: EASE, direction: back ? 'reverse' : 'normal', fill: 'both' };
      const whole = { left: '0px', top: '0px', width: px(photo.offsetWidth), height: px(photo.offsetHeight) };
      const moves = [
        play(note, { clipPath: [`inset(${px(t.top)} ${px(t.right)} ${px(t.bottom)} ${px(t.left)} round 4px)`, 'inset(0px 0px 0px 0px round 4px)'] }, options),
        play(photo, [{ left: px(t.left), top: px(t.top), width: px(t.width), height: px(t.height) }, whole], options),
      ];
      return Promise.all(moves.map((m) => m.finished)).then(() => moves.forEach((m) => m.cancel()), () => {});
    };
    const rise = (delay) => [...read.children].forEach((line, i) =>
      play(line, { opacity: [0, 1], transform: ['translateY(24px)', 'none'] }, { duration: 700, delay: delay + i * 60 }));

    function fill(index) {
      const a = list[index];
      open = index;
      photo.src = links[index].querySelector('img').src;
      note.querySelector('.mj-note__bar span').textContent = `Nº00${index + 1} / 00${list.length}`;
      title.textContent = a.title;
      read.replaceChildren(title, ...a.paragraphs.map((text) => el('p', '', text)));
      read.scrollTop = 0;
      // Only a note that does not fit keeps the wheel from the page.
      read.toggleAttribute('data-lenis-prevent', read.scrollHeight > read.clientHeight + 1);
      history.replaceState(history.state, '', a.file);
    }

    function show(index) {
      if (open >= 0) return;
      note.hidden = false;
      leaveStep = MJBack.open(hide, { url: list[index].file, under: '/journal' });
      fill(index);
      tiles.inert = true;
      note.focus({ preventScroll: true });
      grow(index);
      rise(380);
    }

    async function hide() {
      if (open < 0 || closing) return;
      closing = true;
      const index = open;
      leaveStep(); // and with it goes the note's address
      play(page, { opacity: [1, 0] }, { duration: 180, fill: 'forwards' });
      await grow(index, true);
      page.getAnimations().forEach((a) => a.cancel());
      note.hidden = true;
      tiles.inert = false;
      open = -1;
      closing = false;
      links[index].focus({ preventScroll: true });
    }

    function turn(step) {
      if (open < 0 || closing) return;
      const old = photo.cloneNode();
      fill((open + step + list.length) % list.length);
      // The next photo wipes over the last one.
      photo.before(old);
      play(photo, { clipPath: [step > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', 'inset(0 0 0 0)'] }, { duration: 650, easing: EASE })
        .finished.catch(() => {}).then(() => old.remove());
      rise(120);
    }

    links.forEach((link, index) => link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab still works
      e.preventDefault();
      show(index);
    }));
    close.addEventListener('click', hide);
    previous.addEventListener('click', () => turn(-1));
    next.addEventListener('click', () => turn(1));
    addEventListener('keydown', (e) => {
      if (open < 0 || document.documentElement.classList.contains('mjn-open')) return;
      if (e.key === 'Escape') hide();
      else if (e.key === 'ArrowRight') turn(1);
      else if (e.key === 'ArrowLeft') turn(-1);
    });

    // Opened straight on a note (a shared link or a refresh).
    const asked = links.findIndex((link) => link.getAttribute('href') === window.MJNote);
    if (asked >= 0) show(asked);
  }

  async function start() {
    const stage = document.querySelector('.mj-notes');
    // The site's own footer copies its wordmark once Nuxt has taken over the page.
    if (!stage || (!document.querySelector('.footer__logo--trail') && performance.now() - started < 8000)) {
      if (performance.now() - started < 15000) setTimeout(start, 50);
      return;
    }
    const strips = MJStrips.make();
    stage.append(strips);
    const update = MJStrips([strips], [strips]);
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    import(new URL('./_nuxt/OS4hgONa.js', document.baseURI).href).then(({ S }) => S.refresh()).catch(() => {});
    update();
    viewer(stage, await notes);
  }
  start();
})();
