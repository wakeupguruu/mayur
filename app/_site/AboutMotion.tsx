"use client";

import { useEffect } from "react";
import { clamp, reveals, scrubs } from "./motion";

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
