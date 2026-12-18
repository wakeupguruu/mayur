import { ratioOf, type Film } from "./films";

/*
 * Every tile has exactly the shape of its video, so nothing is cropped. Rows are sized to fill
 * the full width. "|" separates columns; "hh" is two wide tiles stacked, and "q" is four vertical
 * tiles in a 2x2 block, about the size of one.
 *
 * Every size on the page is "so much of the width plus so many gaps", so it is worked out here,
 * on the server, and written as CSS. No script measures or places anything.
 *
 * The rows are written out in full so that the 12 wide and 20 vertical films end together;
 * revisit them when films are added or removed.
 */
const WIDE = ["h|v", "hh|q|v", "v|hh|v", "h|v|v", "v|q|hh", "hh|v|v", "h|v|v", "h|v"];
/** Phones: two of the vertical groups hold four films, so only four are left for the end. */
const NARROW = ["h", "v|v", "h", "v|v", "v|v", "h", "v|hh", "h", "v|v", "h", "v|v", "v|v", "h", "v|hh", "h", "v|v", "h", "v|v", "v|v"];

/** The homepage's ten. */
const SELECTED_WIDE = ["h|v", "hh|v|v", "v|hh|v"];
const SELECTED_NARROW = ["h", "v|v", "h", "v|v", "h", "v|hh"];

/** [share of the width, number of gaps] */
type Length = readonly [number, number];
const add = (a: Length, b: Length): Length => [a[0] + b[0], a[1] + b[1]];
const times = (a: Length, n: number): Length => [a[0] * n, a[1] * n];
const css = ([width, gaps]: Length) => `calc(${+(width * 100).toFixed(4)}cqw + ${+gaps.toFixed(4)} * var(--wm-gap))`;

export type Box = { left: string; top: string; width: string; height: string; quad: boolean };

function arrange(films: Film[], patterns: string[], perRow: number) {
  const queue = { h: [] as number[], v: [] as number[] };
  films.forEach((film, i) => queue[film.format].push(i));
  const count = (pattern: string, sign: string) => pattern.split(sign).length - 1;
  const fits = (p: string) => count(p, "h") <= queue.h.length && count(p, "v") + 4 * count(p, "q") <= queue.v.length;

  const boxes: Box[] = [];
  let top: Length = [0, 0];
  for (let n = 0; queue.h.length + queue.v.length; n++) {
    const next = patterns[n % patterns.length];
    const pattern = fits(next) ? next : patterns.find(fits);
    // Leftovers that match no pattern share one last row.
    const columns = pattern
      ? pattern.split("|").map((c) => c === "q"
        ? { tiles: queue.v.splice(0, 4), quad: true }
        : { tiles: [...c].map((f) => queue[f as "h" | "v"].shift()!), quad: false })
      : [...queue.h.splice(0, 2), ...queue.v.splice(0, perRow)].map((i) => ({ tiles: [i], quad: false }));
    // A column is (row height - inner gaps) * k wide. A 2x2 block fits the same formula.
    const sized = columns.map((column) => {
      const ratios = column.tiles.map((i) => ratioOf(films[i]));
      return column.quad
        ? { ...column, ratios, inner: 1 - 1 / ratios[0], k: ratios[0] }
        : { ...column, ratios, inner: column.tiles.length - 1, k: 1 / ratios.reduce((sum, r) => sum + 1 / r, 0) };
    });
    const k = sized.reduce((sum, c) => sum + c.k, 0);
    let height: Length = [1 / k, (sized.reduce((sum, c) => sum + c.inner * c.k, 0) - (sized.length - 1)) / k];
    if (!pattern && height[0] > 0.5) height = [0.5, 0]; // a short last row is not blown up
    let left: Length = [0, 0];
    for (const column of sized) {
      const width = times(add(height, [0, -column.inner]), column.k);
      const across = column.quad ? 2 : 1;
      const each = times(add(width, [0, -(across - 1)]), 1 / across);
      let y = top;
      column.tiles.forEach((index, i) => {
        const tall = times(each, 1 / column.ratios[i]);
        boxes[index] = { left: css(add(left, times(add(each, [0, 1]), i % across))), top: css(y), width: css(each), height: css(tall), quad: column.quad };
        if (i % across === across - 1) y = add(add(y, tall), [0, 1]);
      });
      left = add(add(left, width), [0, 1]);
    }
    top = add(add(top, height), [0, 1]);
  }
  return { boxes, height: css(add(top, [0, -1])) };
}

/** Every film (/work), or the ten picked for the homepage. */
export const layouts = (films: Film[], selected?: boolean) => ({
  wide: arrange(films, selected ? SELECTED_WIDE : WIDE, 4),
  narrow: arrange(films, selected ? SELECTED_NARROW : NARROW, 2),
});
