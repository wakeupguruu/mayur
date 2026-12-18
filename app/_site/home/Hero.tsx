"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    /** mj-load.js hands over the 1080p film here once it is wholly downloaded. */
    MJHero?: { upgrade: (url: string) => void };
  }
}

/* The reel holds one shot from every film (scripts/encode-reel.mjs). Upright screens get their
   own cut. Raise ?v= after replacing a file. This runs as the page is read, before any script has
   loaded, so the film starts downloading at once and only the cut this screen needs. */
const start = `(function(v){
var cut='/img/home/reel'+(matchMedia('(max-aspect-ratio: 1/1)').matches?'-portrait':'');
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
v.muted=true;v.poster=cut+'.webp';v.preload=still?'none':'auto';v.autoplay=!still;v.src=cut+'.mp4?v=2';
})(document.currentScript.previousElementSibling)`;

/** The looping showreel behind the first screen. */
export function HeroVideo() {
  const media = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = media.current!;
    let video = box.querySelector("video")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const portrait = matchMedia("(max-aspect-ratio: 1/1)");
    const abort = new AbortController();
    const { signal } = abort;
    let visible = true;
    const sync = () => {
      if (visible && !reduced.matches) video.play().catch(() => {});
      else video.pause();
    };
    const onScreen = new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; sync(); });
    onScreen.observe(box.closest(".banner__hero")!);
    reduced.addEventListener("change", sync, { signal });
    portrait.addEventListener("change", () => {
      const cut = `/img/home/reel${portrait.matches ? "-portrait" : ""}`;
      video.poster = `${cut}.webp`;
      video.src = `${cut}.mp4?v=2`;
      sync();
    }, { signal });

    // The sharper copy takes over where the loop starts again: the old film holds its last frame
    // until the new one is showing, so nothing blinks or waits.
    window.MJHero = {
      upgrade(url) {
        if (portrait.matches || reduced.matches) return;
        const sharp = document.createElement("video");
        sharp.muted = sharp.loop = sharp.playsInline = true;
        sharp.preload = "auto";
        sharp.tabIndex = -1;
        sharp.style.cssText = "position:absolute;inset:0;opacity:0";
        sharp.src = url;
        sharp.addEventListener("canplaythrough", () => {
          const soft = video;
          soft.after(sharp);
          soft.loop = false;
          soft.addEventListener("ended", () => {
            if (portrait.matches) { soft.loop = true; sharp.remove(); sync(); return; } // turned upright meanwhile
            sharp.addEventListener("playing", () => {
              sharp.style.cssText = "";
              // React drew the old element, so it is hidden, not taken out.
              soft.hidden = true;
              soft.removeAttribute("src");
              soft.load();
            }, { once: true });
            video = sharp;
            sync();
          }, { once: true, signal });
        }, { once: true });
      },
    };

    return () => {
      abort.abort();
      onScreen.disconnect();
      delete window.MJHero;
    };
  }, []);

  return (
    <div className="mj-hero-media" aria-hidden="true" ref={media}>
      <video loop muted playsInline tabIndex={-1} suppressHydrationWarning />
      <script dangerouslySetInnerHTML={{ __html: start }} />
    </div>
  );
}
