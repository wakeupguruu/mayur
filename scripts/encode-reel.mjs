// Cuts the homepage hero reel from Mayur's master videos: one shot from every video.
// Masters are never modified.
//
// Usage: node scripts/encode-reel.mjs <folder with the masters>
//   Needs ffmpeg and ffprobe on PATH.
//
// Writes to public/img/home/:
//   reel.mp4 + reel.webp              wide screens. Landscape films fill the frame; vertical
//                                     films play three side by side, arriving one after another.
//   reel-portrait.mp4 + .webp         phones. Every shot fills the screen.
//
// To swap a shot, change its `from` (seconds). It must hold one uncut shot for the whole beat.
// Put `from` just before the first frame you want; a hair after it starts one frame late.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const FPS = 24;
const TRIO = 30; // frames a trio stays up
const STAGGER = 3; // frames between one panel of a trio arriving and the next
const PORTRAIT = 22; // frames per shot in the phone cut

// wide: frames on screen, x: where the phone crop is centred (0 left, 1 right).
// trio: left, middle, right. zoom trims black bars baked into the master.
// A wide shot before a trio must run 2 x STAGGER frames longer than `wide`.
const REEL = [
  { file: "bpraak .mp4", from: 54.36, wide: 26, x: 0.6 },
  { trio: [
    { file: "x live pernod 9august 02.mp4", from: 39.54 },
    { file: "Thane 01.mp4", from: 28.25 },
    { file: "Badshah Reel 0.3.mp4", from: 45.52 },
  ] },
  { file: "Graphixer x Kidlocal 02 .mp4", from: 33.625, wide: 26 },
  { file: "KING 01.mp4", from: 21, wide: 30 },
  { trio: [
    { file: "Bestin x karan aujla V3.mp4", from: 40.58, zoom: 1.14 },
    { file: "10 April Bestin 03.mp4", from: 35.66 },
    { file: "naarma bacardi 11th - 01.mp4", from: 15.53 },
  ] },
  { file: "Badshah x jekin 0.2.mp4", from: 18.625, wide: 24 },
  { file: "rishabh sharma 02.mp4", from: 75.6, wide: 30 },
  { trio: [
    { file: "nykaa Reel v7.mp4", from: 34 },
    { file: "crocs v5.mp4", from: 18 },
    { file: "Rohit Reel 05.mp4", from: 9.25 },
  ] },
  { file: "Disha v2.mp4", from: 5.32, wide: 24 },
  { file: "issues boat party  04.mp4", from: 42.4, wide: 30 },
  { trio: [
    { file: "BMW event  v3.mp4", from: 36.75 },
    { file: "COUSINS VICE 02.mp4", from: 54.4 },
    { file: "comet v4.mp4", from: 16.66 },
  ] },
  { file: "TOV V1.mp4", from: 14.53, wide: 26 },
  { file: "anuv jain 02.mp4", from: 6.25, wide: 30, x: 0.69 },
  { trio: [
    { file: "cashmir claridges 02.mp4", from: 15.91 },
    { file: "zouk 03.mp4", from: 9.4 },
    { file: "Paul Reel 1 v2.2.mp4", from: 43.375 },
  ] },
  { file: "purva Aftermovie V3.mp4", from: 30.66, wide: 28 },
  { file: "IMRAN KHAN 02.mp4", from: 37.625, wide: 26 },
  { trio: [
    { file: "Rehearsal V4.mp4", from: 31.1 },
    { file: "HYROX 03.mp4", from: 33.75 },
    { file: "Purva Reel 1 v5.mp4", from: 26.53 },
  ] },
  { file: "Shreya Ghoshal Concert 04 4k.mp4", from: 113, wide: 30 },
  { trio: [
    { file: "Phone Reel 3 v7.mp4", from: 9.45 },
    { file: "Phone Reel 7 - Wall 0.6.MP4", from: 13.32 },
    { file: "17 July beach club 02.mp4", from: 3.53 },
  ] },
];

const source = process.argv[2];
if (!source || !existsSync(source)) {
  console.error("Usage: node scripts/encode-reel.mjs <folder with the masters>");
  process.exit(1);
}
const home = join(import.meta.dirname, "../public/img/home");
const tmp = mkdtempSync(join(tmpdir(), "reel-"));
const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] });
const open = (shot) => ["-ss", String(shot.from), "-t", "3", "-i", join(source, shot.file)];
// Fills w x h. Restamping frame by frame plays the 25 fps masters at 24 with no dropped frames.
const fill = ({ zoom = 1, x = 0.5 }, w, h) =>
  `scale=${Math.round(w * zoom)}:${Math.round(h * zoom)}:force_original_aspect_ratio=increase:flags=lanczos,` +
  `crop=${w}:${h}:(iw-ow)*${x}:(ih-oh)/2,setsar=1,format=yuv420p`;
const at = (frame) => `setpts=(N+${frame})/${FPS}/TB`;
const part = (name, frames, args, graph) => {
  const out = join(tmp, name + ".mp4");
  ffmpeg(...args, "-filter_complex", graph + "[v]", "-map", "[v]", "-an", "-r", String(FPS), "-frames:v", String(frames), "-c:v", "libx264", "-preset", "veryfast", "-crf", "10", out);
  const got = Number(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", out]));
  if (got !== frames) throw new Error(`${name}: expected ${frames} frames, got ${got}`);
  return out;
};
const assemble = (name, parts, crf, kbps, filter = "null") => {
  const list = join(tmp, name + ".txt");
  writeFileSync(list, parts.map((p) => `file '${p.replaceAll("\\", "/")}'`).join("\n"));
  const out = join(home, name + ".mp4");
  ffmpeg("-f", "concat", "-safe", "0", "-i", list, "-an", "-vf", filter, "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-maxrate", kbps + "k", "-bufsize", kbps * 2 + "k", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-map_metadata", "-1", out);
  ffmpeg("-i", out, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", join(home, name + ".webp"));
  console.log("  ✓ " + name);
};

try {
  const wide = REEL.map((beat, i) => {
    if (!beat.trio) return part("w" + i, beat.wide, open(beat), `[0:v]${fill(beat, 1920, 1080)},${at(0)}`);
    // The previous shot keeps playing underneath until the last panel has arrived.
    const before = REEL[i - 1];
    const under = `[0:v]${fill(before, 1920, 1080)},trim=start_frame=${before.wide}:end_frame=${before.wide + 2 * STAGGER},${at(0)},tpad=stop=${TRIO}:color=black[b0]`;
    const panels = beat.trio.map((shot, p) => `[${p + 1}:v]${fill(shot, 640, 1080)},${at(p * STAGGER)}[p${p}]`);
    const stack = beat.trio.map((_, p) => `[b${p}][p${p}]overlay=x=${p * 640}:eof_action=repeat` + (p < 2 ? `[b${p + 1}]` : ""));
    return part("w" + i, TRIO, [before, ...beat.trio].flatMap(open), [under, ...panels, ...stack].join(";"));
  });
  assemble("reel", wide, 26, 1900, "scale=1280:-2"); // light enough to play while it downloads

  const tall = REEL.flatMap((beat) => beat.trio ?? [beat]).map((shot, i) => part("p" + i, PORTRAIT, open(shot), `[0:v]${fill(shot, 720, 1280)},${at(0)}`));
  assemble("reel-portrait", tall, 28, 1200);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
