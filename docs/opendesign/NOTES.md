# PXPush local prototype

Source: https://pxpush.com/ — accessed 14 October 2026.

The project retains PXPush's deployed HTML, original custom fonts, portfolio photography, founder photographs, video, CSS and JavaScript. No public GitHub repository was found by a repository search for `pxpush`. No reuse license was located. Credit belongs to PX PUSH / PEAK/SHIFT and the original site creators. This is a local study prototype; public redistribution requires permission and a review of font and media licenses.

## Scope and approach

- Complexity: L5, WebGL and scroll-driven brand site.
- Mode: source-based local recreation, with embedded-preview adaptations.
- Stack: Nuxt/Vue, GSAP, Lenis, Three.js, local SQLite/WASM content adapter.
- Six screens: homepage, about, journal, enquiry, terms and privacy.
- The homepage is `index.html` because the original Nuxt runtime requires an SPA entry. Other screens use semantic filenames.
- Original source baseline: `index-original.html` and `RECON/source-pages/`.
- Assets: `_nuxt/`, `img/`, `__nuxt_content/`, with inventory in `RECON/source-asset-manifest.json`.
- The original routes, FAQ interactions, video controls and original animation code are retained. Their runtime behavior remains subject to browser validation.

## Local changes

- Removed the Cloudflare analytics script and disabled the original analytics configuration.
- Decoded email obfuscation without the Cloudflare email script.
- Adapted initial paths and navigation for nested file previews.
- Replaced the remote Typeform with a local validated enquiry form. It saves only to session storage, sends nothing, and starts no subscription. Membership CTA selections prefill the form.
- Added inspectable `data-od-id` attributes and keyboard focus rings.
- Added measured dimensions to 65 distinct source images.
- Added a readability fallback for text hidden by animation initialization. If no WebGL canvas initializes, the hero shows the actual wordmark extracted from the source SVG. This is an explicit departure from the original metallic 3D treatment.

## Run locally

Run the Node-compatible runtime with `tools/serve-pxpush.mjs`, then visit http://127.0.0.1:8123/. In the OpenDesign project, select `index.html` or one of the other screen files.

## Verification and limitations

- Static review of all six screens passed: balanced script tags, local referenced assets present, no hotlinked image/video sources, no active analytics script/configuration.
- Original inline CSS is preserved exactly apart from local resource paths.
- Asset discovery saved 187 deployed assets. Five unsuccessful URLs came from speculative string extraction: `_payload.json`, an unevaluated build-ID template, a concatenated `s.jpg` suffix, and two generic SQLite paths. The corresponding real hashed SQLite assets are included.
- One rendered image is saved in `RECON/screenshots/pxpush-preview.png`. It showed images, typography, section colors and layout, but some original animation-controlled headings stayed hidden. The readability fallback was added after that render. The screenshot therefore describes the pre-fallback state, not the final state.
- Browser reconnaissance, route crawl, network capture, interaction probe and pixel comparison are blocked because no compatible Chrome/Edge/Chromium executable was found. No screenshots, console-clean results, or fidelity percentages have been invented.
- The final readability fallback, form flow, WebGL rendering, responsive transitions, journal article drawer and FAQ interactions have not been exercised in a browser.
- Payments, account management, actual subscriptions and outbound submissions are outside this local prototype.
- The original source CSS includes intentionally cropped decorative surfaces; portfolio frames preserve their intrinsic ratios through `object-fit: contain`.
- Additional assets assembled dynamically at runtime may need capture when a compatible system browser is available. The browser-based strict fidelity gate has not passed.

## Replacement map

- Source content: six HTML screens and corresponding `_nuxt/` component bundles.
- Fonts and original styles: `_nuxt/entry.CQSbLAcy.css`, original inline HTML styles, and local WOFF/WOFF2 files.
- Local interactions: `assets/pxpush-local.js`.
- Local focus/form/fallback styles: `assets/pxpush-local.css`.
- Original media: `img/`.
- Brand source documentation: `brand-spec.md`.

## Requested revision — 17 October 2026

- Replaced the central homepage PX badge with a custom MJ monogram. `assets/mj-monogram.svg` supplies actual extruded geometry with the original chrome material, bevel, depth, environment and lights unchanged.
- Added a standalone initialization of the same 3D scene when the existing Nuxt lifecycle does not mount its canvas in the embedded preview. This uses the existing local Three.js build and original SVGLoader implementation. It replaces the flat fallback after a successful render.
- Changed the homepage's next-section background token to the exact requested `#555d60`. Intro text uses the existing light foreground, with measured contrast of 4.77:1; hover states pair dark text with the light button background.
- Original homepage and modified shared dependencies are backed up under `RECON/revisions/` with `-v2` suffixes.
- Syntax and scoped source-diff checks passed. The one rendered check showed the MJ outline and correct slate field; the additional independent 3D initializer was added afterward and is statically checked.

## Connected logo refinement — supplied image references

- Used `image.png` for the continuous, sculpted letter/oval relationship and `image-1.png` for the flowing lowercase wordmark direction.
- MJ is now one continuous compound silhouette: M and J share geometry and flow into the open oval sweep. It uses the existing reflective chrome extrusion, environment reflections and motion settings.
- Drew a custom outlined `mayur joshi` wordmark with rounded connected letters. Applied it to the header and footer on all six screens, and the homepage brand marquee. Updated shared rendering components so the original wordmarks do not return during hydration.
- Updated homepage brand labels to Mayur Joshi. Original contact destinations and unrequested company/legal content remain unchanged.
- Preserved the approved homepage section background `#555d60`.
- Final rendered check: `RECON/screenshots/mayur-joshi-connected-logo.png` shows the chrome MJ scene, custom header/marquee/footer lettering and slate background. Modified component JavaScript passed syntax checks; all six screens have balanced script tags and no original header/footer SVG geometry.
- Editable logo assets: `assets/mj-monogram.svg` and `assets/mayur-joshi-wordmark.svg`. The standalone wordmark file declares its light foreground for visibility when loaded as an image.

## Open J and uppercase wordmark refinement

- Followed the circled detail in `image-2.png`: removed the lower connection between M and J and opened a six-unit gap beside the J hook. The shared upper shoulder, oval, chrome material and animation remain intact.
- Replaced the lowercase lettering shown in `image-3.png` with custom geometric `MAYUR JOSHI` capitals in all six screens and shared header, marquee and footer components.
- Kept the wordmark's `410 × 60` intrinsic dimensions, every desktop/mobile CSS size, and the existing chrome scene unchanged; verified against the revision copies.
- Modified JavaScript passed syntax checks. The rendered check in `RECON/screenshots/mayur-uppercase-open-j.png` confirms the open J and uppercase wordmark. `mayur-uppercase-hero-detail.png` is a crop of that same render for closer inspection.

## Video editor copy and motion revision

Rewrote all six screens for Mayur Joshi as a video editor, including the opening copy, service descriptions, benefits, packages, about page, all 40 FAQs, enquiry form, footer, service information and privacy information. Six original edit notes now replace the journal titles, excerpts and opened article bodies. Source imagery stays unchanged, including the retained reference portraits and their source QR links. No editing credits, awards, team size or business address have been invented.

The existing dollar figures remain as guide prices. Scope, turnaround, revision rounds and final terms are described as matters to agree with the project quote. Former company contact links now lead to the local brief where appropriate. The brief still saves only to session storage and sends nothing.

New motion is in assets/video-editor-motion.js and assets/video-editor-motion.css. Existing intro letter reveals, the randomized Benefits heading and the soft Packages line edge stay in place. Other text uses masked headings, soft focus paragraphs, word cascades, lateral journal title reveals and staggered lists. Prices use individual rolling digit reels and settle on the original amounts. Reveals replay after leaving and reentering the viewport. Reduced motion shows the final text immediately, and focused controls finish their reveal.

Verification: original image, video and source element markup and original inline CSS match the revision backups on all six screens. Modified JavaScript passes syntax checks. The local article adapter returns all six authored articles. RECON/video-editor-verification.json records the checks. The single homepage render is RECON/screenshots/video-editor-home.png and catches some scroll reveals and number reels mid animation. Animation playback, the complete enquiry flow and all responsive screens have not been exercised in a live browser. Revision originals are in RECON/revisions/video-editor/.

## Hero text taper revision — 17 October 2026

Replaced the hero headline's rotated arc with a smooth height taper: letters remain upright, at 78% height at the viewport edges and 106% at the center. Original letter advances, typeface, headline copy and marquee travel remain in place. Separator dots follow the same taper.

Both framing lines now use the same symmetric size envelope as the text. Their positions use the loaded font's measured ink bounds with equal upper and lower clearance. The previous splitting-wrapper offset and padding are removed only within this hero so they cannot push the text into the upper line. The lines preserve the existing reveal progress and inherit the existing foreground color. Reduced motion retains a static tapered composition.

Verification: embedded JavaScript syntax, script-tag balance, removal of the prior arc and symmetric geometry at widths 390, 768, 1440 and 1920 passed; results are in `RECON/hero-taper-verification.json`. Rendered playback and spacing remain unverified. The previous homepage is preserved at `RECON/revisions/hero-taper-v2.html`. Independently updated intro animation blocks were preserved.

## Smooth full-width frame and stationary scroll fade

Both hero rules now span x=0 through the full viewport width. Two cubic Bezier segments replace the sampled parabola; their tangents are horizontal at both outer edges and the center. The text taper uses the identical cubic envelope, preserving the approved 78% edge height and 106% center height and measured, equal vertical clearance.

The hero marquee uses fixed positioning in both the regular page and embedded readability mode. Scrolling pauses its current horizontal animation frame, then fades the complete text-and-line group using a smooth opacity curve over the first 55% of viewport-height scroll. Returning to the top restores opacity and resumes the marquee unless reduced motion is preferred. The old blur and vertical movement are overridden only on this hero. Other sections and the stationary intro paragraph reveals are unchanged.

Scoped source comparison, JavaScript syntax, script-tag balance, full-width path endpoints and smooth symmetric edge slopes passed at 390, 768, 1440 and 1920 widths. Executed callback checks confirmed marquee pause, midpoint opacity, complete fade and restoration at the top. These are isolated logic checks; live scroll playback has not been exercised. Evidence: `RECON/hero-smooth-fixed-verification.json`. Previous homepage: `RECON/revisions/hero-smooth-fixed-v2.html`.

## Shared circular text band refinement

Replaced the size taper with an actual curved baseline. Each letter retains its natural proportions, follows the shared circle's vertical position and rotates to its tangent as the marquee moves. Separator dots follow the same geometry. The upper and lower rules are concentric circular arcs offset by the measured text half-height plus an equal clearance. Both rules extend one pixel beyond each viewport edge to prevent visible end gaps.

The arc rise adapts to viewport width and available vertical space, capped at 48px. The fixed hero placement, horizontal pause during scrolling, opacity-only scroll fade and return-to-top behavior remain unchanged. All other homepage content, typography, colors, and intro animation blocks are preserved. Previous homepage: `RECON/revisions/hero-shared-curve-v2.html`.

Verification: JavaScript syntax, scoped source comparison, script-tag balance, natural letter proportions, circular text positions, constant radial line offsets, full-width endpoints and unchanged fade logic passed. Geometry was sampled at 101 positions for widths 390, 768, 1440 and 1920. `RECON/hero-shared-curve-verification.json` contains the results. These are source and geometry checks; live playback remains unverified.

Rendered check: `RECON/screenshots/hero-shared-curve.png` shows the hero text following the same arc as both full-width rules, with clear upper and lower separation. The original page typography, foreground, chrome logo and surrounding sections remain present. This single rendered frame confirms the composition, not continuous playback or live scrolling.

## Straight headline restoration

Restored a horizontal baseline and two straight full-width framing lines at the user's request. Letter rotation and all circular geometry are removed; natural letter proportions, measured equal line clearance, fixed placement and the scroll pause/fade remain. The previous curved version is saved as `RECON/revisions/hero-straight-v2.html`.

Verification: JavaScript syntax, script-tag balance, scoped source comparison, removal of curved transforms, horizontal line endpoints at four viewport widths, and exact preservation of the scroll-fade logic passed. This local revision was verified statically.

## Marked G baseline correction

Adjusted one control point in the homepage GX SVG's lower G-to-X curve, from y=43.75 to y=43. The curve now reaches the existing y=43 straight baseline with a horizontal tangent and cannot protrude below it. The connected outline, oval, dimensions, extrusion, bevel, chrome material and motion are unchanged. The homepage logo element carries a revision marker; no sibling screens or shared style rules changed. Source backups: `RECON/revisions/gx-smooth-baseline-v2.svg` and `RECON/revisions/gx-smooth-baseline-v2.html`.

Verification: exact scoped source comparisons passed; 1,001 curve samples confirm no baseline overshoot. The SVG retains its original 107 × 56 dimensions.


## Marked brand showcase revision

Replaced the visible homepage photo strip with eight monochrome brand panels: Apple, Spotify, Netflix, Meta, H&M, Nike, Adidas and Dior. The new surface uses the existing foreground/background variables, the existing Mono font, fine horizontal scanline texture, thin dividers, and restrained hover movement. Four desktop columns become two columns below 700px. The surface is explicitly labeled as a mock brand selection; it does not claim these brands as clients.

Scope: index.html only, within the marked showcase viewport. Namespaced style and guard blocks are local to this region. Existing carousel backing DOM is retained but hidden and inert so the compiled component keeps valid runtime references; the new gallery has no dependence on its photos. Pointer handling is intercepted within the replacement to prevent the former carousel cursor and drag behavior. The original surrounding source is byte equivalent after removing the added region and namespaced blocks. No sibling pages, shared stylesheets, global tokens, section copy, header or hero were changed.

Brand silhouettes are inline SVG with inherited foreground color. The source SVGs are saved under assets/brand-showcase/; sources.json records each upstream Simple Icons 13.21.0 URL and the collection CC0 license. Trademark rights remain with their respective owners. Before publication, replace the mock selection with the intended authorized content.

Previous homepage: RECON/revisions/brand-showcase-v2.html. Static verification: RECON/brand-showcase-verification.json. Script syntax, tag balance, eight valid local SVGs, scoped selectors, palette reuse, no remote gallery resources, reduced motion styles and exact preservation of surrounding source passed.

Rendered verification: the full homepage export shows the eight-brand grid with monochrome marks, panel labels and scanlines. Evidence: RECON/screenshots/brand-showcase.png and its cropped detail. Mobile layout and hover behavior were checked in source; continuous interaction playback was not exercised.


## Logo showcase live-component correction

The previous HTML-only insertion could be replaced by the original HomeWorks client render, which still generated the photo carousel. The old mutation guard watched a particular DOM subtree and did not make the component itself agree with the page.

The marked showcase now renders identical logo markup in the server HTML and homepage component. The photo track was removed from the server region; the live component no longer renders its photo track or pointer handlers. Its original guarded carousel initialization exits because the unused track refs remain unset. The former mutation guard was removed. A page-local import map selects _nuxt/D51e8WyG-brands.js, giving the updated homepage module a fresh URL without editing the shared application entry or other pages. The original _nuxt/D51e8WyG.js is unchanged.

Verification: tools/verify-brand-showcase-runtime.mjs executed the actual patched component with render and lifecycle adapters. It produced eight inline logo cards and zero photo nodes, skipped the legacy carousel initialization, completed cleanup, and verified exact correspondence between runtime and server gallery markup. Module mapping was checked for root and nested preview base URLs. JavaScript syntax, balanced page tags and an exact comparison of all surrounding HTML and runtime source passed. The verification adapts Vue element creation; it does not claim to exercise a live browser. Evidence: RECON/brand-showcase-runtime-verification.json. Previous page: RECON/revisions/brand-showcase-runtime-v2.html.

Pricing, portfolio planning, hero, copy, shared styles, tokens and sibling pages were not changed.


## Unboxed horizontal brand list

Changed the marked logo region from eight boxed grid cells to one horizontal logo list. All eight original brand paths and the existing monochrome palette are preserved. Borders, card backgrounds, individual captions and index numbers were removed. A continuous two-sequence CSS loop moves left over 44 seconds; the second sequence is hidden from assistive technology. Horizontal scanlines now span the strip instead of individual panels. Logos retain their square source viewBox and natural proportions, with optical sizing per brand.

Hover pauses the strip on pointer devices. A small keyboard-accessible Pause/Play control supports explicit pause and resume. Reduced-motion preference disables the animation and repeat sequence, allowing the original list to scroll horizontally within its own region. The page itself remains constrained horizontally. The server HTML and fresh homepage component _nuxt/D51e8WyG-brands-marquee.js contain the identical list; the page-local import map selects the new module.

Verification: the actual component-render check confirms eight accessible brand entries plus eight decorative repeats, no photo elements, matching HTML/runtime markup, and correct module resolution. The actual pause/resume handler was exercised in both directions. Seamless-loop offsets were calculated at 390, 768, 1440 and 1920 widths. Syntax, tag balance and exact preservation of surrounding HTML/runtime source passed. These are source, component and geometry checks, not continuous browser-playback evidence. Evidence: RECON/brand-marquee-verification.json. Previous page: RECON/revisions/brand-marquee-v2.html.


## Texture confined to logo silhouettes

Removed the full-band scanline overlay from the marked horizontal logo viewport. Each of the sixteen SVG instances (eight logos plus their decorative repeat) now uses a unique SVG pattern as the original path fill. Horizontal dark lines therefore appear only within the filled silhouette; the paths and their cutouts are unchanged. No texture rectangle is painted behind a logo.

The marked viewport has an opaque background using the existing section/background tokens and a local stacking level above the global scanline/noise layers. The viewport is clipped only where it passes beneath the fixed header, and is hidden beneath the open mobile menu, to preserve navigation. These adjustments affect the marked viewport only. Global effects, parent styles, theme tokens, caption area, other sections and sub-pages are unchanged.

The page and newly mapped homepage module _nuxt/D51e8WyG-brands-ink.js contain identical textured logo markup. Horizontal movement, optical sizes, spacing, pause/resume behavior and reduced-motion handling remain unchanged. Source comparison, sixteen unique pattern references, exact path preservation, script syntax, tag balance, component-render checks and navigation-clip boundary calculations passed. A rendered homepage inspection confirms the flat logo-band background and silhouette-only texture. Evidence: RECON/brand-ink-verification.json and RECON/screenshots/brand-silhouette-texture.png. Previous page: RECON/revisions/brand-silhouette-texture-v2.html.


## Continuous hover motion and hold-to-skim

Removed hover-to-pause from the brand logo strip. The base loop now completes in 36 seconds instead of 44 (approximately 22% faster). Pressing and holding the strip smoothly raises the existing CSS animation playback rate to 4x; release eases the rate back to 1x without resetting the animation position. A small Hold to skim hint becomes Skimming during the hold. Pointer capture supports release outside the strip. Touch pointer cancellation preserves vertical page scrolling. Space and Enter provide the same hold behavior when the strip has keyboard focus.

Window blur, hidden tabs, lost pointer capture, keyboard focus loss and reduced-motion preference changes all release the boost. The explicit Pause/Play button remains; holding temporarily skims even when manually paused, and releasing restores that paused state. Reduced motion continues to disable automatic movement and holding. All listeners and animation frames are cleaned up on page exit.

The plain logo background, silhouette-only line patterns, logo paths, sizes, spacing, palette, navigation clipping and surrounding sections are preserved. The page-local import map selects the fresh homepage module _nuxt/D51e8WyG-brands-skim.js, which matches the server markup. Prior page: RECON/revisions/brand-hold-skim-v2.html.

Verification: actual motion-control code was exercised with event, frame and CSS-animation adapters for mouse/touch/keyboard holds, unrelated pointers, cancellation, release, blur, visibility, pause/resume, reduced motion and cleanup. Script syntax, tag balance, exact surrounding-source comparison, unchanged glyph paths and preserved plain-background script passed. Evidence: RECON/brand-skim-verification.json. These are source and executed interaction-logic checks; live browser playback was not exercised.


## Equal-count upward logo line stream

Normalized all eight brand textures to 40 bands across each original path's visible vertical bounds, instead of using one fixed pitch across the full 24-unit SVG canvas. Bounds were measured with fontTools BoundsPen from the original path geometry and clamped to the existing viewBox. This gives short marks such as Dior and Nike the same nominal line count as tall marks such as Apple and Netflix. Measurements for all sixteen SVG instances, including decorative repeats, are saved in RECON/brand-line-measurements.json.

Each pattern translates upward by exactly one tile pitch every half second using a native SVG animateTransform. The repeated pattern therefore loops without a visual reset, with the same two-bands-per-second rhythm for every logo. Texture remains a path fill, preserving the original silhouette and clear holes. The existing monochrome colors and 45% line shade remain.

The motion controller starts each SVG animation once and synchronizes its pause state with the existing Pause/Play button and reduced-motion preference. Hold-to-skim still speeds horizontal movement by 4x and temporarily resumes a manually paused gallery. Horizontal base speed, spacing, sizes, plain-background viewport, header clipping, other sections and sibling pages remain unchanged. The page-local import map selects _nuxt/D51e8WyG-brands-lines.js, which has the same logo markup as index.html. Previous page: RECON/revisions/brand-upward-lines-v2.html.

Verification: all sixteen pattern pitches equal one fortieth of the measured ink height; all animateTransform endpoints equal one negative pitch and use the same duration. Glyph paths, surrounding page/runtime source, CSS, syntax and tag balance were checked. Executed control checks confirm single initialization, pause/resume, reduced motion and preserved hold-to-skim behavior. A still homepage render confirms pattern fill and background separation; it does not establish continuous live playback. Evidence: RECON/brand-upward-lines-verification.json and RECON/screenshots/brand-upward-lines.png.


## Visible upward line motion correction

The user reported that only H&M appeared to move. The 40-band setup made the short Dior mark's mobile pitch roughly 0.84 CSS pixels, with an even thinner dark stripe; this can obscure visible movement. The previous animated-pattern approach was replaced rather than assuming a single browser painting cause had been established.

All logos now have 24 nominal line bands over their measured ink height. The darker stripe width is 30% of the pitch with 55% opacity, improving definition at small sizes. Each original brand path remains filled normally. A separate group of horizontal strokes is clipped to a copy of that exact path and translated upward by one pitch every 0.8 seconds using CSS. Two additional off-edge strokes keep the transition seamless. Pattern elements, SMIL animateTransform nodes and their manual start/pause code were removed.

Vertical stripes now use the same CSS paused/skimming gallery classes as the horizontal loop. Reduced-motion media rules disable the stripe animation. The 36-second horizontal loop, continuous hover motion, 4x hold-to-skim, clear background, transparent logo cutouts, sizes, spacing and surrounding content are unchanged. Both server HTML and the fresh _nuxt/D51e8WyG-brands-stream.js homepage module contain the same markup. Prior page: RECON/revisions/brand-visible-stream-v2.html.

Verification checks all sixteen SVG instances independently: the original glyph and clip paths match; 24 bands span the visible height; negative half-cycle offsets move upward; and the visible line coordinates at the loop endpoints match exactly. Existing hold/release, touch, keyboard, cancellation, pause, reduced-motion and cleanup logic checks passed. Script syntax, tag balance and exact preservation of unrelated page/runtime source passed. A still homepage render confirms stronger line definition on the displayed logos and clear surrounding space; continuous live playback was not recorded. Evidence: RECON/brand-visible-stream-verification.json, RECON/brand-visible-stream-measurements.json and RECON/screenshots/brand-visible-stream.png.
