"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** The logos are drawn line by line, a lot of markup, so they come as a file of their own. */
async function draw(into: HTMLElement, signal: AbortSignal) {
  const markup = await (await fetch("/assets/brand-gallery.html", { signal })).text();
  into.innerHTML = markup;
  // The list runs twice in a row, so that it never shows a gap.
  const first = into.querySelector(".mj-brand-sequence")!;
  const copy = document.createElement("template");
  copy.innerHTML = first.outerHTML.replace(/mj-brand-(clip|mask|pattern)/g, "mj-brand-copy-$1");
  const second = copy.content.firstElementChild!;
  second.setAttribute("aria-hidden", "true");
  second.removeAttribute("aria-label");
  first.after(second);
}

/** The running brand names: hold the mouse (or Space) to skim through them faster. */
export function Brands() {
  const root = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const gallery_ = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      draw(gallery_.current!, abort.signal).then(() => setDrawn(true), () => {});
    }, { rootMargin: "150% 0%" });
    near.observe(root.current!);
    return () => { abort.abort(); near.disconnect(); };
  }, []);

  useEffect(() => {
    if (!drawn) return;
    const box = root.current!;
    const gallery = box.querySelector<HTMLElement>(".mj-brand-gallery")!;
    const strip = box.querySelector<HTMLElement>(".mj-brand-viewport")!;
    const track = box.querySelector<HTMLElement>(".mj-brand-track")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const abort = new AbortController();
    const { signal } = abort;

    // The drift speeds up and slows down smoothly.
    let holding = false, rate = 1, target = 1, frame = 0, previous = 0;
    const drift = () => track.getAnimations().find((a) => (a as CSSAnimation).animationName === "mj-brand-drift");
    const tick = (now: number) => {
      const passed = previous ? Math.min(now - previous, 64) : 16;
      previous = now;
      rate += (target - rate) * (1 - Math.exp(-passed / 85));
      if (Math.abs(target - rate) < 0.005) rate = target;
      drift()?.updatePlaybackRate(rate);
      frame = rate === target ? 0 : requestAnimationFrame(tick);
    };
    const speed = (value: number) => {
      target = value;
      if (!frame) { previous = 0; frame = requestAnimationFrame(tick); }
    };
    const hold = (on: boolean) => {
      if (on === holding || (on && (reduced.matches || !drift()))) return;
      holding = on;
      gallery.classList.toggle("is-skimming", on);
      speed(on ? 4 : 1);
    };
    strip.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      if (e.pointerType !== "touch") e.preventDefault();
      hold(true);
      strip.setPointerCapture(e.pointerId);
    }, { signal });
    strip.addEventListener("keydown", (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) hold(true);
    }, { signal });
    for (const type of ["pointerup", "pointercancel", "keyup", "blur"]) addEventListener(type, () => hold(false), { signal });
    strip.addEventListener("blur", () => hold(false), { signal });

    // The names pass under the logo, so they are cut off below the header.
    const clip = () => {
      const bounds = strip.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      strip.style.setProperty("--mj-brand-header-clip", `${Math.max(0, Math.min(bounds.height, header - bounds.top))}px`);
    };
    addEventListener("scroll", clip, { passive: true, signal });
    addEventListener("resize", clip, { signal });
    clip();

    // "Hold to preview" rides above the mouse.
    const tip = cursor.current!;
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || innerWidth <= 768) return;
      tip.style.translate = `calc(${e.clientX}px - 50%) calc(${e.clientY - 8}px - 150%)`;
      tip.style.opacity = "1";
    };
    const leave = () => { tip.style.opacity = "0"; };
    box.addEventListener("pointerenter", follow, { signal });
    box.addEventListener("pointermove", follow, { signal });
    box.addEventListener("pointerleave", leave, { signal });
    addEventListener("scroll", leave, { passive: true, signal });

    return () => { abort.abort(); cancelAnimationFrame(frame); };
  }, [drawn]);

  return (
    <div className="homeworks__showcase cursor_disabled" data-mj-brand-showcase="" ref={root}>
      {/* as tall as the logos will be, so nothing moves when they arrive */}
      <div className="home__brands" ref={gallery_} />
      {drawn && createPortal(
        <div className="homeworks__skimCursor monospace" ref={cursor} aria-hidden="true" style={{ transition: "opacity .3s" }}><span>Hold to preview</span></div>,
        document.body,
      )}
    </div>
  );
}
