// The "page not found" screen, sent as a finished page like the others, so it shows at once.
// Site pages are rewritten to /public documents before routing (next.config.mjs) and static
// files are served from /public first, so only genuinely unknown addresses arrive here.
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#1a1a1a">
<meta name="robots" content="noindex">
<title>404, media offline | Mayur Joshi</title>
<link rel="icon" href="/favicon.png">
<script src="/assets/mj-curtain.js" data-arrive></script>
<script src="/assets/mj-back.js"></script>
<link rel="stylesheet" href="/assets/mj-nav.css">
<link rel="stylesheet" href="/assets/mj-fonts-cinematic.css">
<style>
:root { --primarycolor: #bababa; --black: #111; --border: 1px solid hsla(0, 0%, 100%, 0.7); }
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; min-height: 100%; background: #1a1a1a; color: var(--primarycolor); -webkit-font-smoothing: antialiased; }
@font-face {
  font-family: "MJ Title";
  src: url("/assets/fonts/Westgate-Bold.woff2") format("woff2");
  font-display: swap;
}

@font-face {
  font-family: "MJ Digits";
  src: url("/assets/fonts/fontshare/panchang-600.woff2") format("woff2");
  font-display: swap;
}

@font-face {
  font-family: "MJ Body";
  src: url("/assets/fonts/fontshare/satoshi-500.woff2") format("woff2");
  font-display: swap;
}

@font-face {
  font-family: "MJ Label";
  src: url("/assets/fonts/fontshare/chillax-400.woff2") format("woff2");
  font-display: swap;
}

.page {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: clamp(14px, 2.4vh, 28px);
  animation: appear 0s 0.6s both;
  min-height: 100vh;
  min-height: 100svh;
  padding: 0 3vw 4vh;
  font-family: "MJ Body", sans-serif;
  text-align: center;
}

/* The screen lines and darkened corners of the rest of the site. */
.page::after {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: repeating-linear-gradient(transparent 0 3px, rgba(0, 0, 0, 0.18) 3px 4px);
  box-shadow: inset 0 0 14vw rgba(0, 0, 0, 0.75);
}

/* The logo sits where it does on every page: centred, on the Menu button's line. */
.top {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: calc(max(3.35vw, 34px) * 2);
  font-family: "MJ Label", sans-serif;
  font-size: 13px;
  text-transform: uppercase;
}

.name {
  grid-column: 2;
}

.code {
  margin: 0;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.name {
  color: #d9d9d9;
  font-family: "MJ Title", sans-serif;
  font-size: clamp(44px, 4.3vw, 86px);
  line-height: 1;
  text-decoration: none;
  text-transform: uppercase;
}

.stage {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* White numbers on a black sheet, multiplied over the film: it shows only inside them. */
.screen {
  position: relative;
  isolation: isolate;
  mix-blend-mode: lighten; /* the black around the numbers lets the page through */
  width: min(1100px, 100%);
  height: min(46vh, 40vw);
  overflow: hidden;
}

.reel {
  position: absolute;
  inset: 0; /* without it the centred text of the page starts the film half way across */
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(1.5) saturate(1.2);
}

.number {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: #000;
  color: #fff;
  font-family: "MJ Digits", sans-serif;
  font-size: min(36vh, 26vw, 300px);
  line-height: 1;
  mix-blend-mode: multiply;
}

/* The darkest frames would leave the numbers invisible, so a faint outline stays. */
.screen::after {
  content: "404";
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: transparent;
  font-family: "MJ Digits", sans-serif;
  font-size: min(36vh, 26vw, 300px);
  line-height: 1;
  -webkit-text-stroke: 1px rgba(255, 255, 255, 0.45);
}

.title {
  margin: 2.4vh 0 0;
  color: #d9d9d9;
  font-family: "MJ Title", sans-serif;
  font-size: clamp(34px, 5.2vw, 76px);
  font-weight: 400;
  line-height: 0.95;
  text-transform: uppercase;
}

.copy {
  margin: 12px 0 0;
  font-size: clamp(16px, 1.4vw, 20px);
  line-height: 1.4;
}

.back {
  display: inline-flex;
  gap: 40px;
  margin-top: 22px;
  padding: 14px 4px;
  border-top: var(--border);
  border-bottom: var(--border);
  color: #d9d9d9;
  font-family: "MJ Label", sans-serif;
  text-decoration: none;
  text-transform: uppercase;
}

.back:hover,
.back:focus-visible {
  background: var(--primarycolor);
  color: var(--black);
  outline: none;
}


@media (max-width: 600px) {
  .page {
    padding: 0 20px 4vh;
  }

  .code {
    display: none;
  }

  .screen {
    height: 30svh;
  }

  .number,
  .screen::after {
    font-size: 25vw;
  }
}

@media (prefers-reduced-motion: reduce) {
  .reel {
    display: none;
  }

  .screen {
    background: url("/img/home/reel.webp") center / cover;
  }
}
</style>
<script src="/assets/mj-nav.js" data-mode="button" defer></script>
<script src="/assets/mj-404.js" defer></script>
<script src="/assets/mj-credits.js" defer></script>
<script defer src="/_vercel/speed-insights/script.js"></script>
</head>
<body>
<main class="page">
      <header class="top">
        <a href="/" class="name">Mayur Graphixer</a>
        <p class="code" aria-hidden="true">TC 00:04:04:00</p>
      </header>

      <section class="stage">
        <div class="screen" aria-hidden="true">
          <video class="reel" autoplay muted loop playsinline poster="/img/home/reel.webp">
            <source src="/img/home/reel-portrait.mp4" type="video/mp4" media="(max-aspect-ratio: 1/1)">
            <source src="/img/home/reel.mp4" type="video/mp4">
          </video>
          <div class="number">404</div>
        </div>
        <h1 class="title">This one didn't make the cut.</h1>
        <p class="copy">The page you asked for is offline, moved or never shot.</p>
        <a href="/" class="back">
          Back to home <span aria-hidden="true">↗</span>
        </a>
      </section>
</main>
</body>
</html>
`;

export function GET() {
  return new Response(PAGE, { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
