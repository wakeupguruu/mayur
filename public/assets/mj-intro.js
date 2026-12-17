/* First visit to the homepage: the logo appears at the bottom of a dark screen, rises to its
   place at the top, then pulls the screen up after it.
   Plays when the homepage is opened or reloaded, not when coming from another page of the site. Click or press a key to skip.
   Loaded in <head> after mj-curtain.js, without defer, so the screen is dark from the start. */
(function () {
  'use strict';
  const root = document.documentElement;
  const forced = /[?&]intro\b/.test(location.search);
  const entry = performance.getEntriesByType('navigation')[0];
  const reload = !!entry && entry.type === 'reload';
  // Coming from another page of this site gets the usual change of page (mj-curtain.js) instead.
  const fromSite = !reload && (root.classList.contains('mj-curtain-arrive')
    || (entry && entry.type === 'back_forward')
    || (document.referrer && new URL(document.referrer).origin === location.origin));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!forced && (fromSite || location.hash)) return;
  const style = document.createElement('style');
  style.textContent = `
    html.mj-intro:not(.mj-intro-landed) header .logo { visibility: hidden; }
    .mj-intro-logo { position: fixed; z-index: 1; overflow: visible; color: #d9d9d9; pointer-events: none; animation: mj-intro-in .4s ease-out both; }
    @keyframes mj-intro-in { from { opacity: 0; } }`;
  (document.head || root).append(style);
  root.classList.add('mj-intro');
  const screen = document.createElement('div');
  screen.className = 'mj-curtain is-on mj-intro-screen'; // the look comes from mj-curtain.js
  screen.setAttribute('aria-hidden', 'true');
  window.MJCurtain.dress(screen);
  root.append(screen);

  // Ink box of the lettering, in font units (see mj-stretch.js).
  const LEFT = 44;
  const TRIM = 80;
  const CAP = 685;
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const between = (from, to, t) => from + (to - from) * t;
  const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const outExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const END = 2100;

  // The heavy parts of the homepage wait for the opening to finish: 3D model files (and with
  // them the graphics set-up), video playback, and whatever else asks for MJIntro.done.
  let release;
  const released = new Promise((resolve) => { release = resolve; });
  window.MJIntro = { done: released };
  // Video is let go earlier, halfway through, so it is already moving as the screen comes off it.
  let releaseVideo;
  const videoReleased = new Promise((resolve) => { releaseVideo = resolve; });
  const VIDEO_AT = 1300; // the screen is halfway up
  const nativeFetch = window.fetch;
  const nativePlay = HTMLMediaElement.prototype.play;
  const fetchLater = function (input, init) {
    const url = String((input && input.url) || input);
    if (!/\.(gltf|glb|bin)(\?|$)|material_\d/.test(url)) return nativeFetch.call(window, input, init);
    return released.then(() => nativeFetch.call(window, input, init));
  };
  const playLater = function () {
    return videoReleased.then(() => nativePlay.call(this));
  };
  window.fetch = fetchLater;
  HTMLMediaElement.prototype.play = playLater;
  const holdAutoplay = (e) => {
    const video = e.target;
    if (video.paused) return;
    video.pause();
    videoReleased.then(() => nativePlay.call(video)).catch(() => {});
  };
  document.addEventListener('play', holdAutoplay, true);

  let videoStarted = false;
  function startVideo() {
    if (videoStarted) return;
    videoStarted = true;
    document.removeEventListener('play', holdAutoplay, true);
    if (HTMLMediaElement.prototype.play === playLater) HTMLMediaElement.prototype.play = nativePlay;
    releaseVideo();
  }

  let done = false;
  let frame = 0;
  let logo = null;
  const block = (e) => { e.preventDefault(); e.stopPropagation(); };
  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(frame);
    removeEventListener('wheel', block, true);
    removeEventListener('touchmove', block, true);
    removeEventListener('keydown', skip, true);
    screen.remove();
    if (logo) logo.remove();
    root.classList.remove('mj-intro', 'mj-intro-landed');
    startVideo();
    // Let the last frame reach the screen before the heavy work starts.
    setTimeout(() => {
      if (window.fetch === fetchLater) window.fetch = nativeFetch;
      release();
    }, 150);
  };
  const skip = (e) => { if (!e.key || ['Escape', 'Enter', ' '].includes(e.key)) finish(); };
  addEventListener('wheel', block, { capture: true, passive: false });
  addEventListener('touchmove', block, { capture: true, passive: false });
  addEventListener('keydown', skip, true);
  screen.addEventListener('click', skip);
  setTimeout(finish, 10000); // never leave the page covered

  function play() {
    if (done) return;
    scrollTo(0, 0); // a reload would otherwise open further down, behind the screen
    const target = document.querySelector('header .logo svg');
    if (!window.MJStretch || !target) { finish(); return; }
    const word = window.MJStretch('Mayur Graphixer');
    logo = word.svg;
    logo.setAttribute('class', 'mj-intro-logo');
    logo.setAttribute('preserveAspectRatio', 'none');
    logo.setAttribute('aria-hidden', 'true');
    screen.append(logo);
    const inkWidth = word.width - TRIM;

    // Draw the lettering so that its ink fills this box: longer stems, never distorted curves.
    function place(centre, top, width, height) {
      const units = height / (width / inkWidth);
      const extra = Math.max(-0.29, (units - CAP) / 1000);
      word.draw(extra);
      const box = Math.max(units, CAP + extra * 1000);
      logo.setAttribute('viewBox', `${LEFT} ${-box} ${inkWidth} ${box + 3}`);
      Object.assign(logo.style, { left: centre - width / 2 + 'px', top: top + 'px', width: width + 'px', height: height + 'px' });
    }

    // Measured once: asking the browser again on every frame makes it redo the page layout.
    let size = null;
    let rest = null; // where the logo waits: settled once, so nothing can nudge it
    const measure = () => {
      const r = target.getBoundingClientRect();
      return {
        vw: root.clientWidth, vh: root.clientHeight, full: screen.offsetHeight,
        end: { left: r.left + r.width * 0.0106, top: r.top + r.height * 0.045, width: r.width * 0.981, height: r.height * 0.91 },
      };
    };
    addEventListener('resize', () => { size = null; rest = null; });

    function draw(time) {
      // While the logo waits the page is still settling, so measure again until it moves.
      if (!size || time <= 700) size = measure();
      if (!rest) rest = size;
      const { full, end } = size;
      const { vw, vh } = rest;
      const phone = vw <= 600;
      const bigWidth = Math.min(vw * (phone ? 0.9 : 0.78), 1200);
      const smallHeight = bigWidth * CAP / inkWidth;
      const restTop = vh - smallHeight - vh * 0.06;

      // 1. wait at the bottom, perfectly still  2. rise to the top, the screen held at the foot of the letters
      const head = inOut(clamp((time - 700) / 850)); // the top of the letters leaves first
      const tail = inOut(clamp((time - 850) / 900)); // the foot and the screen follow together
      const top = between(restTop, end.top, head);
      const bottom = between(restTop + smallHeight, end.top + end.height, tail);
      const width = between(bigWidth, end.width, tail);
      const centre = between(vw / 2, end.left + end.width / 2, tail);
      place(centre, top, width, bottom - top);

      if (time > 850) {
        // Under the logo the screen's edge is its foot, plus the gap there was when it set off.
        const gap = between(full - (restTop + smallHeight), 6, outExpo(clamp((time - 850) / 350)));
        const edge = Math.min(full, bottom + gap);
        const side = Math.min(full, edge + Math.sin(Math.PI * tail) * vh * 0.18); // sides trail, then arrive too
        const l = centre - width / 2;
        const rEdge = centre + width / 2;
        screen.style.clipPath = `path("M0 0H${vw + 40}V${side}C${between(vw, rEdge, 0.4)} ${side} ${between(vw, rEdge, 0.7)} ${edge} ${rEdge} ${edge}H${l}C${l * 0.7} ${edge} ${l * 0.4} ${side} 0 ${side}Z")`;
      }
      // Landed: the real logo is underneath, so the strip and this one can fade away together.
      root.classList.toggle('mj-intro-landed', time >= 1800);
      screen.style.opacity = 1 - clamp((time - 1850) / 250);
    }

    let clock = 0;
    let last = null;
    let smooth = 0;
    const WAIT_AT = 650; // the logo has appeared and not yet moved
    const LATEST = 1800; // ms after the address was opened: rise by now, settled or not
    const PATIENCE = 4500; // and this much longer at most, while the title film is still arriving (mj-load.js)
    const tick = (now) => {
      if (done) return;
      // A busy page slows the animation down instead of making it jump.
      const step = last === null ? 0 : now - last;
      clock += Math.min(40, step);
      // Loading the videos and the 3D parts freezes the page for moments. Let that happen
      // while the logo stands still, then rise once the frames arrive on time again.
      const started = document.body.classList.contains('loaded');
      smooth = started && step < 40 ? smooth + 1 : 0;
      const short = !!window.MJLoad && !window.MJLoad.ready() && performance.now() < PATIENCE;
      if (clock > WAIT_AT && ((smooth < 8 && performance.now() < LATEST) || short)) clock = WAIT_AT;
      // Past the limit, skip what is left of the wait: a busy page counts the clock slowly.
      if (performance.now() >= LATEST) clock = Math.max(clock, WAIT_AT);
      last = now;
      if (window.MJ_INTRO_AT !== undefined) clock = window.MJ_INTRO_AT; // for checking a single moment
      draw(Math.min(clock, END));
      if (clock >= VIDEO_AT) startVideo();
      if (clock >= END) { finish(); return; }
      frame = requestAnimationFrame(tick);
    };
    draw(0);
    frame = requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', play, { once: true });
  else play();
})();
