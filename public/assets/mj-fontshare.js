/*
 * Font trial with Fontshare fonts: one for titles, one for paragraphs, one for small text.
 * Try others from the address bar, for example  ?title=chillax&para=satoshi&small=satoshi
 * The choice is remembered. ?fonts=off leaves the set in mj-fonts-cinematic.css, ?fonts=on returns here.
 */
(function () {
  'use strict';
  const base = new URL('fonts/fontshare/', document.currentScript.src).href;
  // size: how much each face is shrunk so it takes about the room the old condensed one did.
  const FONTS = {
    panchang: { cap: 68.75, light: 500, bold: 600, title: 54, leading: .86, lead: 68, small: 88 },
    satoshi: { cap: 73.4, light: 400, bold: 500, title: 82, leading: 1.04, lead: 82, small: 100 },
    chillax: { cap: 67.2, light: 400, bold: 600, title: 76, leading: 1.04, lead: 80, small: 100 },
  };
  const choice = { fonts: 'on', title: 'panchang', para: 'satoshi', small: 'chillax' };
  try { Object.assign(choice, JSON.parse(localStorage.getItem('mj-fontshare'))); } catch (e) { /* private mode */ }
  new URLSearchParams(location.search).forEach((value, key) => {
    value = value.toLowerCase();
    if (key === 'fonts' || (key in choice && FONTS[value])) choice[key] = value;
  });
  try { localStorage.setItem('mj-fontshare', JSON.stringify(choice)); } catch (e) { /* private mode */ }
  if (choice.fonts === 'off') return;

  // One rule per weight, described exactly as the site describes its own, so the later one wins.
  // centre: the cap height, to put capitals exactly in the middle of their line.
  const face = (family, font, pick, size, centre) => [100, 200, 300, 400, 500, 600, 700, 800, 900].map((weight) =>
    '@font-face{font-family:"' + family + '";src:url("' + base + font + '-' + pick(weight) + '.woff2") format("woff2");' +
    'font-style:normal;font-weight:' + weight + ';size-adjust:' + size + '%;font-display:swap' +
    (centre ? ';ascent-override:' + (centre + 25) + '%;descent-override:25%;line-gap-override:0%' : '') + '}').join('');
  const title = FONTS[choice.title];
  const para = FONTS[choice.para];
  const small = FONTS[choice.small];
  const css = [
    // The site's own family names, pointed at the new files.
    face('SemiSqueezed', choice.title, () => title.bold, title.title, title.cap),
    // The small headings on About were nudged up for the logo lettering.
    '.about .team__founderHeader h3{top:0!important}',
    // Westgate also draws the logo, which stays, so only the headings set in it are moved over.
    '.about .team__founderHeader h3,.marqueeText__name:not(:has(svg)){font-family:SemiSqueezed,sans-serif!important}',
    '#__nuxt .benefits__title h4{line-height:' + title.leading + '}',
    // Panchang is very wide: card titles on phones stop short of the photo.
    choice.title === 'panchang' ? '@media(max-width:600px){#__nuxt .benefits__items--text p.lead{font-size:5.6vw!important}}' : '',
    ...['Mono', 'GeistMono'].map((name) => face(name, choice.small, (w) => (w < 500 ? small.light : small.bold), small.small)),
    face('Graphik', choice.para, (w) => (w < 500 ? para.light : para.bold), 100),
    face('MJ Lead', choice.para, () => para.bold, para.lead),
    // Large paragraphs share the titles' family on this site, so they are named here.
    '#__nuxt p.lead:not(.faqs__q),.mj-talk p.lead,.mj-note p.lead{font-family:"MJ Lead",sans-serif!important}',
    // Card titles stay titles.
    '#__nuxt .benefits__items--text p.lead{font-family:SemiSqueezed,sans-serif!important}',
  ].join('\n');

  const add = () => {
    const style = document.createElement('style');
    style.id = 'mj-fontshare';
    style.textContent = css;
    document.head.append(style); // after the site's own @font-face rules, so these win
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add, { once: true });
  else add();
})();
