/*
 * The menu on the "page not found" screen is broken: the glass is cracked from one hit, the links
 * hang crooked and the bottom edge is jagged. Loaded after mj-nav.js, only by app/not-found.tsx.
 */
(function () {
  'use strict';
  const W = 1000;
  const H = 600;
  const HIT = [715, 215]; // where the glass was struck

  const style = document.createElement('style');
  style.textContent = `
    .mjn__panel { clip-path: polygon(0 0, 100% 0, 100% 93%, 91% 99%, 84% 94%, 77% 100%, 70% 90%, 62% 97%, 55% 95%,
      47% 100%, 41% 92%, 33% 98%, 24% 93%, 17% 100%, 9% 94%, 0 98%); }
    .mj-crack { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 3; overflow: visible; }
    .mj-crack path { fill: none; stroke-linejoin: bevel; vector-effect: non-scaling-stroke; }
    .mj-crack .shard { stroke: none; fill: #fff; opacity: 0; }
    .mj-crack .shade { stroke: rgba(0, 0, 20, .55); stroke-width: 3px; }
    .mj-crack .edge { stroke: rgba(255, 255, 255, .7); stroke-width: 1px; }
    .mjn-open .mj-crack .shard { opacity: var(--glint); transition: opacity .12s .62s; }
    .mjn-open .mj-crack .line { animation: mj-split .22s .6s cubic-bezier(.2, .8, .3, 1) both; }
    .mj-crack .line { stroke-dasharray: 1; stroke-dashoffset: 1; }
    .mjn-closing .mj-crack .line { stroke-dashoffset: 0; }
    .mjn-closing .mj-crack .shard { opacity: var(--glint); }
    .mjn-open .mjn__inner { animation: mj-jolt .45s .6s linear; }
    .mjn__links li:nth-child(1) { rotate: -2.2deg; }
    .mjn__links li:nth-child(2) { rotate: 1.4deg; translate: 3% 0; }
    .mjn__links li:nth-child(3) { rotate: -.6deg; translate: -2% 4%; }
    .mjn__links li:nth-child(4) { rotate: 3deg; translate: 2% 0; }
    .mjn__links li:nth-child(5) { rotate: -3.4deg; translate: 0 6%; }
    .mjn__links li { transition: rotate .35s cubic-bezier(.3, 2.2, .4, 1); }
    .mjn__links li:hover, .mjn__links li:focus-within { rotate: 0deg; }
    @keyframes mj-split { to { stroke-dashoffset: 0; } }
    @keyframes mj-jolt { 0% { translate: 0; } 12% { translate: -14px 6px; } 28% { translate: 11px -5px; }
      46% { translate: -7px 2px; } 66% { translate: 4px -1px; } 100% { translate: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .mjn-open .mj-crack .line, .mjn-open .mjn__inner { animation: none; }
      .mj-crack .line { stroke-dashoffset: 0; }
    }`;
  document.head.appendChild(style);

  // The same cracks on every visit.
  let seed = 404;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Rays run out from the hit; rings join neighbouring rays, so the pieces between read as shards.
  const RINGS = [34, 92, 190, 1300];
  const rays = Array.from({ length: 13 }, (_, i) => {
    const angle = (i + random() * 0.6) / 13 * Math.PI * 2;
    return RINGS.map((radius, k) => {
      const bend = angle + (random() - 0.5) * 0.22;
      const far = radius * (k === 3 ? 1 : 0.75 + random() * 0.5);
      return [Math.round(HIT[0] + Math.cos(bend) * far), Math.round(HIT[1] + Math.sin(bend) * far)];
    });
  });
  const cracks = rays.map((ray) => 'M' + [HIT, ...ray].join(' L'));
  const shards = [];
  rays.forEach((ray, i) => {
    const next = rays[(i + 1) % rays.length];
    for (let k = 0; k < 3; k += 1) {
      if (random() < 0.75 - k * 0.12) cracks.push('M' + ray[k] + ' L' + next[k]);
      if (random() < 0.28) shards.push(['M' + [ray[k], ray[k + 1], next[k + 1], next[k]].join(' L') + 'Z', (0.03 + random() * 0.08).toFixed(2)]);
    }
  });

  const path = (cls, d, extra) => '<path class="' + cls + '" d="' + d + '"' + (extra || '') + '/>';
  const svg = '<svg class="mj-crack" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
    shards.map(([d, glint]) => path('shard', d, ' style="--glint:' + glint + '"')).join('') +
    cracks.map((d) => path('line shade', d, ' pathLength="1" transform="translate(2 2)"') + path('line edge', d, ' pathLength="1"')).join('') +
    '</svg>';

  (function add() {
    const frame = document.querySelector('.mjn__frame');
    if (!frame) return setTimeout(add, 50);
    if (!frame.querySelector('.mj-crack')) frame.insertAdjacentHTML('beforeend', svg);
  })();
})();
