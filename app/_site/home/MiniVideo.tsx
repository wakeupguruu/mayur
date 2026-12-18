"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

declare global {
  interface Window {
    MJLoad?: { hero: Promise<void> };
  }
}

const speaker = "M11 5 6 9H3v6h3l5 4V5Z";

/** The small film beside the intro; a click plays it full screen with sound. */
export function MiniVideo() {
  const preview = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"closed" | "open" | "closing">("closed");

  // Fetched and started only as it comes near, and after the film at the top has what it needs.
  useEffect(() => {
    const video = preview.current!;
    let over = false;
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      video.muted = true;
      video.play().catch(() => {});
    }, { rootMargin: "100% 0%" });
    Promise.resolve(window.MJLoad?.hero).then(() => { if (!over) near.observe(video.closest(".mj-intro-wrap")!); });
    return () => { over = true; near.disconnect(); };
  }, []);

  const close = useCallback(() => setState((now) => (now === "open" ? "closing" : now)), []);

  return (
    <div className="homeMiniVideo mj-mini-on cursor_disabled" onClick={() => setState("open")}>
      <button className="mini-video__button mini-video__wrapper" type="button" aria-label="Open Mayur Joshi video">
        <video ref={preview} loop muted playsInline preload="none">
          <source src="/img/home/mini-reel.mp4" type="video/mp4" />
        </video>
      </button>
      {state !== "closed" && <Player closing={state === "closing"} close={close} closed={() => setState("closed")} />}
    </div>
  );
}

function Player({ closing, close, closed }: { closing: boolean; close: () => void; closed: () => void }) {
  const overlay = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const v = video.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    overlay.current!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
    v.volume = 1;
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    const done = window.MJBack?.open(close); // Back closes it (mj-back.js)
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      done?.();
      root.style.overflow = overflow;
    };
  }, [close]);

  useEffect(() => {
    if (!closing) return;
    video.current!.pause();
    overlay.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).onfinish = closed;
  }, [closing, closed]);

  /** "Close video" rides above the mouse, except over the controls. */
  const follow = (x: number, y: number, show: boolean) => {
    const tip = cursor.current!;
    tip.style.translate = `calc(${x}px - 50%) calc(${y - 8}px - 150%)`;
    tip.style.opacity = show && innerWidth > 600 ? "1" : "0";
  };

  return createPortal(
    <>
      <div
        ref={overlay}
        className="homeVideoOverlay cursor_disabled"
        role="dialog"
        aria-modal="true"
        aria-label="Mayur Joshi fullscreen video"
        onClick={(e) => { e.stopPropagation(); close(); }}
        onPointerMove={(e) => follow(e.clientX, e.clientY, !(e.target as Element).closest(".homeVideoOverlay__controls"))}
        onPointerLeave={(e) => follow(e.clientX, e.clientY, false)}
      >
        <div className="homeVideoOverlay__stage">
          <video ref={video} className="homeVideoOverlay__video" loop playsInline onVolumeChange={(e) => setMuted(e.currentTarget.muted)}>
            <source src="/img/home/video.mp4" type="video/mp4" />
          </video>
        </div>
        <button type="button" className="homeVideoOverlay__closeButton" aria-label="Close video"><span /><span /></button>
        <div className="homeVideoOverlay__controls" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="homeVideoOverlay__soundButton" aria-label={muted ? "Unmute video" : "Mute video"} onClick={() => { video.current!.muted = !video.current!.muted; }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={speaker} />
              {muted ? <><path d="m17 9 4 4" /><path d="m21 9-4 4" /></> : <><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>}
            </svg>
          </button>
        </div>
      </div>
      <div className="homeVideoOverlay__closeCursor monospace" ref={cursor} aria-hidden="true"><span>Close video</span></div>
    </>,
    document.body,
  );
}
