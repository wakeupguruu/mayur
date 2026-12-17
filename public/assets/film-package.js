/*
 * Film package section: plays one of Mayur's brand films in the pinned frame, in
 * place of the template's still images (hidden in mj-design.css). The video sits
 * inside .branding__imageStack, so the site's own reveal and zoom apply to it.
 * It loads when the section is near and only plays while the section is on screen.
 */
(function () {
  'use strict';
  const VIDEO = './img/home/film-package.mp4';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let near = false;

  const video = document.createElement('video');
  video.className = 'mj-film-video';
  video.muted = video.loop = video.playsInline = true;
  video.preload = 'none';
  video.src = VIDEO;
  video.tabIndex = -1;
  video.setAttribute('aria-hidden', 'true');

  function sync() {
    if (near && reduced.matches) { video.preload = 'auto'; video.pause(); }
    else if (near) video.play().catch(() => {});
    else video.pause();
  }

  const observer = new IntersectionObserver((entries) => {
    near = entries[entries.length - 1].isIntersecting;
    sync();
  }, { rootMargin: '50% 0px' });

  // Nuxt may re-render the section on load, so add the video again if it goes missing.
  function mount() {
    const stack = document.querySelector('.branding__imageStack');
    if (!stack || video.parentNode === stack) return;
    stack.appendChild(video);
    observer.disconnect();
    observer.observe(stack.closest('section'));
  }

  reduced.addEventListener('change', sync);
  mount();
  new MutationObserver(mount).observe(document.body, { childList: true, subtree: true });
})();
