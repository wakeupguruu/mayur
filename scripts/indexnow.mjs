// Tells Bing, Yandex and the other IndexNow search engines that the pages changed.
// Run after a deploy:  node scripts/indexnow.mjs
// The key file is public/<key>.txt, which has to be live first.
import { readFileSync, readdirSync } from "node:fs";

const SITE = "https://mayurgraphixer.com";
const keyFile = readdirSync("public").find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
const key = keyFile.replace(".txt", "");
const sitemap = await (await fetch(SITE + "/sitemap.xml")).text();
const urlList = [...sitemap.matchAll(/<loc>(https:\/\/mayurgraphixer\.com[^<]*)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\.(webp|mp4|jpg)/.test(u));
const live = await fetch(`${SITE}/${keyFile}`);
if (!live.ok || (await live.text()).trim() !== key) throw new Error("The key file is not live yet: deploy first.");
const answer = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: "mayurgraphixer.com", key, keyLocation: `${SITE}/${keyFile}`, urlList }),
});
console.log(answer.status, answer.statusText, urlList.length + " addresses sent");
