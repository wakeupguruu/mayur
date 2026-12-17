"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/**
 * The ten strips that close over the end of a section as the footer comes up. The browser
 * moves them from the footer's own position (site.css), in the same frame as the scroll, so
 * their edges cannot trail behind it.
 */
export function Strips() {
  const overlay = useRef<HTMLDivElement>(null);

  // Browsers without scroll-driven animations (Firefox): the site's script does the same job.
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return;
    const abort = new AbortController();
    const { signal } = abort;
    const start = () => {
      const node = overlay.current;
      if (!node || !window.MJStrips) return;
      node.dataset.mjStart = "1";
      const close = window.MJStrips([node], node);
      addEventListener("scroll", close, { passive: true, signal });
      addEventListener("resize", close, { signal });
      close();
    };
    if (window.SiteScripts === "ready") start();
    else addEventListener("site:scripts", start, { signal });
    return () => abort.abort();
  }, []);

  return (
    <div className="overlay site-strips" ref={overlay} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{ "--after": 9 - i } as CSSProperties} /> // the lowest closes first
      ))}
    </div>
  );
}
