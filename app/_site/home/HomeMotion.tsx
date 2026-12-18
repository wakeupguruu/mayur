"use client";

import { useEffect } from "react";
import { clamp, reveals, scrubs } from "../motion";

/** The shade at the top of the section being read. */
function shades(signal: AbortSignal) {
  const pairs = [...document.querySelectorAll<HTMLElement>(".topOverlay__section")].map((shade) => [shade, shade.closest("section") ?? shade.parentElement!] as const);
  const update = () => {
    const boxes = pairs.map(([, section]) => section.getBoundingClientRect());
    pairs.forEach(([shade], i) => shade.classList.toggle("is-visible", boxes[i].top <= innerHeight * 0.05 && boxes[i].bottom >= innerHeight * 0.2));
  };
  addEventListener("scroll", update, { passive: true, signal });
  addEventListener("resize", update, { signal });
  update();
}

/* The small video. On wide screens it uncovers, from the top edge down, as the intro's first
   paragraph comes onto the screen, follows past the last buttons and stops near the end of the intro. It is
   cut away again from its bottom edge up, evenly with the scrolling, and has gone before the
   strips get up to it. Only the scroll position moves it, so it never jumps. */
function miniVideo(signal: AbortSignal) {
  const wrap = document.querySelector<HTMLElement>(".mj-intro-wrap")!;
  const mini = wrap.querySelector<HTMLElement>(".homeMiniVideo")!;
  const button = mini.querySelector<HTMLElement>(".mini-video__button")!;
  const paragraph = wrap.querySelector("#intro p.lead")!;
  let asked = 0;
  const update = () => {
    asked = 0;
    const height = innerHeight;
    const wide = innerWidth > 600;
    const box = wrap.getBoundingClientRect();
    // how far above the end of the intro the film stops (mj-order.css): low, clear of the buttons
    const park = wide ? height * 0.05 : 0;
    mini.style.setProperty("--mj-park", `${park.toFixed(1)}px`);
    const video = button.getBoundingClientRect(); // its full box, whatever is clipped away
    // on phones it sits under the text, so its own position counts there
    const first = wide ? paragraph.getBoundingClientRect() : video;
    const coming = clamp((height - first.top) / (height * 0.25));
    // The strips start as the end of the intro comes up to the bottom of the screen, and have to
    // climb before they are level with the film: it stops above the end, and on phones there is
    // room under it (mj-order.css). So the cut can finish a little after they set off.
    const room = Math.max(0, box.bottom - video.bottom); // from the film to the end of the intro
    const gone = height - Math.min(height * (wide ? 0.1 : 0.18), room * (wide ? 0.5 : 0.7));
    // where the intro is short, the cut takes less, so the film still stays open for a while
    const open = box.bottom - first.top - height * 0.25; // scrolling from fully open to the strips
    const cut = height * (wide ? Math.max(0.15, Math.min(0.22, open / height / 2)) : 0.2);
    const going = clamp((gone + cut - box.bottom) / cut);
    mini.style.setProperty("--mj-intro-in", coming.toFixed(3));
    mini.style.setProperty("--mj-intro-out", going.toFixed(3));
  };
  const ask = () => { asked ||= requestAnimationFrame(update); };
  addEventListener("scroll", ask, { passive: true, signal });
  addEventListener("resize", ask, { signal });
  document.fonts.ready.then(ask);
  update();
}

/** The stacked cards leave together only if they are all the same height. */
function evenCards(signal: AbortSignal) {
  const cards = [...document.querySelectorAll<HTMLElement>(".benefits__items--item")];
  const even = () => {
    cards.forEach((card) => { card.style.minHeight = ""; });
    const tallest = Math.max(0, ...cards.map((card) => card.offsetHeight));
    cards.forEach((card) => { card.style.minHeight = `${tallest}px`; });
  };
  addEventListener("resize", even, { signal });
  document.fonts.ready.then(even);
  even();
}

/** Everything that moves on the homepage only. It draws nothing itself. */
export function HomeMotion() {
  useEffect(() => {
    const abort = new AbortController();
    const { signal } = abort;
    evenCards(signal);
    miniVideo(signal);
    shades(signal);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scrubs(signal);
      reveals(signal);
    }
    return () => abort.abort();
  }, []);
  return null;
}
