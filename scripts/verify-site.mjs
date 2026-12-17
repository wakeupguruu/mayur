// Smoke-checks a running server (npm run dev / npm start):
//   - every site route returns the right HTML document
//   - every local asset referenced by those documents resolves
//   - unknown routes get the 404 page
// Usage: node scripts/verify-site.mjs [baseUrl]   (default http://localhost:3000)
import { SITE_PAGES } from "../next.config.mjs";

const base = process.argv[2] ?? process.env.BASE_URL ?? "http://localhost:3000";
const failures = [];
const fail = (msg) => {
  failures.push(msg);
  console.error("  ✗ " + msg);
};

// null: a React page under app/, not a file in public/
const routes = { ...SITE_PAGES, "/journal/example-article": "/journal.html", "/lets-talk": null, "/terms": null, "/privacy": null, "/about": null };
const assets = new Set();

for (const [route, file] of Object.entries(routes)) {
  const res = await fetch(new URL(route, base));
  const html = await res.text();
  const type = res.headers.get("content-type") ?? "";
  if (res.status !== 200) fail(`${route} → HTTP ${res.status}`);
  else if (!type.includes("text/html")) fail(`${route} → content-type ${type}`);
  else if (!file) console.log(`  ✓ ${route} → app${route}/page.tsx`);
  else if (!(file === "/work.html" ? html.includes("data-all-reels") : html.includes('id="__nuxt"') && html.includes("assets/site-local.js"))) fail(`${route} did not serve ${file}`);
  else console.log(`  ✓ ${route} → ${file}`);
  if (!file) for (const [, ref] of html.matchAll(/(?:src|href)="(\/(?:assets|_nuxt|img)\/[^"#?]+)/g)) assets.add(ref);
  for (const [, ref] of html.matchAll(/(?:src|href|poster)="\.\/([^"#?]+)/g)) assets.add("/" + ref);
}

let ok = 0;
await Promise.all(
  [...assets].map(async (path) => {
    const res = await fetch(new URL(path, base), { method: "HEAD" });
    if (res.status !== 200) fail(`asset ${path} → HTTP ${res.status}`);
    else ok++;
  }),
);
console.log(`  ✓ ${ok}/${assets.size} referenced local assets resolve`);

const missing = await fetch(new URL("/definitely-not-a-page", base));
const body = await missing.text();
if (missing.status !== 404 || !body.includes("make the cut.")) fail(`404 page → HTTP ${missing.status}`);
else console.log("  ✓ unknown addresses show the 404 page");

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed against ${base}`);
  process.exit(1);
}
console.log(`\nAll checks passed against ${base}`);
