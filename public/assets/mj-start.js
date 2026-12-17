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
  // What each button that leads here puts in the form. Keys are the words on the button;
  // buttons not listed (the plain "Let's talk" ones) leave the form empty.
  const TOPICS = {
    'Talk about your show': ['I have footage from a show and want it edited.', 'Concert'],
    'Plan your next reel': ['I want to plan my next reel.', 'Brand reel'],
    'Share a reference': ['I have a reference I like and want something in that style. Link: '],
    'Talk through the cut': ['I have a cut I would like to talk through.'],
    'Ask for a showreel': ['Could you send me your showreel?', 'Something else'],
    'Discuss a project': ['I have a project I would like to discuss.'],
    'Share your brief': ['Here is my brief: '],
    'Discuss your film': ['I want to discuss a film.'],
    'Choose Regular edits': ['I am interested in regular edits.'],
    'Choose More to make': ['I am interested in the "More to make" plan.'],
  };
  const EXAMPLE = 'For example: I shot a concert and need a 60-second reel for Instagram by Friday.';

  // mj-curtain.js notes the button that was pressed. Read once, and only if it was just now.
  let topic = null;
  try {
    const note = JSON.parse(localStorage.getItem('mj-topic'));
    localStorage.removeItem('mj-topic');
    if (note && Date.now() - note.at < 60000) topic = TOPICS[note.from] || null;
  } catch (e) { /* storage not available: an empty form */ }

  function prefill(form) {
    if (!topic) return;
    const [message, kind] = topic;
    const box = form.querySelector('textarea');
    box.value = message;
    box.dispatchEvent(new Event('input')); // grow to fit
    const choice = kind && form.querySelector(`input[name="kind"][value="${kind}"]`);
    if (choice) choice.checked = true;
  }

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
            ${field(3, 'email', 'Email (optional)', '<input id="talk-email" name="email" type="email" autocomplete="email">')}
            ${field(4, 'when', 'When do you need it? (optional)', '<input id="talk-when" name="when" autocomplete="off">')}
            ${field(5, 'about', 'About the video', `<textarea id="talk-about" name="about" rows="3" placeholder="${EXAMPLE}" required></textarea>`)}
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
        <div class="layout__third monospace"><div class="address">MAYUR JOSHI<br>Story. Rhythm. Detail.</div></div>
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
      data.email && `Email: ${data.email}`,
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
      prefill(slot.querySelector('form'));
    }
    // The footer waits for Nuxt, which would throw out anything added before.
    if (!hydrated || finished) return;
    finished = true;
    const talk = slot.querySelector('.mj-talk');
    const strips = MJStrips.make();
    strips.dataset.mjStart = '1'; // not before the footer is in view, so the send buttons stay clear
    talk.append(strips);
    const hold = document.createElement('div');
    hold.className = 'mj-talk-hold';
    talk.before(hold);
    hold.append(talk);
    // Stick once the bottom of the form reaches the bottom of the screen.
    const stick = () => { talk.style.top = Math.min(0, innerHeight - talk.offsetHeight) + 'px'; };
    addEventListener('resize', stick);
    new ResizeObserver(stick).observe(talk);
    stick();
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
  if (window.SiteLocal && window.SiteLocal.hydrated) window.SiteLocal.mountForm();
})();
