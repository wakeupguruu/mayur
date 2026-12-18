/* Text effects shared by About and the homepage. Words come from Words.tsx. */

export const clamp = (t: number) => Math.max(0, Math.min(1, t));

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
export function scrubs(signal: AbortSignal) {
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
      } else if (kind === "away" || kind === "clear") { // blurs as it passes the top; "clear" fades too
        painters.push([el, (box) => {
          const t = travelled(box, 0.05, -0.3);
          el.style.filter = `blur(${(t * 20).toFixed(1)}px)`;
          if (kind === "clear") el.style.opacity = (1 - t).toFixed(3);
        }]);
      } else if (kind === "random" || kind === "random-long") { // words arrive from depth, in no order
        const order = shuffled(words.length);
        painters.push([el, (box) => {
          const p = travelled(box, 0.9, kind === "random" ? 0.5 : 0);
          words.forEach((word, i) => {
            const t = out(5)(staggered(p, order[i], words.length, 0.03));
            word.style.opacity = t.toFixed(3);
            word.style.transform = t < 1 ? `translateZ(${-100 * (1 - t)}px)` : "";
          });
        }]);
      } else if (kind === "read") { // words light up in order, from 80% up the screen until the end passes it
        painters.push([el, (box) => {
          // near the end of the page the last words could never light up otherwise
          const left = document.documentElement.scrollHeight - innerHeight - scrollY;
          const done = Math.max(0, box.bottom - 0.8 * innerHeight - left);
          const p = clamp((0.8 * innerHeight - box.top) / Math.max(1, box.height - done));
          words.forEach((word, i) => { word.style.opacity = staggered(p, i, words.length, 0.05).toFixed(3); });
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
  document.fonts.ready.then(() => { if (!signal.aborted) paint(); });
  paint();
}

/** Text that comes in each time it is scrolled to: [data-reveal] is rise, focus, fade or words. */
export function reveals(signal: AbortSignal) {
  const playing = new Map<Element, Animation[]>();
  // A paragraph starts a little up the screen, or it has finished before it is looked at.
  const watcher = (margin: string, threshold = 0.05) => new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting, boundingClientRect: box }) => {
    const animations = playing.get(target)!;
    if (isIntersecting) animations.forEach((a) => { if (a.playState === "paused") a.play(); });
    else if (box.bottom <= 0 || box.top >= innerHeight) animations.forEach((a) => { a.pause(); a.currentTime = 0; });
  }), { threshold, rootMargin: `0px 0px -${margin} 0px` });
  const seen = watcher("5%"), read = watcher("18%"), early = watcher("8%", 0);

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
      : mode === "fade" ? [animate(el, { opacity: 0 }, 700, 0, "cubic-bezier(.25,.46,.45,.94)")]
      : mode === "focus" ? [animate(el, { opacity: 0, translate: "0 8px", filter: "blur(4px)" }, 900)]
      : [animate(el, { opacity: 0, translate: "0 8px" }, 700)]);
    (mode === "words" ? read : mode === "fade" ? early : seen).observe(el);
  });
  signal.addEventListener("abort", () => {
    seen.disconnect();
    read.disconnect();
    early.disconnect();
    playing.forEach((animations) => animations.forEach((a) => a.cancel()));
  });
}
