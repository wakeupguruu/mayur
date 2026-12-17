const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

/** 00:01:58:03, at 25 frames a second. */
export const timecode = (seconds: number) => {
  const s = Math.max(0, seconds || 0);
  return `${pad(s / 3600)}:${pad((s / 60) % 60)}:${pad(s % 60)}:${pad((s % 1) * 25)}`;
};

/** Rewrites a time that changes every frame in place, so nothing watching the page rescans it. */
export const setText = (el: Element | null, text: string) => {
  const node = el?.firstChild as Text | null | undefined;
  if (node && node.data !== text) node.data = text;
};

export const clipName = (index: number) => `A001C${String(index + 1).padStart(3, "0")}`;
