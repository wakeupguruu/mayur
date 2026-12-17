"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Strips } from "../Strips";
import { journalTitle, notes } from "./data";

const EASE = "cubic-bezier(.7, 0, .15, 1)";

function play(el: Element, frames: Keyframe[] | PropertyIndexedKeyframes, options: KeyframeAnimationOptions) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return el.animate(frames, { easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards", ...options, ...(reduced && { duration: 0, delay: 0 }) });
}

/** The note grows out of its tile, or with `back` shrinks into it. */
function grow(note: HTMLElement, tile: Element, back?: boolean) {
  const photo = note.querySelector<HTMLElement>(".mj-note__photo")!;
  const a = note.getBoundingClientRect();
  const b = tile.getBoundingClientRect();
  const px = (n: number) => `${n.toFixed(1)}px`;
  const options: KeyframeAnimationOptions = { duration: back ? 550 : 700, easing: EASE, direction: back ? "reverse" : "normal", fill: "both" };
  const moves = [
    play(note, { clipPath: [`inset(${px(b.top - a.top)} ${px(a.right - b.right)} ${px(a.bottom - b.bottom)} ${px(b.left - a.left)} round 4px)`, "inset(0px 0px 0px 0px round 4px)"] }, options),
    play(photo, [
      { left: px(b.left - a.left), top: px(b.top - a.top), width: px(b.width), height: px(b.height) },
      { left: "0px", top: "0px", width: px(photo.offsetWidth), height: px(photo.offsetHeight) },
    ], options),
  ];
  return Promise.all(moves.map((m) => m.finished)).then(() => moves.forEach((m) => m.cancel()), () => {});
}

/** Six tiles on one screen; a tile grows over the grid into the full note. `initial` is the note
    whose own address was opened. */
export function Notes({ initial }: { initial?: number }) {
  const [open, setOpen] = useState(initial ?? null);
  const [turned, setTurned] = useState<{ from: number; step: number; key: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLElement>(null);
  /** the tile to grow out of, once the note is on screen */
  const growFrom = useRef<number | null>(null);
  const closing = useRef(false);
  const leaveStep = useRef<() => void>(() => {}); // tells mj-back.js that the note has closed

  const tile = (index: number) => stage.current!.querySelectorAll<HTMLAnchorElement>(".mj-tile a")[index];
  const current = useRef(open);
  current.current = open;

  const hide = useCallback(async () => {
    const index = current.current;
    if (index === null || closing.current) return;
    closing.current = true;
    leaveStep.current(); // and with it goes the note's address
    leaveStep.current = () => {};
    const page = note.current!.querySelector(".mj-note__page")!;
    const fade = play(page, { opacity: [1, 0] }, { duration: 180, fill: "forwards" });
    await grow(note.current!, tile(index), true);
    fade.cancel();
    flushSync(() => { setOpen(null); setTurned(null); }); // the tiles take focus again only once drawn
    closing.current = false;
    document.title = journalTitle;
    tile(index).focus({ preventScroll: true });
  }, []);

  const enter = useCallback((index: number) => {
    leaveStep.current = window.MJBack?.open(() => void hide(), { url: notes[index].href, under: "/journal" }) ?? (() => {});
  }, [hide]);

  function show(e: MouseEvent, index: number) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab still works
    e.preventDefault();
    if (current.current !== null) return;
    growFrom.current = index;
    enter(index);
    setOpen(index);
  }

  const turn = useCallback((step: number) => {
    const from = current.current;
    if (from === null || closing.current) return;
    const to = (from + step + notes.length) % notes.length;
    history.replaceState(history.state, "", notes[to].href);
    setTurned((last) => ({ from, step, key: (last?.key ?? 0) + 1 }));
    setOpen(to);
  }, []);

  // Opened straight on a note (a shared link or a refresh).
  useEffect(() => {
    if (initial === undefined) return;
    note.current!.focus({ preventScroll: true });
    enter(initial);
    return () => leaveStep.current();
  }, [initial, enter]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (current.current === null || document.documentElement.classList.contains("mjn-open")) return;
      if (e.key === "Escape") void hide();
      else if (e.key === "ArrowRight") turn(1);
      else if (e.key === "ArrowLeft") turn(-1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [hide, turn]);

  // What moves once a note is on the page: it grows from its tile, or wipes over the last one.
  useLayoutEffect(() => {
    if (open === null) return;
    const read = note.current!.querySelector<HTMLElement>(".mj-note__read")!;
    read.scrollTop = 0;
    // Only a note that does not fit keeps the wheel from the page.
    read.toggleAttribute("data-lenis-prevent", read.scrollHeight > read.clientHeight + 1);
    const rise = (delay: number) => [...read.children].forEach((line, i) =>
      play(line, { opacity: [0, 1], transform: ["translateY(24px)", "none"] }, { duration: 700, delay: delay + i * 60 }));
    if (growFrom.current !== null) {
      note.current!.focus({ preventScroll: true });
      void grow(note.current!, tile(growFrom.current));
      growFrom.current = null;
      rise(380);
    } else if (turned) {
      const photo = note.current!.querySelector("img.mj-note__photo:last-of-type")!;
      play(photo, { clipPath: [turned.step > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", "inset(0 0 0 0)"] }, { duration: 650, easing: EASE });
      rise(120);
    }
    if (turned) document.title = `${notes[open].title} · Mayur Joshi`;
  }, [open, turned]);

  // the last note's photo stays under the next one while it wipes in
  useEffect(() => {
    if (!turned) return;
    const done = setTimeout(() => note.current?.querySelector<HTMLElement>(".mj-note__photo[data-old]")?.setAttribute("hidden", ""), 650);
    return () => clearTimeout(done);
  }, [turned]);

  const shown = open === null ? null : notes[open];

  return (
    <div className="mj-notes" ref={stage}>
      <h1 className="mj-notes__name">Journal</h1>
      <ol className="mj-notes__tiles" inert={shown !== null}>
        {notes.map((n, i) => (
          <li className="mj-tile" key={n.slug}>
            <a href={n.href} aria-haspopup="dialog" onClick={(e) => show(e, i)}>
              <img src={n.photo} alt="" width={1280} height={720} draggable={false} />
              <span className="mj-tile__top monospace">
                <span>{`Nº00${i + 1}`}</span>
                <span className="mj-tile__plus" aria-hidden="true" />
              </span>
              <span className="mj-tile__copy">
                <span className="mj-tile__title" role="heading" aria-level={2}>{n.title}</span>
                <span className="mj-tile__more"><span className="monospace">{n.excerpt}</span></span>
              </span>
            </a>
          </li>
        ))}
      </ol>
      <article className="mj-note" ref={note} hidden={!shown} tabIndex={-1} role="dialog" aria-labelledby="mj-note-title">
        {turned && <img key={`old-${turned.key}`} className="mj-note__photo" data-old="" src={notes[turned.from].photo} alt="" />}
        {shown && <img key={`photo-${turned?.key ?? 0}`} className="mj-note__photo" src={shown.photo} alt="" />}
        <div className="mj-note__page">
          <div className="mj-note__bar monospace">
            <span>{shown && `Nº00${open! + 1} / 00${notes.length}`}</span>
            <button type="button" onClick={() => void hide()}>Close ×</button>
          </div>
          <div className="mj-note__read">
            <h2 id="mj-note-title">{shown?.title}</h2>
            {shown?.paragraphs.map((text) => <p key={text}>{text}</p>)}
          </div>
          <div className="mj-note__foot monospace">
            <button type="button" onClick={() => turn(-1)}>← Previous</button>
            <button type="button" onClick={() => turn(1)}>Next note →</button>
          </div>
        </div>
      </article>
      <Strips join="footer" />
    </div>
  );
}
