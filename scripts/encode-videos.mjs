// Makes the web versions of Mayur's master videos. Masters are never modified.
// The frame is only scaled down, never cropped or stretched.
//
// Usage: node scripts/encode-videos.mjs <folder with the masters> [--previews] [slug ...]
//   Needs ffmpeg and ffprobe on PATH. Pass slugs to encode only those pieces,
//   --previews to redo only the hover loops and posters.
//
// For each piece it writes to public/img/work/:
//   <slug>.mp4          full piece with sound, for the lightbox
//   <slug>-preview.mp4  short loop with sound, for hovering a mosaic tile
//   <slug>.webp         poster
// To add a piece: add a line here, run the script, then add it to WORK in
// public/assets/work-mosaic.js.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// from = where the preview loop starts, in seconds. poster = time of the still (default: from).
// After re-encoding a piece, raise VERSION in work-mosaic.js so browsers fetch the new files.
const PIECES = [
  { slug: "shreya-ghoshal", file: "Shreya Ghoshal Concert 04 4k.mp4", from: 23, poster: 27.25 },
  { slug: "badshah", file: "Badshah Reel 0.3.mp4", from: 28 },
  { slug: "imran-khan", file: "IMRAN KHAN 02.mp4", from: 48 },
  { slug: "b-praak", file: "bpraak .mp4", from: 65, poster: 69.75 },
  { slug: "bmw", file: "BMW event  v3.mp4", from: 2.5, poster: 5 },
  { slug: "hyrox", file: "HYROX 03.mp4", from: 15 },
  { slug: "nykaa", file: "nykaa Reel v7.mp4", from: 28 },
  { slug: "anuv-jain", file: "anuv jain 02.mp4", from: 82.6, poster: 86.5 },
  { slug: "rishabh-sharma", file: "rishabh sharma 02.mp4", from: 96 },
  { slug: "crocs", file: "crocs v5.mp4", from: 5 },
  { slug: "kidlocal", file: "Graphixer x Kidlocal 02 .mp4", from: 33.5, poster: 34.5 },
  { slug: "king", file: "KING 01.mp4", from: 30 },
  { slug: "badshah-jekin", file: "Badshah x jekin 0.2.mp4", from: 18.0, short: 720 },
  { slug: "karan-aujla", file: "Bestin x karan aujla V3.mp4", from: 28.6, short: 720 },
  { slug: "disha-patani", file: "Disha v2.mp4", from: 11.0, short: 720 },
  { slug: "bacardi", file: "naarma bacardi 11th - 01.mp4", from: 16.4, short: 720 },
  { slug: "purva-aftermovie", file: "purva Aftermovie V3.mp4", from: 19.3, short: 720 },
  { slug: "pernod-live", file: "x live pernod 9august 02.mp4", from: 15.0, short: 720 },
  { slug: "comet", file: "comet v4.mp4", from: 8.7, short: 720 },
  { slug: "tov", file: "TOV V1.mp4", from: 15.9, short: 720 },
  { slug: "thane", file: "Thane 01.mp4", from: 18.4, short: 720 },
  { slug: "zouk", file: "zouk 03.mp4", from: 16.4, short: 720 },
  { slug: "boat-party", file: "issues boat party  04.mp4", from: 16.2, short: 720 },
  { slug: "claridges", file: "cashmir claridges 02.mp4", from: 11.7, short: 720 },
  { slug: "bestin-april", file: "10 April Bestin 03.mp4", from: 15.5, short: 720 },
  { slug: "beach-club", file: "17 July beach club 02.mp4", from: 12.6, short: 720 },
  { slug: "rehearsal", file: "Rehearsal V4.mp4", from: 13.9, short: 720 },
  { slug: "rohit", file: "Rohit Reel 05.mp4", from: 9.9, short: 720 },
  { slug: "paul", file: "Paul Reel 1 v2.2.mp4", from: 18.3, short: 720 },
  { slug: "purva-reel", file: "Purva Reel 1 v5.mp4", from: 15.4, short: 720 },
  { slug: "phone-reel-3", file: "Phone Reel 3 v7.mp4", from: 11.2, short: 720 },
  { slug: "phone-reel-7", file: "Phone Reel 7 - Wall 0.6.MP4", from: 8.7, short: 720 },
];
const PREVIEW_SECONDS = 5;
// Softens the point where the loop restarts.
const loopFade = `afade=t=in:d=0.15,afade=t=out:st=${PREVIEW_SECONDS - 0.2}:d=0.2`;
// Small looping player on the homepage (mini-reel.mp4) and its fullscreen version (video.mp4).
// The file names are fixed because the compiled Nuxt bundle refers to them.
const HERO = { file: "Badshah x jekin 0.2.mp4", from: 6, seconds: 14 };
// Full-width loop behind the homepage title (hero-video.js), joined from whole shots.
// Kept in its original 4:3: the page fills the screen with it, so wide screens trim the top and
// bottom, and phones use the full height.
const BACKGROUND = {
  file: "KING 01.mp4",
  shots: [[2.125, 7.333], [19.083, 20.708], [20.958, 24], [36.083, 37.917], [38.458, 41]],
};

const args = process.argv.slice(2);
const previewsOnly = args.includes("--previews");
const [source, ...only] = args.filter((a) => a !== "--previews");
if (!source || !existsSync(source)) {
  console.error("Usage: node scripts/encode-videos.mjs <folder with the masters> [slug ...]");
  process.exit(1);
}
const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] });
const isVertical = (file) => {
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", file]);
  const { width, height } = JSON.parse(out).streams[0];
  return height > width;
};
// Sets the short side; the long side follows the source ratio.
const scale = (short, vertical) => (vertical ? `scale=${short}:-2` : `scale=-2:${short}`) + ":flags=lanczos,format=yuv420p";
const x264 = (crf, kbps) => ["-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-maxrate", kbps + "k", "-bufsize", kbps * 2 + "k", "-movflags", "+faststart", "-map_metadata", "-1"];
const sound = ["-c:a", "aac", "-b:a", "160k", "-ac", "2"];

const work = join(import.meta.dirname, "../public/img/work");
const home = join(import.meta.dirname, "../public/img/home");
mkdirSync(work, { recursive: true });

// `short` shrinks the full film for pieces that only appear on /reels, to keep the site small.
for (const { slug, file, from, poster = from, short } of PIECES) {
  if (only.length && !only.includes(slug)) continue;
  const input = join(source, file);
  const vertical = isVertical(input);
  if (!previewsOnly) ffmpeg("-i", input, "-map", "0:v:0", "-map", "0:a:0?", "-vf", scale(short ?? (vertical ? 720 : 1080), vertical), ...x264(short ? 25 : 23, short ? 1800 : vertical ? 2500 : 3500), ...sound, join(work, slug + ".mp4"));
  ffmpeg("-ss", String(from), "-t", String(PREVIEW_SECONDS), "-i", input, "-map", "0:v:0", "-map", "0:a:0?", "-vf", scale(540, vertical), ...x264(25, 2000), ...sound, "-af", loopFade, join(work, slug + "-preview.mp4"));
  ffmpeg("-ss", String(poster), "-i", input, "-frames:v", "1", "-vf", scale(720, vertical), "-c:v", "libwebp", "-quality", "80", join(work, slug + ".webp"));
  console.log("  ✓ " + slug);
}

if (!previewsOnly && (!only.length || only.includes("hero"))) {
  const input = join(source, HERO.file);
  ffmpeg("-i", input, "-map", "0:v:0", "-map", "0:a:0?", "-vf", scale(1080, false), ...x264(23, 3500), ...sound, join(home, "video.mp4"));
  ffmpeg("-ss", String(HERO.from), "-t", String(HERO.seconds), "-i", input, "-an", "-vf", scale(480, false), ...x264(25, 1200), join(home, "mini-reel.mp4"));
  console.log("  ✓ hero");
}

if (!previewsOnly && (!only.length || only.includes("background"))) {
  const { file, shots } = BACKGROUND;
  const parts = shots.map(([from, to], i) => `[0:v]trim=${from}:${to},setpts=PTS-STARTPTS[s${i}]`).join(";");
  const joined = shots.map((_, i) => `[s${i}]`).join("") + `concat=n=${shots.length},format=yuv420p[v]`;
  ffmpeg("-i", join(source, file), "-filter_complex", `${parts};${joined}`, "-map", "[v]", "-an", ...x264(24, 3200), join(home, "hero-king.mp4"));
  ffmpeg("-i", join(home, "hero-king.mp4"), "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", join(home, "hero-king.webp"));
  console.log("  ✓ background");
}
