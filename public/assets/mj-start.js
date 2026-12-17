/*
 * Let's talk page: the moving title, the form and the footer.
 *
 * Fill in where messages go. WhatsApp: the number with country code, digits only
 * (like 919800000000). While both are empty the form says that it is not connected.
 */
(function () {
  'use strict';
  const WHATSAPP = '919978580156';
  const EMAIL = '';

  const KINDS = ['Concert', 'Event', 'Brand reel', 'Something else'];
  const FOOTER = [
    ['Home', '/'], ['About', '/about'], ['Journal', '/journal'],
    ['Back to top', '#top'], ['Service details', '/terms'], ['Privacy', '/privacy'],
  ];

  const title = (i) => `<h1 class="marqueeText__title lead"${i ? ' aria-hidden="true"' : ''}><span class="marqueeText__symbol" aria-hidden="true">●</span><span class="marqueeText__name">Let’s talk</span></h1>`;
  const field = (n, name, label, input) => `<div class="mj-talk__field"><label class="monospace" for="talk-${name}"><span>Nº00${n}</span>${label}</label>${input}</div>`;

  const page = () => `
    <div class="mj-talk">
      <div class="marqueeText"><div class="marqueeText__track">${Array.from({ length: 8 }, (_, i) => title(i)).join('')}</div></div>
      <div class="layout mj-talk__body">
        <div class="layout__third monospace"><span>Your next video</span></div>
        <div class="layout__second">
          <p class="lead lead__indent">Tell me about the video you need.<br>I will come back with questions, a plan and a quote.</p>
          <form>
            <fieldset class="mj-talk__field">
              <legend class="monospace"><span>Nº001</span>What is it?</legend>
              <div class="mj-talk__kinds">${KINDS.map((kind) => `<label><input type="radio" name="kind" value="${kind}" required><span>${kind}</span></label>`).join('')}</div>
            </fieldset>
            ${field(2, 'name', 'Your name', '<input id="talk-name" name="name" autocomplete="name" required>')}
            ${field(3, 'reach', 'Email or phone number', '<input id="talk-reach" name="reach" autocomplete="email" required>')}
            ${field(4, 'when', 'When do you need it? (optional)', '<input id="talk-when" name="when" autocomplete="off">')}
            ${field(5, 'about', 'About the video', '<textarea id="talk-about" name="about" rows="3" placeholder="What you shot, where it will be posted, a reel you like" required></textarea>')}
            <div class="mj-talk__send">
              ${EMAIL && !WHATSAPP ? '' : '<button type="submit" value="whatsapp"><span>Send on WhatsApp</span><span aria-hidden="true">↗</span></button>'}
              ${WHATSAPP && !EMAIL ? '' : '<button type="submit" value="email"><span>Send by email</span><span aria-hidden="true">↗</span></button>'}
            </div>
            <p class="mj-talk__status monospace" role="status" aria-live="polite">${WHATSAPP || EMAIL ? '' : 'Preview: this form is not connected yet.'}</p>
          </form>
        </div>
      </div>
    </div>`;

  const footer = () => `
    <div class="footer__wrapper"><div class="footer__logoStack"></div>
      <div class="layout no__pt">
        <div class="layout__third monospace"><div class="address">MAYUR JOSHI<br>VIDEO EDITOR<br>Story. Rhythm. Detail.</div></div>
        <div class="layout__second"><div class="buttons">${FOOTER.map(([label, href]) => `<a href="${href}" class="button button__half"><span>${label}</span><span class="arrow">${href[0] === '#' ? '↑' : '↗'}</span></a>`).join('')}</div></div>
      </div>
    </div>`;

  function send(event) {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form));
    const status = form.querySelector('.mj-talk__status');
    const text = [
      `Hi Mayur, I am ${data.name}.`,
      `What: ${data.kind}`,
      data.when && `When: ${data.when}`,
      `About: ${data.about}`,
      `Reach me: ${data.reach}`,
    ].filter(Boolean).join('\n');
    const way = event.submitter ? event.submitter.value : WHATSAPP ? 'whatsapp' : 'email';
    if (way === 'whatsapp' && WHATSAPP) {
      open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      status.textContent = 'WhatsApp should now be open with your message. Press send there to finish.';
    } else if (way === 'email' && EMAIL) {
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${data.kind}: ${data.name}`)}&body=${encodeURIComponent(text)}`;
      status.textContent = 'Your email app should now be open with your message. Press send there to finish.';
    } else {
      status.textContent = 'Nothing was sent. This form is not connected yet.';
    }
  }

  function fit(slot) {
    // Same speed as the site's other moving titles.
    const track = slot.querySelector('.marqueeText__track');
    const set = () => track.style.setProperty('--time', `${(track.scrollWidth / 8 / (innerWidth <= 600 ? 80 : 150)).toFixed(2)}s`);
    set();
    document.fonts.ready.then(set);
    addEventListener('resize', set);
    // The message box grows with the text.
    const box = slot.querySelector('textarea');
    box.addEventListener('input', () => {
      box.style.height = 'auto';
      box.style.height = `${box.scrollHeight}px`;
    });
  }

  let finished = false;
  window.MJStart = function (slot, hydrated) {
    if (!slot.querySelector('form')) {
      slot.innerHTML = page();
      slot.querySelector('form').addEventListener('submit', send);
      fit(slot);
    }
    // The footer waits for Nuxt, which would throw out anything added before.
    if (!hydrated || finished) return;
    finished = true;
    const talk = slot.querySelector('.mj-talk');
    const strips = MJStrips.make();
    talk.append(strips);
    const end = document.createElement('section');
    end.className = 'section no__p footer mj-footer';
    end.innerHTML = footer();
    slot.append(end);
    end.querySelector('[href="#top"]').addEventListener('click', (event) => {
      event.preventDefault();
      scrollTo({ top: 0, behavior: 'smooth' });
    });
    const close = MJStrips([strips], strips);
    addEventListener('scroll', close, { passive: true });
    addEventListener('resize', close);
    new ResizeObserver(close).observe(talk);
    close();
  };

  // Nuxt was ready before this file had loaded: build the page now.
  if (window.PXLocal && window.PXLocal.hydrated) window.PXLocal.mountForm();
})();
