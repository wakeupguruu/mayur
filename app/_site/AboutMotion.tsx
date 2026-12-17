"use client";

import { useEffect } from "react";

const clamp = (t: number) => Math.max(0, Math.min(1, t));
/** 0 to n-1 in a random order, every order as likely as any other. */
function shuffled(n: number) {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

const out = (power: number) => (t: number) => 1 - Math.pow(1 - t, power);

/** Item i of n, each starting `step` after the one before and taking 0.5. */
const staggered = (p: number, i: number, n: number, step: number) => clamp((p * (0.5 + step * (n - 1)) - step * i) / 0.5);

/** How far the element's top has come from `from` to `to`, in screen heights. */
const travelled = (box: DOMRect, from: number, to: number) => clamp((from * innerHeight - box.top) / ((from - to) * innerHeight));

type Paint = (box: DOMRect) => void;

/** Effects drawn over a stretch of scrolling: [data-scrub] says which. */
function scrubs(signal: AbortSignal) {
  const painters: [HTMLElement, Paint][] = [];
  document.querySelectorAll<HTMLElement>("[data-scrub]").forEach((el) => {
    for (const kind of el.dataset.scrub!.split(" ")) {
      const words = [...el.querySelectorAll<HTMLElement>(".ab-word")];
      if (kind === "wipe") { // the lines and what is between them draw in from the left
        painters.push([el, (box) => {
          const t = travelled(box, 0.9, 0.7);
          if (el.classList.contains("marqueeText")) el.style.clipPath = t < 1 ? `inset(0 ${(1 - t) * 100}% 0 0)` : "";
          else el.style.setProperty("--mj-in", t.toFixed(4)); // mj-about.css
        }]);
      } else if (kind === "away") { // blurs as it passes the top
        painters.push([el, (box) => {
          const t = travelled(box, 0.05, -0.3);
          el.style.filter = `blur(${(t * 20).toFixed(1)}px)`;
        }]);
      } else if (kind === "random") {
        const order = shuffled(words.length);
        painters.push([el, (box) => {
          const p = travelled(box, 0.9, 0.5);
          words.forEach((word, i) => {
            const t = out(5)(staggered(p, order[i], words.length, 0.03));
            word.style.opacity = t.toFixed(3);
            word.style.transform = t < 1 ? `translateZ(${-100 * (1 - t)}px)` : "";
          });
        }]);
      }
    }
  });
  const paint = () => {
    // read everything, then write: mixing the two lays the page out again for each item
    const boxes = painters.map(([el]) => el.getBoundingClientRect());
    painters.forEach(([, draw], i) => draw(boxes[i]));
  };
  addEventListener("scroll", paint, { passive: true, signal });
  addEventListener("resize", paint, { signal });
  paint();
}

/** The opening is held still while its three lines rise to the paragraph, and "Scroll" goes. */
function opening(signal: AbortSignal) {
  const intro = document.querySelector<HTMLElement>(".about__intro");
  const row = intro?.querySelector<HTMLElement>(".mj-about-row");
  const list = row?.querySelector("ul");
  const text = intro?.querySelector("p.lead");
  if (!intro || !row || !list || !text) return;
  const ease = (t: number) => clamp(t) * clamp(t) * (3 - 2 * clamp(t));
  const update = () => {
    const held = clamp(scrollY / Math.max(1, (intro.offsetHeight - innerHeight) * 0.8));
    const room = list.getBoundingClientRect().top - text.getBoundingClientRect().bottom - Math.max(22, innerWidth * 0.022);
    [...list.children].forEach((line, i) => {
      (line as HTMLElement).style.setProperty("--mj-up", (Math.max(0, room) * ease(held * 1.4 - 0.2 * i)).toFixed(1));
    });
    row.style.setProperty("--mj-gone", ease(held * 3).toFixed(3));
  };
  addEventListener("scroll", update, { passive: true, signal });
  addEventListener("resize", update, { signal });
  update();
}

/** Text that comes in each time it is scrolled to: [data-reveal] is rise or words. */
function reveals(signal: AbortSignal) {
  const playing = new Map<Element, Animation[]>();
  // A paragraph starts a little up the screen, or it has finished before it is looked at.
  const watcher = (margin: string) => new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting, boundingClientRect: box }) => {
    const animations = playing.get(target)!;
    if (isIntersecting) animations.forEach((a) => { if (a.playState === "paused") a.play(); });
    else if (box.bottom <= 0 || box.top >= innerHeight) animations.forEach((a) => { a.pause(); a.currentTime = 0; });
  }), { threshold: 0.05, rootMargin: `0px 0px -${margin} 0px` });
  const seen = watcher("5%"), read = watcher("18%");

  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
    // "from" only: each ends at whatever the element's own styles say at the time
    const animate = (node: Element, from: Keyframe, duration: number, delay = 0, easing = "cubic-bezier(.16,1,.3,1)") => {
      const animation = node.animate([{ ...from, offset: 0 }], { duration, delay, easing, fill: "backwards" });
      animation.pause();
      animation.onfinish = null;
      return animation;
    };
    const mode = el.dataset.reveal;
    const words = mode === "words" ? [...el.querySelectorAll(".ab-word")] : [];
    const each = Math.min(750, words.length * 22) / Math.max(1, words.length - 1);
    playing.set(el, mode === "words"
      ? words.map((word, i) => animate(word, { opacity: 0 }, 550, i * each, "cubic-bezier(.215,.61,.355,1)"))
      : [animate(el, { opacity: 0, translate: "0 8px" }, 700)]);
    (mode === "words" ? read : seen).observe(el);
  });
  signal.addEventListener("abort", () => {
    seen.disconnect();
    read.disconnect();
    playing.forEach((animations) => animations.forEach((a) => a.cancel()));
  });
}

/** Everything that moves on the About page only. It draws nothing itself. */
export function AboutMotion() {
  useEffect(() => {
    const abort = new AbortController();
    opening(abort.signal);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scrubs(abort.signal);
      reveals(abort.signal);
    }
    return () => abort.abort();
  }, []);
  return null;
}
