# PXPush source teardown

Evidence level: SOURCE means the deployed files directly contain the implementation. None of these conclusions rely on a generated shader reconstruction. Bundles are minified; references point to their containing line rather than fabricated original authoring locations.

| Pillar | Observed implementation | Source |
|---|---|---|
| Application routing | Nuxt routes for index, about, journal, start, terms, privacy and industry pages | SOURCE: `_nuxt/OS4hgONa.js`, route table `vc` |
| Layout and fonts | SemiSqueezed headings, Graphik body, original CSS custom properties | SOURCE: `RECON/source-pages/home.html`, initial inline style |
| Package illustration | Three.js SVG loading and extruded metallic material; lights and WebGL renderer | SOURCE: `_nuxt/CC69miPM.js`, `.load("img/pxpush.svg")` |
| Scroll lifecycle | Original smooth scrolling and scroll-trigger lifecycle retained | SOURCE: `_nuxt/default.Z9wDiTTt.css` and `_nuxt/` bundles; browser behavior unverified |
| Portfolio | Original horizontal showcase images using full height and `object-fit: contain` | SOURCE: `_nuxt/index.CEnG83Iu.css`, `.homeworks__showcaseItem img` |
| Founders | Arrays of 15 photographs per founder | SOURCE: `_nuxt/BqHRUe3X.js`, `images` arrays |
| Journal content | Local SQLite WASM adapter loading compressed SQL dump | SOURCE: `_nuxt/BV3Vv5Fh.js` and `_nuxt/akxrpVnn.js`, `sql_dump.txt` fetch |
| Original onboarding | Remote Typeform embed | SOURCE: `RECON/source-pages/start.html` and original `_nuxt/CVM-txFP.js` |

The local adaptations preserve the deployed code instead of guessing its shader algorithm. Browser-based baseline capture was blocked, so no claim of equivalent WebGL frames, pointer behavior, or timing is made.
