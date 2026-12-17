/*
 * Homepage hero: a looping showreel with a title and subtitle along the bottom.
 *
 * - The reel holds one shot from every film (scripts/encode-reel.mjs). Upright screens
 *   get their own cut, where every shot fills the screen.
 * - The video goes inside .banner__hero--wrapper so it inherits the site's fade and
 *   parallax on scroll.
 * - The copy replaces the site's small intro paragraph (hidden in hero-video.css).
 * - The site's mini video stays hidden until the hero scrolls away: its progress is
 *   written to --mj-mini-in (0 to 1) on .homeMiniVideo.
 *
 * Nuxt owns this markup and may re-render it on load, so the layers are added again
 * if they go missing. With reduced motion on, only the poster shows.
 */
(function () {
  'use strict';
  const REEL = './img/home/reel';
  const REEL_PORTRAIT = './img/home/reel-portrait';
  const TITLE = ['Mayur Joshi.']; // one entry per line
  const SUBTITLE = ["The night ends. The vibe doesn't."];
  // Share of the hero scrolled away when the mini video starts and finishes uncovering
  // (same timing as the Film package frame).
  const MINI_FROM = 0.2, MINI_TO = 0.48;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio: 1/1)');
  let visible = true;

  const media = document.createElement('div');
  media.className = 'mj-hero-media';
  media.setAttribute('aria-hidden', 'true');
  let video = document.createElement('video'); // swapped for the sharper copy, see upgrade()
  video.muted = video.loop = video.playsInline = true;
  video.preload = reduced.matches ? 'none' : 'auto';
  function pickCut() {
    const cut = portrait.matches ? REEL_PORTRAIT : REEL;
    video.poster = cut + '.webp';
    video.src = cut + '.mp4?v=2'; // raise after replacing the file
  }
  pickCut();
  video.tabIndex = -1;
  media.appendChild(video);

  // Not a real <h2>/<p>: video-editor-motion.js hides and animates those tags.
  const copy = document.createElement('div');
  copy.className = 'mj-hero-copy';
  const title = document.createElement('div');
  title.className = 'mj-hero-title';
  title.setAttribute('role', 'heading');
  title.setAttribute('aria-level', '2');
  TITLE.forEach((text, i) => {
    const line = document.createElement('span');
    line.textContent = text;
    if (i) title.append(' ');
    title.append(line);
  });
  const subtitle = document.createElement('div');
  subtitle.className = 'mj-hero-subtitle';
  SUBTITLE.forEach((text) => {
    const line = document.createElement('span');
    line.textContent = text;
    subtitle.append(line, ' ');
  });
  copy.append(title, subtitle);

  // mj-load.js hands over the 1080p film once it is wholly here. It takes over where the loop
  // starts again: the old film holds its last frame until the new one is showing, so nothing
  // blinks or waits.
  function upgrade(url) {
    if (portrait.matches || reduced.matches) return;
    const sharp = document.createElement('video');
    sharp.muted = sharp.loop = sharp.playsInline = true;
    sharp.preload = 'auto';
    sharp.tabIndex = -1;
    sharp.style.opacity = '0';
    sharp.src = url;
    sharp.addEventListener('canplaythrough', () => {
      const soft = video;
      soft.after(sharp);
      soft.loop = false;
      soft.addEventListener('ended', () => {
        if (portrait.matches) { soft.loop = true; sharp.remove(); sync(); return; } // turned upright meanwhile
        sharp.addEventListener('playing', () => { sharp.style.opacity = ''; soft.remove(); soft.removeAttribute('src'); soft.load(); }, { once: true });
        video = sharp;
        sync();
      }, { once: true });
    }, { once: true });
  }
  window.MJHero = { upgrade };

  function sync() {
    if (visible && !reduced.matches) video.play().catch(() => {});
    else video.pause();
  }

  const onScreen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  });

  // The site keeps drawing its (now hidden) cloud scene. A 1px canvas makes that
  // almost free. The site restores the size on window resize, so repeat it there.
  function shrinkClouds() {
    const clouds = document.querySelector('.home-cloud-canvas canvas');
    if (clouds && clouds.width > 1) clouds.width = clouds.height = 1;
  }

  function revealMini() {
    const mini = document.querySelector('.homeMiniVideo');
    const hero = document.querySelector('.banner__hero');
    if (!mini || !hero) return;
    const r = hero.getBoundingClientRect();
    const t = (-r.top / r.height - MINI_FROM) / (MINI_TO - MINI_FROM);
    const value = Math.max(0, Math.min(1, t)).toFixed(3);
    if (mini.style.getPropertyValue('--mj-mini-in') !== value) mini.style.setProperty('--mj-mini-in', value);
    mini.classList.toggle('mj-mini-on', value > 0);
  }

  function mount() {
    shrinkClouds();
    revealMini();
    const hero = document.querySelector('.banner__hero');
    const wrapper = hero && hero.querySelector('.banner__hero--wrapper');
    if (!wrapper) return;
    if (media.parentNode !== wrapper) { wrapper.appendChild(media); sync(); }
    if (copy.parentNode !== hero) {
      hero.appendChild(copy);
      onScreen.disconnect();
      onScreen.observe(hero);
    }
  }

  addEventListener('scroll', revealMini, { passive: true });
  reduced.addEventListener('change', sync);
  portrait.addEventListener('change', () => { pickCut(); sync(); });
  addEventListener('resize', () => setTimeout(() => { shrinkClouds(); revealMini(); }));
  mount();
  new MutationObserver(mount).observe(document.body, { childList: true, subtree: true });
})();
