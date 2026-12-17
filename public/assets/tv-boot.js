/* Homepage loader: an old CRT TV switching on.
   Load this synchronously as the first thing in <body> so it paints before
   the rest of the page. Stages (data-stage on .tvb):
     boot     - power-on: dot, line, screen opens on static
     channel  - "CH 01" OSD and the name over light static
     standby  - only if loading runs long: test card, "Please stand by",
                and a signal meter that fills as images finish loading
   The loader leaves once the page has loaded and the boot has played.
   Click, Esc, Enter or Space skips it. A hard cap stops it hanging. */
(function () {
  var doc = document;
  var root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var BOOT_MS = reduce ? 0 : 1100;      // power-on animation
  var MIN_SHOW_MS = reduce ? 300 : 2000; // never flash by faster than this
  var STANDBY_AFTER_MS = 2600;           // still loading? show the test card
  var MAX_MS = 12000;                    // give up waiting and reveal anyway
  var METER_CELLS = 10;

  var start = Date.now();
  var loaded = doc.readyState === "complete";
  var done = false;
  var rafId = 0;

  var el = doc.createElement("div");
  el.className = "tvb";
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  el.setAttribute("aria-label", "Loading");
  el.setAttribute("data-stage", "boot");

  var meter = "";
  for (var i = 0; i < METER_CELLS; i++) meter += "<span></span>";

  el.innerHTML =
    '<div class="tvb__screen">' +
      '<canvas class="tvb__noise" width="160" height="90" aria-hidden="true"></canvas>' +
      '<div class="tvb__card" aria-hidden="true">' +
        '<div class="tvb__bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="tvb__subbars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="tvb__base"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="tvb__plate">Please stand by<b>Tuning signal</b>' +
          '<div class="tvb__meter">' + meter + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="tvb__osd tvb__rec" aria-hidden="true">Play</div>' +
      '<div class="tvb__osd tvb__ch" aria-hidden="true">CH 01</div>' +
      '<div class="tvb__osd tvb__title">Mayur Joshi<small>Video editor</small></div>' +
      '<div class="tvb__hint">Click to skip</div>' +
      '<div class="tvb__glass" aria-hidden="true"></div>' +
    "</div>";

  root.classList.add("tvb-lock");
  (doc.body || root).insertBefore(el, (doc.body || root).firstChild);

  // Static: redraw a small canvas of random greys each frame.
  var canvas = el.querySelector(".tvb__noise");
  var ctx = canvas.getContext && canvas.getContext("2d");
  if (ctx && !reduce) {
    var img = ctx.createImageData(canvas.width, canvas.height);
    var px = new Uint32Array(img.data.buffer);
    var frame = 0;
    (function noise() {
      if (done) return;
      // Every other frame is enough and halves the cost.
      if ((frame++ & 1) === 0) {
        for (var p = 0; p < px.length; p++) {
          var v = (Math.random() * 255) | 0;
          px[p] = 0xff000000 | (v << 16) | (v << 8) | v;
        }
        ctx.putImageData(img, 0, 0);
      }
      rafId = requestAnimationFrame(noise);
    })();
  }

  // Start the power-on on the next frame so the transition runs.
  requestAnimationFrame(function () {
    el.classList.add("is-on");
  });

  setTimeout(function () {
    if (!done && el.getAttribute("data-stage") === "boot") el.setAttribute("data-stage", "channel");
  }, BOOT_MS);

  setTimeout(function () {
    if (done || loaded) return;
    el.setAttribute("data-stage", "standby");
    trackSignal();
  }, STANDBY_AFTER_MS);

  // Signal meter: share of images on the page that have finished loading,
  // never full until the window load event.
  var cells = el.querySelectorAll(".tvb__meter span");
  function setSignal(fraction) {
    var lit = Math.min(METER_CELLS, Math.round(fraction * METER_CELLS));
    for (var c = 0; c < cells.length; c++) cells[c].classList.toggle("is-lit", c < lit);
  }
  function trackSignal() {
    (function tick() {
      if (done) return;
      var imgs = doc.images;
      var total = imgs.length;
      var ready = 0;
      for (var k = 0; k < total; k++) if (imgs[k].complete) ready++;
      var f = total ? ready / total : doc.readyState === "interactive" ? 0.6 : 0.3;
      // Creep with time too, so a single slow file still shows progress.
      var t = (Date.now() - start) / MAX_MS;
      setSignal(loaded ? 1 : Math.min(0.9, Math.max(0.1 + f * 0.8, t)));
      setTimeout(tick, 250);
    })();
  }

  function leave() {
    if (done) return;
    done = true;
    cancelAnimationFrame(rafId);
    setSignal(1);
    el.classList.add("is-leaving");
    el.classList.add("is-gone");
    root.classList.remove("tvb-lock");
    el.setAttribute("aria-label", "Loaded");
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 800);
  }

  function maybeLeave() {
    var wait = Math.max(0, MIN_SHOW_MS - (Date.now() - start));
    setTimeout(leave, wait);
  }

  if (loaded) {
    maybeLeave();
  } else {
    window.addEventListener("load", function () {
      loaded = true;
      maybeLeave();
    }, { once: true });
  }

  setTimeout(leave, MAX_MS);

  el.addEventListener("click", leave);
  doc.addEventListener("keydown", function onKey(e) {
    if (done) return doc.removeEventListener("keydown", onKey);
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") leave();
  });
})();
