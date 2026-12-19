"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Box } from "./arrange";
import { altOf, type Film } from "./films";
import { setText, timecode } from "./timecode";

const SLATS = 6;
const VOLUME = 0.8;

type Props = {
  film: Film;
  index: number;
  wide: Box;
  narrow: Box;
  playing: boolean;
  /** Sound is for mouse hover only, so scrolling on a phone or tabbing stays silent. */
  sound: boolean;
  /** milliseconds after which the tile uncovers itself; undefined while off screen */
  arrived?: number;
  away: boolean;
  /** near the top of its page */
  early?: boolean;
  onPlay: (index: number, sound: boolean) => void;
  onStop: (index: number) => void;
  onOpen: (index: number, tile: HTMLElement) => void;
};

export function Tile({ film, index, wide, narrow, playing, sound, arrived, away, early, onPlay, onStop, onOpen }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const time = useRef<HTMLSpanElement>(null);

  // The preview is fetched only while it plays, and dropped after, so it slows nothing else down.
  useEffect(() => {
    const v = video.current!;
    if (!playing) return;
    let clock = 0;
    let over = false;
    // Browsers only allow sound once the visitor has clicked or pressed a key on the page.
    const allowed = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
    const unmute = () => { if (sound) { v.volume = VOLUME; v.muted = false; } };
    v.src = film.preview;
    v.volume = VOLUME;
    v.muted = !(sound && allowed());
    v.play().catch((error: DOMException) => {
      // AbortError only means the pointer left before loading finished.
      if (over || error.name === "AbortError") return;
      if (v.muted) return onStop(index);
      v.muted = true;
      v.play().catch(() => { if (!over) onStop(index); });
    });
    const tick = () => { setText(time.current, timecode(v.currentTime)); clock = requestAnimationFrame(tick); };
    clock = requestAnimationFrame(tick);
    document.addEventListener("pointerup", unmute);
    document.addEventListener("keydown", unmute);
    return () => {
      over = true;
      cancelAnimationFrame(clock);
      document.removeEventListener("pointerup", unmute);
      document.removeEventListener("keydown", unmute);
      v.pause();
      v.removeAttribute("src");
      v.load();
      setText(time.current, timecode(film.duration));
    };
  }, [playing, sound, film, index, onStop]);

  // The timecode runs up from zero as the tile is uncovered.
  useEffect(() => {
    if (arrived === undefined) return;
    let frame = 0;
    setText(time.current, timecode(0));
    const wait = setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        if (video.current?.getAttribute("src")) return;
        const t = Math.max(0, Math.min(1, (now - start) / 900));
        setText(time.current, timecode(film.duration * (1 - Math.pow(1 - t, 3))));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      step(start);
    }, arrived + 450);
    return () => { clearTimeout(wait); cancelAnimationFrame(frame); };
  }, [arrived, film]);

  const style = {
    "--l": wide.left, "--t": wide.top, "--w": wide.width, "--h": wide.height,
    "--nl": narrow.left, "--nt": narrow.top, "--nw": narrow.width, "--nh": narrow.height,
    ...(arrived !== undefined && { "--wm-delay": `${arrived}ms` }),
  } as CSSProperties;
  const state = `${playing ? " is-playing" : ""}${arrived !== undefined ? " is-in" : ""}${away ? " is-away" : ""}`;

  return (
    <div
      className={`wm__tile${state}`}
      style={style}
      role="listitem"
      tabIndex={0}
      data-index={index}
      data-format={film.format}
      data-featured={film.featured ? "" : undefined}
      data-small={wide.quad ? "" : undefined}
      aria-label={`${film.title}, ${film.client}. Press Enter to watch.`}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") onPlay(index, true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") onStop(index); }}
      onFocus={() => onPlay(index, false)}
      onBlur={() => onStop(index)}
      onClick={(e) => onOpen(index, e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onOpen(index, e.currentTarget);
      }}
    >
      <div className="wm__media">
        {/* the first films are on screen at once: fetch their pictures first */}
        <img src={film.poster} alt={altOf(film)} loading={early && index < 5 ? "eager" : "lazy"} fetchPriority={early && index < 3 ? "high" : undefined} decoding="async" />
        <video ref={video} muted loop playsInline preload="none" aria-hidden="true" onError={() => { if (playing) onStop(index); }} />
      </div>
      <div className="wm__tc"><span className="wm__dot" /><span className="wm__time" ref={time}>{timecode(film.duration)}</span></div>
      <div className="wm__kind">{film.kind}</div>
      <div className="wm__info"><span className="wm__title">{film.title}</span></div>
      {/* viewfinder corners and cross, while the preview plays */}
      <div className="wm-cam" aria-hidden="true">
        <div className="wm-cam__frame"><i /><i /><i /><i /></div>
        <div className="wm-cam__cross" />
      </div>
      <div className="wm__shutter" aria-hidden="true">
        {Array.from({ length: SLATS }, (_, i) => (
          // alternate tiles pull away the other way, so neighbours feel cut, not faded
          <i key={i} style={{ "--wm-slat": `${i * 55}ms`, transformOrigin: index % 2 ? "left center" : undefined } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
