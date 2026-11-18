# PXPush brand specification

Source: deployed CSS in RECON/source-pages/home.html, _nuxt/entry.CQSbLAcy.css and _nuxt/index.CEnG83Iu.css.

```css
:root {
 --bg: oklch(21.78% 0 0); /* original #1a1a1a */
 --surface: oklch(17.76% 0 0); /* original #111 */
 --fg: oklch(88.53% 0 0); /* original home #d9d9d9 */
 --muted: oklch(78.88% 0 0); /* original #bababa */
 --border: oklch(100% 0 0 / .7); /* original white 70% */
 --accent: oklch(31.41% .212 264.05); /* source #03049c; original exact hex retained in runtime */
 --display-font: SemiSqueezed, sans-serif;
 --body-font: Graphik, sans-serif;
 --mono-font: Mono, monospace;
}
```

1. Giant condensed section marquees and numbered operational labels.
2. Charcoal, grey, blue and grey-lilac section fields from source variables.
3. Asymmetric thirds-based layouts with fine rules and sparse controls.
4. CRT scanlines, phosphor glow, metallic extruded logo and scroll-driven shaders.
5. Self-host all five original families; preserve original responsive rules.

## Approved home-screen revision — 17 October 2026

- Central homepage emblem: custom MJ monogram in `assets/mj-monogram.svg`, extruded by the existing Three.js logo renderer. The original chrome material, bevel, depth, environment reflections, lights and rotation remain unchanged.
- Next homepage section: the home page's `--lightgrey` token is now `#555d60`, explicitly requested by the user. Intro text and rules use the existing light foreground for contrast on the darker background. Other pages retain their existing tokens.

Exact original root declarations:

The logo refinement uses the two supplied references (`image.png` and `image-1.png`): a continuous MJ/oval silhouette with shared letter geometry, and a custom flowing lowercase `mayur joshi` wordmark. The wordmark is outlined vector lettering, rather than a substituted font. The existing chrome rendering settings and approved `#555d60` homepage section color remain locked.

Latest refinement: the circled lower join is removed, leaving an open gap between the M upright and J hook. The wordmark now reads `MAYUR JOSHI` in geometric uppercase lettering. Its `410 × 60` viewBox and all existing responsive display dimensions are unchanged.

```css
:root{--bgcolor:#1a1a1a;--primarycolor:#bababa;--red:#ff001a;--grey:#bababa;--black:#111;--lightblue:#9fe4f3;--blue:#03049c;--cream:#bab5a6;--green:#0f0;--pink:#a7849d;--lightgrey:#71737d;--columns:20;--bannerHeight:170vh;--radius:.5vw;--border:1px solid hsla(0,0%,100%,.7);--borderFade:1px solid hsla(0,0%,100%,.5)}
```
