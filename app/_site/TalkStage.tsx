"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Holds the blue form in place once its end reaches the bottom of the screen, a little
 * longer than the scroll that brought it there; then the footer (`after`) comes up.
 */
export function TalkStage({ children, after }: { children: ReactNode; after: ReactNode }) {
  const talk = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = talk.current!;
    const abort = new AbortController();
    // Stick once the bottom of the form reaches the bottom of the screen.
    const stick = () => { panel.style.top = `${Math.min(0, innerHeight - panel.offsetHeight)}px`; };
    addEventListener("resize", stick, { signal: abort.signal });
    const resized = new ResizeObserver(stick);
    resized.observe(panel);
    stick();
    return () => {
      abort.abort();
      resized.disconnect();
    };
  }, []);

  return (
    <div className="static__embed">
      <div className="static__embed--content">
        <div className="mj-talk-hold">
          <div className="mj-talk" ref={talk}>{children}</div>
        </div>
        {after}
      </div>
    </div>
  );
}
