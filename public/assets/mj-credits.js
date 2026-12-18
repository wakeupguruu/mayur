/*
 * End credits: the fonts, the photographs, the inspiration and who built the site, rolling up like the end of a film.
 * Opens from "Credits" in the menu and the footer, or an address ending in #credits.
 */
(function () {
  'use strict';
  const FONTS = 'https://www.fontshare.com/fonts/';
  // [heading, [name, line, link]...]; line may also be a list of [text, link]
  const ROLL = [
    ['Films and edits', ['Mayur Joshi']],
    ['Website designed and built by', ['Guru Vyas', [['guruvyas.vercel.app', 'https://guruvyas.vercel.app'], ['Instagram @guruthlesss', 'https://www.instagram.com/guruthlesss/'], ['vyasguruwork@gmail.com', 'mailto:vyasguruwork@gmail.com']]]],
    ['With inspiration from', ['PXPush', 'pxpush.com', 'https://pxpush.com']],
    ['Logo lettering', ['Westgate Bold', 'Giang Nguyen, Behalf Studio / Republish · SIL Open Font License']],
    ['Titles', ['Panchang', 'Indian Type Foundry · Fontshare', FONTS + 'panchang']],
    ['Paragraphs', ['Satoshi', 'Indian Type Foundry · Fontshare', FONTS + 'satoshi']],
    ['Small text', ['Chillax', 'Indian Type Foundry · Fontshare', FONTS + 'chillax']],
    ['Pictures in “Working together”', ['Pexels', 'With thanks to its photographers', 'https://www.pexels.com']],
  ];

  const style = document.createElement('style');
  style.textContent = `
    .mj-credits { position: fixed; inset: 0; z-index: 2000; overflow-y: auto; overscroll-behavior: contain;
      background: #141414; color: #eee; text-align: center; scrollbar-width: none; animation: mj-credits-in .5s ease both; }
    .mj-credits::-webkit-scrollbar { display: none; }
    @keyframes mj-credits-in { from { opacity: 0; } }
    .mj-credits__roll { padding: 72vh 24px 30vh; }
    .mj-credits h2 { margin: 0 0 14vh; letter-spacing: .02em !important; word-spacing: normal; font: 600 clamp(30px, 6vw, 72px)/1 SemiSqueezed, sans-serif; text-transform: uppercase; }
    .mj-credits section { margin: 0 auto 9vh; max-width: 34em; }
    .mj-credits h3 { margin: 0 0 14px; font: 400 13px/1.4 Mono, monospace; letter-spacing: .18em; text-transform: uppercase; opacity: .6; }
    .mj-credits strong { display: block; font: 500 clamp(24px, 3.4vw, 40px)/1.15 Graphik, sans-serif; }
    .mj-credits p { margin: 8px 0 0; font: 400 15px/1.5 Graphik, sans-serif; opacity: .7; }
    .mj-credits a { color: inherit; text-decoration: underline; text-underline-offset: 4px; }
    .mj-credits__close { position: fixed; top: 24px; right: 24px; padding: 10px 16px; border: 1px solid #eee6; border-radius: 40px;
      background: #141414; color: inherit; font: 400 13px/1 Mono, monospace; text-transform: uppercase; cursor: pointer; }`;
  document.head.appendChild(style);

  let shut = null; // closes the credits, while they are open

  function make(tag, text, parent) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function show() {
    if (shut) return;
    const box = document.createElement('div');
    box.className = 'mj-credits';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Credits');
    box.setAttribute('data-lenis-prevent', ''); // it scrolls by itself, the page behind stays put
    box.tabIndex = -1;
    const close = make('button', 'Close ×', box);
    close.type = 'button';
    close.className = 'mj-credits__close';
    const roll = make('div', '', box);
    roll.className = 'mj-credits__roll';
    make('h2', 'Credits', roll);
    ROLL.forEach(([heading, ...names]) => {
      const part = make('section', '', roll);
      make('h3', heading, part);
      names.forEach(([name, line, link]) => {
        make('strong', name, part);
        if (!line) return;
        (Array.isArray(line) ? line : [[line, link]]).forEach(([text, href]) => {
          const p = make('p', href ? '' : text, part);
          if (href) Object.assign(make('a', text, p), href.startsWith('mailto:') ? { href } : { href, target: '_blank', rel: 'noopener' });
        });
      });
    });
    make('h3', 'Thank you for watching', make('section', '', roll));
    document.body.appendChild(box);

    const before = document.activeElement;
    const key = (e) => { if (e.key === 'Escape') shut(); };
    // Rolls on its own until the visitor takes over.
    let rolling = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let last = 0;
    let at = 0;
    const step = (now) => {
      at += last ? (now - last) * 0.07 : 0;
      last = now;
      box.scrollTop = at;
      if (rolling && at < box.scrollHeight - box.clientHeight) frame = requestAnimationFrame(step);
    };
    const stop = () => { rolling = false; cancelAnimationFrame(frame); };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => box.addEventListener(type, stop, { passive: true }));
    if (rolling) frame = requestAnimationFrame(step);
    else roll.style.paddingTop = '96px';

    const remove = () => {
      stop();
      removeEventListener('keydown', key);
      box.remove();
      shut = null;
      if (before && before.focus) before.focus({ preventScroll: true });
    };
    const done = window.MJBack ? window.MJBack.open(remove) : () => {}; // Back closes it
    shut = () => { done(); remove(); };
    close.addEventListener('click', shut);
    addEventListener('keydown', key);
    box.focus({ preventScroll: true });
  }

  // Ahead of the other click handlers, which would treat it as a link to another page.
  addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[href$="#credits"]');
    if (!link) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const menu = document.documentElement.classList.contains('mjn-open') && document.querySelector('.mjn-button');
    if (!menu) return show();
    menu.click(); // close the menu, then roll
    setTimeout(() => (window.MJBack ? window.MJBack.ready() : Promise.resolve()).then(show), 700);
  }, true);

  // A "Credits" button after "Privacy" in the footer, wherever the footer has one.
  function addButton() {
    document.querySelectorAll('a.button[title="Privacy"]').forEach((privacy) => {
      if (privacy.parentElement.querySelector('a[href="#credits"]')) return;
      const a = privacy.cloneNode(true);
      a.href = '#credits';
      a.title = 'Credits';
      a.removeAttribute('data-od-id');
      a.querySelector('span').textContent = 'Credits';
      privacy.after(a);
    });
  }
  const loaded = () => {
    // after the site has taken over the page, which would otherwise undo the addition
    setTimeout(() => { addButton(); new MutationObserver(addButton).observe(document.body, { childList: true, subtree: true }); }, 600);
    if (location.hash === '#credits') show();
  };
  // this file may arrive after the page has loaded
  if (document.readyState === 'complete') loaded(); else addEventListener('load', loaded);
})();
