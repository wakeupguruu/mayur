(function () {
  'use strict';
  const script = document.currentScript;
  const runtimeURL = new URL('../_nuxt/OS4hgONa.js', script.src).href;
  let runtime = null, dispose = null, frame = 0, closed = false;

  function install() {
    frame = 0;
    const footer = document.querySelector('.footer');
    const panel = footer?.querySelector('.layout__second > .buttons, .layout__second > .ft-panel');
    if (!panel) return;
    const links = Array.from(panel.children).filter(node => node.tagName === 'A');
    if (!links.length) return;
    dispose?.();
    // Hydration can restore plain links while leaving our panel class in place.
    panel.replaceChildren(...links);
    footer.setAttribute('data-mj-timeline', '');
    panel.className = 'ft-panel';
    const heading = document.createElement('div');
    heading.className = 'ft-heading';
    heading.innerHTML = '<strong>Next chapter</strong><span class="ft-count"></span>';
    heading.querySelector('.ft-count').textContent = String(links.length).padStart(2, '0') + ' layers';
    const ruler = document.createElement('div');
    ruler.className = 'ft-ruler';
    ruler.setAttribute('aria-hidden', 'true');
    ruler.innerHTML = '<span class="ft-ruler-label">Layer name</span><div class="ft-ticks"><span>00s</span><span>02s</span><span>04s</span><span>06s</span><span>08s</span><span>10s</span></div>';
    const list = document.createElement('nav');
    list.className = 'ft-layers';
    list.id = 'mj-footer-layers';
    list.setAttribute('aria-label', 'Footer links');
    links.forEach((link, index) => {
      // Move the original nodes to retain destinations and comment identities.
      link.classList.remove('button', 'button__half', 'hover_effect');
      link.classList.add('ft-link');
      link.dataset.layer = String(index + 1).padStart(2, '0');
      const row = document.createElement('div');
      row.className = 'ft-layer';
      const lane = document.createElement('span');
      lane.className = 'ft-lane';
      lane.setAttribute('aria-hidden', 'true');
      lane.innerHTML = '<span class="ft-clip"></span>';
      const body = document.createElement('div');
      body.className = 'ft-layer-body';
      body.append(link, lane);
      row.appendChild(body);
      list.appendChild(row);
    });
    const controls = document.createElement('div');
    controls.className = 'ft-controls';
    controls.innerHTML = '<span class="ft-hint">Scroll to unfold</span><button class="ft-toggle" type="button" aria-controls="mj-footer-layers" aria-expanded="true">Collapse layers</button>';
    panel.append(heading, ruler, list, controls);
    const toggle = controls.querySelector('button');
    const hint = controls.querySelector('.ft-hint');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const state = { progress: 1 };
    let manual = null, tween = null;

    function paint(progress) {
      const value = reduced.matches ? 1 : manual ?? Math.max(0, Math.min(1, progress));
      const focused = list.contains(document.activeElement);
      const spread = focused ? 1 : value;
      const expanded = spread > .55;
      panel.style.setProperty('--ft-spread', String(spread));
      panel.style.setProperty('--ft-rows', spread + 'fr');
      panel.style.setProperty('--ft-detail', String(Math.max(0, (spread - .4) / .6)));
      panel.toggleAttribute('data-expanded', expanded);
      list.inert = !expanded;
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? 'Collapse layers' : 'Expand layers';
      toggle.hidden = reduced.matches;
      hint.textContent = reduced.matches ? 'All layers / Reduced motion' : expanded ? 'Choose your next chapter' : 'Scroll to unfold';
    }
    function animate() {
      tween?.scrollTrigger?.kill();
      tween?.kill();
      manual = null;
      state.progress = 1;
      if (runtime && !reduced.matches) {
        const { g: gsap, S: ScrollTrigger } = runtime;
        gsap.registerPlugin(ScrollTrigger);
        tween = gsap.fromTo(state, { progress: 0 }, {
          progress: 1, ease: 'none', onUpdate: () => paint(state.progress),
          scrollTrigger: {
            id: 'mj-footer-timeline', trigger: footer,
            start: 'top 65%', end: 'clamp(bottom bottom)',
            scrub: true, invalidateOnRefresh: true
          }
        });
        tween.scrollTrigger.refresh();
      }
      paint(state.progress);
    }
    function toggleLayers() {
      manual = toggle.getAttribute('aria-expanded') === 'true' ? 0 : 1;
      paint(state.progress);
    }
    function releaseManual() {
      if (manual === null) return;
      manual = null;
      paint(state.progress);
    }
    toggle.addEventListener('click', toggleLayers);
    window.addEventListener('scroll', releaseManual, { passive: true });
    reduced.addEventListener('change', animate);
    list.addEventListener('focusout', () => requestAnimationFrame(() => paint(state.progress)));
    animate();
    dispose = () => {
      tween?.scrollTrigger?.kill();
      tween?.kill();
      reduced.removeEventListener('change', animate);
      window.removeEventListener('scroll', releaseManual);
      toggle.removeEventListener('click', toggleLayers);
    };
  }
  async function initialize() {
    try {
      const module = await import(runtimeURL);
      if (module.g?.fromTo && module.S?.create) runtime = module;
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    } catch (error) {
      // A readable expanded footer remains available if the animation runtime fails.
      console.warn('Footer timeline uses its expanded layout:', error);
    }
    if (closed) return;
    install();
    observer.observe(document.body, { childList: true, subtree: true });
  }
  const observer = new MutationObserver(() => {
    if (!frame) frame = requestAnimationFrame(install);
  });
  addEventListener('pagehide', () => {
    closed = true;
    dispose?.();
    observer.disconnect();
    cancelAnimationFrame(frame);
  }, { once: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
