"use client";

import { useEffect } from "react";
import { films } from "../work/films";
import { Mosaic } from "../work/Mosaic";

declare global {
  interface Window {
    /** For mj-load.js, which fetches these ahead of time: the films on this page, then the rest. */
    MJReels?: { shown: Reel[]; other: Reel[] };
  }
}
type Reel = { poster: string; preview: string };

/** The ten films picked for the homepage. */
export function SelectedWork() {
  useEffect(() => {
    const reel = ({ poster, preview }: Reel) => ({ poster, preview });
    window.MJReels = { shown: films.slice(0, 10).map(reel), other: films.slice(10).map(reel) };
  }, []);
  return <Mosaic selected />;
}
