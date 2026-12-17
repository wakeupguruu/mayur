"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { films } from "./films";
import { Player, type PlayerHandle } from "./Player";
import { Receipt } from "./Receipt";

declare global {
  interface Window {
    MJBack?: { open: (close: () => void) => () => void };
  }
}

export type Opened = { index: number; tile: HTMLElement; from: DOMRect; still: HTMLCanvasElement | null };

/** Moves el from one screen box to another; null means its own place. */
function fly(el: HTMLElement, from: DOMRect | null, to: DOMRect | null, duration: number) {
  const now = el.getBoundingClientRect();
  el.getAnimations().forEach((a) => a.cancel());
  const home = el.getBoundingClientRect();
  const at = (b: DOMRect | null) => b
    ? `translate(${b.left - home.left}px,${b.top - home.top}px) scale(${b.width / home.width},${b.height / home.height})`
    : "none";
  return el.animate([{ transform: at(from ?? now), transformOrigin: "0 0" }, { transform: at(to), transformOrigin: "0 0" }],
    { duration, easing: "cubic-bezier(.3,.75,.15,1)", fill: "both" });
}

/** One film, full screen, with sound and its credits. */
export function Lightbox({ index, tile, from, still, onClosed }: Opened & { onClosed: () => void }) {
  const film = films[index];
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<PlayerHandle>(null);
  const [open, setOpen] = useState(false);
  const [flying, setFlying] = useState(false);
  const [tall, setTall] = useState(() => film.format === "v" || innerHeight < 640);
  const closing = useRef(false);
  const close = useRef<() => void>(() => {});

  useEffect(() => {
    const { element, video, key, wake } = player.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    closing.current = false;
    let back: (() => void) | undefined;
    const shown = requestAnimationFrame(() => setOpen(true));

    // the player travels from the tile to its place, showing the same picture until the film runs
    const landed = () => {
      setFlying(false);
      video.play().catch(() => {});
      if (!still) return;
      const reveal = () => { still.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).finished.then(() => still.remove(), () => {}); };
      video.addEventListener("playing", reveal, { once: true });
      setTimeout(reveal, 1500);
    };
    if (still) video.after(still);
    if (reduced) landed();
    else {
      setFlying(true);
      const way = fly(element, from, null, 620);
      way.onfinish = () => { way.cancel(); landed(); };
    }

    close.current = () => {
      if (closing.current) return;
      closing.current = true;
      back?.();
      root.style.overflow = overflow;
      setOpen(false);
      video.pause();
      if (reduced) setTimeout(onClosed, 300);
      else {
        setFlying(true);
        // the scrollbar is back, so ask where the tile is now
        fly(element, null, tile.getBoundingClientRect(), 460).onfinish = onClosed;
      }
      tile.focus({ preventScroll: true });
    };
    back = window.MJBack?.open(() => close.current()); // Back closes the film (mj-back.js)

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (document.fullscreenElement) return;
        e.preventDefault();
        e.stopPropagation();
        close.current();
        return;
      }
      if (e.key === "Tab") { // focus stays inside the dialog
        const stops = [...box.current!.querySelectorAll<HTMLElement>("button,input")].filter((el) => el.offsetParent || el.matches(".wm-box__close"));
        const at = stops.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        wake();
        stops[(at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
        return;
      }
      key(e);
    };
    document.addEventListener("keydown", onKey, true);
    const resize = new ResizeObserver(() => setTall(film.format === "v" || innerHeight < 640));
    resize.observe(box.current!);
    box.current!.querySelector<HTMLElement>(".wm-box__close")!.focus({ preventScroll: true });

    return () => {
      cancelAnimationFrame(shown);
      document.removeEventListener("keydown", onKey, true);
      resize.disconnect();
      root.style.overflow = overflow;
      if (!closing.current) back?.();
      still?.remove();
    };
  }, [film, from, still, tile, onClosed]);

  return createPortal(
    <div
      ref={box}
      className={`wm-box has-receipt${open ? " is-open" : ""}${flying ? " is-flying" : ""}${tall ? " is-tall" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={film.title}
      // events from here would otherwise reach the grid, which React counts as their parent
      onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) close.current(); }}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <button className="wm-box__close" type="button" onClick={() => close.current()}>Close ✕</button>
      <div className="wm-box__frame" data-format={film.format}>
        <Player film={film} ref={player} />
        <div className="wm-box__bar"><span>{film.title}</span><span>{film.role}</span></div>
      </div>
      <Receipt film={film} index={index} />
    </div>,
    document.body,
  );
}
