"use client";

import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from "react";
import { ratioOf, type Film } from "./films";
import { setText, timecode } from "./timecode";

export type PlayerHandle = { element: HTMLDivElement; video: HTMLVideoElement; key: (e: KeyboardEvent) => void; wake: () => void };

/** Volume and mute are remembered from one piece to the next. */
const memory = { level: 1, muted: false };

const Icon = ({ name, d, fill }: { name: string; d: string; fill?: boolean }) => (
  <svg className={name} viewBox="0 0 20 20" aria-hidden="true"><path className={fill ? "fill" : undefined} d={d} /></svg>
);

/** The film with its own controls: mono timecode, square-cut icons, a red playhead. */
export function Player({ film, ref }: { film: Film; ref: Ref<PlayerHandle> }) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const seek = useRef<HTMLInputElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const total = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState({ paused: true, muted: memory.muted, level: memory.level });
  const [idle, setIdle] = useState(false);
  const [loading, setLoading] = useState(false);
  const [full, setFull] = useState(false);
  const scrub = useRef({ on: false, resume: false });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** on touch the first tap only brings the controls back */
  const wasIdle = useRef(false);

  const silent = state.muted || !state.level;
  const length = () => (Number.isFinite(video.current!.duration) ? video.current!.duration : 0);

  const wake = () => {
    setIdle(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { if (video.current && !video.current.paused && !scrub.current.on) setIdle(true); }, 2400);
  };
  const playPause = () => {
    const v = video.current!;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  const jump = (s: number) => { video.current!.currentTime = Math.min(length(), Math.max(0, video.current!.currentTime + s)); };
  const setLevel = (level: number) => {
    const v = video.current!;
    v.volume = Math.min(1, Math.max(0, level));
    v.muted = !v.volume;
  };
  const flipMute = () => {
    const v = video.current!;
    if (v.muted || !v.volume) { v.muted = false; if (!v.volume) v.volume = 0.8; }
    else v.muted = true;
  };
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (root.current!.requestFullscreen !== undefined) root.current!.requestFullscreen().catch(() => {});
    else (video.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.(); // iPhone
  };
  const released = () => {
    if (!scrub.current.on) return;
    if (scrub.current.resume) video.current!.play().catch(() => {});
    scrub.current = { on: false, resume: false };
  };

  useImperativeHandle(ref, () => ({
    element: root.current!,
    video: video.current!,
    wake,
    key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // a focused button keeps its own Space and Enter
      if ((e.key === " " || e.key === "Enter") && (e.target as Element).closest?.("button")) return;
      const actions: Record<string, () => void> = {
        " ": playPause, k: playPause, ArrowLeft: () => jump(-5), ArrowRight: () => jump(5),
        ArrowUp: () => setLevel(video.current!.volume + 0.1), ArrowDown: () => setLevel(video.current!.volume - 0.1),
        m: flipMute, f: fullscreen,
      };
      const act = actions[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!act) return;
      e.preventDefault();
      wake();
      act();
    },
  }));

  useEffect(() => {
    const v = video.current!;
    const box = root.current!;
    v.volume = memory.level;
    v.muted = memory.muted;
    let frame = 0;
    // may run once more after the player has left the page: use the elements held here
    const paint = () => {
      const d = Number.isFinite(v.duration) ? v.duration : 0;
      const t = v.currentTime;
      const bar = seek.current;
      if (!bar) return;
      setText(now.current, timecode(t));
      setText(total.current, timecode(d));
      let loaded = 0;
      for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= t + 0.1) loaded = Math.max(loaded, v.buffered.end(i));
      if (!scrub.current.on) { bar.max = String(d || 1); bar.value = String(t); }
      bar.style.setProperty("--at", `${d ? (Number(bar.value) / d) * 100 : 0}%`);
      bar.style.setProperty("--loaded", `${d ? (loaded / d) * 100 : 0}%`);
      bar.setAttribute("aria-valuetext", `${timecode(t)} of ${timecode(d)}`);
      frame = requestAnimationFrame(paint);
    };
    paint();
    const onFull = () => setFull(document.fullscreenElement === box);
    document.addEventListener("fullscreenchange", onFull);
    wake();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer.current);
      document.removeEventListener("fullscreenchange", onFull);
      if (document.fullscreenElement === box) document.exitFullscreen();
    };
  }, []);

  const sync = () => {
    const v = video.current!;
    if (v.volume) memory.level = v.volume;
    memory.muted = v.muted;
    setState({ paused: v.paused, muted: v.muted, level: v.volume });
  };
  const moved = () => { sync(); wake(); };
  const level = silent ? 0 : state.level;
  const classes = `wm-pl${state.paused ? " is-paused" : ""}${silent ? " is-muted" : ""}${idle ? " is-idle" : ""}${loading ? " is-loading" : ""}${full ? " is-full" : ""}`;

  return (
    <div className={classes} ref={root} onPointerMove={wake} onPointerDown={wake}>
      <video
        ref={video}
        style={{ "--wm-ratio": ratioOf(film) } as CSSProperties}
        src={film.full}
        poster={film.poster}
        preload="auto"
        playsInline
        onPointerDown={(e) => { wasIdle.current = e.pointerType !== "mouse" && idle; }}
        onClick={() => { if (!wasIdle.current) playPause(); wasIdle.current = false; }}
        onDoubleClick={fullscreen}
        onVolumeChange={sync}
        onPlay={moved}
        onPause={moved}
        onEnded={moved}
        onWaiting={() => setLoading(true)}
        onSeeking={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        onCanPlay={() => setLoading(false)}
        onSeeked={() => setLoading(false)}
      />
      <div className="wm-pl__ui">
        <input
          ref={seek}
          className="wm-pl__seek"
          type="range"
          min="0"
          max="1"
          step="any"
          defaultValue="0"
          aria-label="Position"
          onInput={(e) => {
            const v = video.current!;
            if (!scrub.current.on) { scrub.current = { on: true, resume: !v.paused }; v.pause(); }
            v.currentTime = Number(e.currentTarget.value);
          }}
          onPointerUp={released}
          onKeyUp={released}
        />
        <div className="wm-pl__row">
          <button className="wm-pl__play" type="button" onClick={playPause} aria-label={state.paused ? "Play" : "Pause"} title={state.paused ? "Play" : "Pause"}>
            <Icon name="is-a" fill d="M5 3l12 7-12 7z" />
            <Icon name="is-b" fill d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" />
          </button>
          <span className="wm-pl__tc"><span className="wm-pl__now" ref={now}>00:00:00:00</span><span className="wm-pl__total" ref={total}>00:00:00:00</span></span>
          <button className="wm-pl__mute" type="button" onClick={flipMute} aria-label={silent ? "Sound on" : "Sound off"} title={silent ? "Sound on" : "Sound off"}>
            <Icon name="is-a" d="M3 7.5v5M7 5v10M11 2.5v15M15 6v8" />
            <Icon name="is-b" d="M3 7.5v5M7 5v3M7 12v3M11 2.5v5M11 15.5v2M15 6v8M3 2.5l14 15" />
          </button>
          <input className="wm-pl__level" type="range" min="0" max="1" step="0.05" value={level} aria-label="Volume" style={{ "--at": `${level * 100}%` } as CSSProperties} onChange={(e) => setLevel(Number(e.currentTarget.value))} />
          <button className="wm-pl__full" type="button" onClick={fullscreen} aria-label={full ? "Exit full screen" : "Full screen"} title={full ? "Exit full screen" : "Full screen"}>
            <Icon name="is-a" d="M3 7.5V3h4.5M12.5 3H17v4.5M17 12.5V17h-4.5M7.5 17H3v-4.5" />
            <Icon name="is-b" d="M7.5 3v4.5H3M17 7.5h-4.5V3M12.5 17v-4.5H17M3 12.5h4.5V17" />
          </button>
        </div>
      </div>
    </div>
  );
}
