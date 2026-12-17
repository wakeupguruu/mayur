"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    SiteScripts?: "loading" | "ready";
    MJStrips?: { (overlays: Element[], slow: Element | Element[]): () => void; make(): HTMLElement };
  }
}

/** Loads the scripts the whole site shares, in order, once React has taken over the page. */
function loadScripts(names: string[]) {
  if (window.SiteScripts) return;
  window.SiteScripts = "loading";
  let left = names.length;
  for (const name of names) {
    const script = document.createElement("script");
    script.src = `/assets/${name}.js`;
    script.async = false; // keep the order
    if (name === "mj-nav") script.dataset.mode = "button";
    script.onload = () => {
      if (--left) return;
      window.SiteScripts = "ready";
      window.dispatchEvent(new Event("site:scripts"));
    };
    document.body.appendChild(script);
  }
}

/** The wheel sets where the page should be; each frame covers a tenth of what is left. */
function smoothWheel(signal: AbortSignal) {
  let target = 0, at = 0, frame = 0, last = 0;
  const glide = (now: number) => {
    const passed = Math.min(64, now - last);
    last = now;
    at += (target - at) * (1 - Math.pow(0.9, passed / (1000 / 60)));
    if (Math.abs(target - at) < 0.5) at = target;
    scrollTo(0, at);
    frame = at === target ? 0 : requestAnimationFrame(glide);
  };
  addEventListener("wheel", (e) => {
    if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    // Panels that scroll by themselves (credits, an open film) keep the wheel.
    if ((e.target as Element).closest?.("[data-lenis-prevent], textarea, select")) return;
    if (getComputedStyle(document.documentElement).overflow === "hidden") return;
    e.preventDefault();
    if (!frame) at = target = scrollY;
    const step = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    target = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, target + step));
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(glide); }
  }, { passive: false, signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
}

const SIGNS = "abcdefghijklmnopqrstuvwxyz!@#$%^&*-_+=;:<>,";

/** Each letter in turn: hidden, then a couple of random signs, then itself. */
function spell(label: HTMLElement, busy: WeakSet<Element>) {
  if (busy.has(label)) return;
  busy.add(label);
  const was = label.innerHTML;
  const text = label.textContent ?? "";
  // one box per letter, held at the letter's own width, so the line does not jitter
  label.textContent = "";
  const boxes = [...text].map((letter) => {
    const box = document.createElement("span");
    box.textContent = letter;
    box.style.cssText = "display:inline-block;white-space:pre;padding:0;transition:none";
    label.appendChild(box);
    return box;
  });
  boxes.map((box) => box.getBoundingClientRect().width).forEach((width, i) => { boxes[i].style.width = `${width}px`; });
  const since = performance.now();
  let swapped = 0;
  const frame = (now: number) => {
    const swap = now - swapped > 40;
    if (swap) swapped = now;
    let left = 0;
    boxes.forEach((box, i) => {
      const t = now - since - (i + 1) * 20;
      const done = t >= 90;
      if (!done) left += 1;
      box.style.opacity = t < 0 ? "0" : "1";
      if (done) box.textContent = text[i];
      else if (t >= 0 && swap && text[i] !== " ") box.textContent = SIGNS[Math.floor(Math.random() * SIGNS.length)];
    });
    if (left) requestAnimationFrame(frame);
    else { label.innerHTML = was; busy.delete(label); }
  };
  frame(since);
}

/** The title stays put while the text runs over it, so it goes with the first of the scrolling. */
function fadeTitle(signal: AbortSignal) {
  const title = document.querySelector<HTMLElement>(".marqueeText[data-fade]");
  if (!title) return;
  let asked = 0;
  const paint = () => {
    asked = 0;
    const t = Math.max(0, Math.min(1, scrollY / (innerHeight * 0.3)));
    title.style.filter = `blur(${(t * 20).toFixed(1)}px)`;
    title.style.opacity = ((1 - t) * (1 - t)).toFixed(3); // dims faster than it blurs
  };
  addEventListener("scroll", () => { asked ||= requestAnimationFrame(paint); }, { passive: true, signal });
  paint();
}

/** The titles run at the same speed in pixels on every page. */
function paceTitles(signal: AbortSignal) {
  const set = () => document.querySelectorAll<HTMLElement>(".marqueeText__track").forEach((track) => {
    const seconds = track.scrollWidth / 8 / (innerWidth <= 600 ? 80 : 150);
    track.style.setProperty("--time", `${seconds.toFixed(2)}s`);
  });
  set();
  document.fonts.ready.then(set);
  addEventListener("resize", set, { signal });
}

/** Footer labels rise into place as they come into view. */
function revealFooter(signal: AbortSignal) {
  const seen = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    seen.unobserve(target);
    target.animate([{ opacity: 0, translate: "0 8px" }, { opacity: 1, translate: "0 0" }],
      { duration: 700, easing: "cubic-bezier(.16,1,.3,1)" });
  }));
  document.querySelectorAll(".footer .address, .footer .button > span:first-child").forEach((el) => seen.observe(el));
  signal.addEventListener("abort", () => seen.disconnect());
}

/** Only the shared scripts, for a page with no scrolling effects of its own. */
export function Scripts({ names }: { names: string[] }) {
  useEffect(() => loadScripts(names), [names]);
  return null;
}

/** Everything on a page that moves. It draws nothing itself. */
export function Effects({ scripts }: { scripts: string[] }) {
  useEffect(() => {
    loadScripts(scripts);
    const abort = new AbortController();
    const { signal } = abort;
    paceTitles(signal);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      smoothWheel(signal);
      fadeTitle(signal);
      revealFooter(signal);
      const busy = new WeakSet<Element>();
      // delegated, so links added later (Credits) behave the same
      document.addEventListener("pointerover", (e) => {
        const link = (e.target as Element).closest?.<HTMLElement>(".wrapper .hover_effect");
        if (!link || e.pointerType !== "mouse" || link.contains(e.relatedTarget as Node | null)) return;
        spell(link.querySelector("span") ?? link, busy);
      }, { signal });
    }
    return () => abort.abort();
  }, [scripts]);
  return null;
}
