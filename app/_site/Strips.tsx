"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type Props = {
  /** Where the strips sit: at the end of a section that another follows, or just before the
      footer. Left out, they follow the footer itself. */
  join?: "section" | "footer";
  className?: string;
};

/**
 * The ten strips that close over the end of a section as the next thing comes up. The browser
 * moves them from the scroll position itself (site.css), in the same frame as the scroll, so
 * their edges cannot trail behind it.
 */
export function Strips({ join, className }: Props) {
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
      const close = window.MJStrips([node], join === "section" ? [] : node);
      addEventListener("scroll", close, { passive: true, signal });
      addEventListener("resize", close, { signal });
      close();
    };
    if (window.SiteScripts === "ready") start();
    else addEventListener("site:scripts", start, { signal });
    return () => abort.abort();
  }, [join]);

  return (
    <div className={["overlay", join ? `site-joins site-joins--${join}` : "site-strips", className].filter(Boolean).join(" ")} ref={overlay} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{ "--after": 9 - i } as CSSProperties} /> // the lowest closes first
      ))}
    </div>
  );
}
