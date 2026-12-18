"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { layouts } from "./arrange";
import { films as all } from "./films";
import { Lightbox, type Opened } from "./Lightbox";
import { Tile } from "./Tile";

/** The frame a tile is showing, as a canvas, so the picture does not change while it travels. */
function snapshot(tile: HTMLElement) {
  const video = tile.querySelector("video")!;
  const image = tile.querySelector("img")!;
  const live = tile.classList.contains("is-playing") && video.readyState > 1;
  const width = live ? video.videoWidth : image.naturalWidth;
  const height = live ? video.videoHeight : image.naturalHeight;
  if (!width) return null;
  const canvas = document.createElement("canvas");
  canvas.className = "wm-pl__still";
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(live ? video : image, 0, 0, width, height);
  return canvas;
}

/** The grid of films: hover to play, click to watch in full. */
export function Mosaic({ selected }: { selected?: boolean }) {
  const films = useMemo(() => (selected ? all.slice(0, 10) : all), [selected]);
  const layout = useMemo(() => layouts(films, selected), [films, selected]);
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState<{ index: number; sound: boolean } | null>(null);
  const [arrived, setArrived] = useState<Record<number, number>>({});
  const [opened, setOpened] = useState<Opened | null>(null);

  const play = useCallback((index: number, sound: boolean) => {
    setPlaying((now) => (now?.index === index ? now : { index, sound }));
  }, []);
  const stop = useCallback((index: number) => setPlaying((now) => (now?.index === index ? null : now)), []);
  const open = useCallback((index: number, tile: HTMLElement) => {
    // where the tile is and what it shows right now, before anything moves
    setOpened({ index, tile, from: tile.getBoundingClientRect(), still: snapshot(tile) });
    setPlaying(null);
  }, []);
  const closed = useCallback(() => setOpened(null), []);

  // Tiles that arrive together uncover one after another, left to right, top to bottom.
  useEffect(() => {
    const grid = root.current!.querySelector<HTMLElement>(".wm__grid")!;
    const seen = new IntersectionObserver((entries) => {
      const together = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)
        .map((tile) => ({ tile, box: tile.getBoundingClientRect() }))
        .sort((a, b) => a.box.top - b.box.top || a.box.left - b.box.left);
      if (!together.length) return;
      const frame = grid.getBoundingClientRect();
      const delays: Record<number, number> = {};
      together.forEach(({ tile, box }, order) => {
        seen.unobserve(tile);
        delays[Number(tile.dataset.index)] = order * 110 + Math.round((box.left - frame.left) / (frame.width / 4)) * 40;
      });
      setArrived((now) => ({ ...now, ...delays }));
    }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
    grid.querySelectorAll(".wm__tile").forEach((tile) => seen.observe(tile));
    return () => seen.disconnect();
  }, []);

  // Touch screens cannot hover, so the tile most in view plays instead.
  useEffect(() => {
    if (!matchMedia("(hover: none)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const shown = new Map<Element, number>();
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((e) => shown.set(e.target, e.intersectionRatio));
      let best = -1;
      let most = 0.6;
      shown.forEach((ratio, tile) => { if (ratio >= most) { most = ratio; best = Number((tile as HTMLElement).dataset.index); } });
      setPlaying(best < 0 ? null : { index: best, sound: false });
    }, { threshold: [0, 0.3, 0.6, 0.8, 1] });
    root.current!.querySelectorAll(".wm__tile").forEach((tile) => watch.observe(tile));
    return () => watch.disconnect();
  }, []);

  return (
    <div className="wm is-armed" ref={root}>
      <div className="wm__head">
        <span>{selected ? "Selected work" : "All work"} · {films.length} pieces</span>
        <span>Hover to play · Click to watch in full</span>
      </div>
      <div className="wm__body">
        <div className="wm__grid" role="list" style={{ "--h": layout.wide.height, "--nh": layout.narrow.height } as CSSProperties}>
          {films.map((film, i) => (
            <Tile
              key={film.title}
              film={film}
              index={i}
              wide={layout.wide.boxes[i]}
              narrow={layout.narrow.boxes[i]}
              playing={playing?.index === i && !opened}
              sound={playing?.index === i && playing.sound}
              arrived={arrived[i]}
              away={opened?.index === i}
              early={!selected}
              onPlay={play}
              onStop={stop}
              onOpen={open}
            />
          ))}
        </div>
      </div>
      {selected && <a className="wm__all" href="/work">See all work →</a>}
      {opened && <Lightbox {...opened} onClosed={closed} />}
    </div>
  );
}
