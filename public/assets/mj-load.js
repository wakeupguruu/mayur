/*
 * Homepage: what is downloaded, and in which order.
 *   1. the film behind the title, enough of it to play without stopping
 *   2. the still pictures of the reels on this page
 *   3. the short loops of those reels, and the small video further down
 *      then, on a wide screen with a fast connection, the 1080p title film to replace the 720p one
 *   4. the stills and loops of all the other reels, for the All work page
 * One file at a time, and nothing new is started while the title film is running short.
 * The full-length films are only fetched when someone opens one.
 */
(function () {
  'use strict';
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  const film = () => document.querySelector('.mj-hero-media video');

  // Seconds of the title film already here beyond the point it is playing.
  function ahead(video) {
    const b = video.buffered;
    for (let i = 0; i < b.length; i += 1) {
      if (b.start(i) <= video.currentTime + 0.2 && b.end(i) >= video.currentTime) return b.end(i) - video.currentTime;
    }
    return 0;
  }
  const whole = (video) => video.duration > 0 && video.buffered.length > 0 && video.buffered.end(video.buffered.length - 1) >= video.duration - 0.2;

  // mj-intro.js keeps the opening up until this says yes (or its own time limit is reached).
  const ready = () => { const v = film(); return !!v && (whole(v) || ahead(v) >= 6 || (v.readyState === 4 && ahead(v) >= 4)); };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = (async () => {
    const since = performance.now();
    while (!still.matches && !ready() && performance.now() - since < 12000) await sleep(150);
  })();
  window.MJLoad = { ready, hero };

  // Data saver, or a connection slower than 4G: pictures only, loops load when asked for.
  const line = navigator.connection;
  const spare = !(line && (line.saveData || /2g|3g/.test(line.effectiveType || '')));

  const picture = (url) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = url; });

  async function clear() {
    // An open film gets the whole connection, and so does a title film that is running short.
    while (document.querySelector('.wm-box') || (film() && !whole(film()) && !film().paused && ahead(film()) < 4)) await sleep(500);
  }

  let leave = new AbortController();
  addEventListener('mj:leave', () => leave.abort());
  addEventListener('pageshow', (e) => { if (e.persisted) leave = new AbortController(); });

  // Into the browser's own saved copies, which the players then read from.
  async function save(urls) {
    for (const url of urls) {
      await clear();
      if (leave.signal.aborted) return;
      try { await (await fetch(url, { priority: 'low', signal: leave.signal })).arrayBuffer(); } catch (e) { /* loads when it is needed */ }
    }
  }

  // The title film starts as 720p. The 1080p copy is worth having only where the difference shows
  // and the connection, as measured on the 720p one, is comfortably faster than the film needs.
  const HD = './img/home/reel-hd.mp4';
  const FAST = 8; // Mbit/s
  async function sharpen() {
    const v = film();
    if (!spare || !window.MJHero || !v || matchMedia('(max-aspect-ratio: 1/1)').matches || innerWidth * devicePixelRatio <= 1400) return;
    const got = performance.getEntriesByType('resource').find((e) => /\/reel\.mp4/.test(e.name) && e.responseEnd > e.responseStart);
    const speed = got && got.encodedBodySize ? got.encodedBodySize * 8 / (got.responseEnd - got.responseStart) / 1000 : (line && line.downlink) || 0;
    if (speed < FAST) return;
    await clear();
    try {
      const answer = await fetch(HD, { priority: 'low', signal: leave.signal });
      if (answer.ok) window.MJHero.upgrade(URL.createObjectURL(await answer.blob()));
    } catch (e) { /* stays at 720p */ }
  }

  async function run() {
    await hero;
    while (!window.MJReels) await sleep(200);
    const { shown, other } = window.MJReels;
    await Promise.all(shown.map((reel) => picture(reel.poster)));
    if (spare) await save(shown.map((reel) => reel.preview).concat('./img/home/mini-reel.mp4'));
    await sharpen();
    for (const reel of other) { await clear(); await picture(reel.poster); }
    if (spare) await save(other.map((reel) => reel.preview));
  }
  addEventListener('DOMContentLoaded', run);
})();
