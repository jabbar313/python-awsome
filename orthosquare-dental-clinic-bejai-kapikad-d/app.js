// OrthoSquare Dental Clinic, Bejai · concept preview v3 by Tayhami Labs.
// Vanilla JS, no libraries, no network calls: nothing is sent anywhere from this page.
(function () {
  var WA = "919892325392";
  var CLINIC = "OrthoSquare Dental Clinic, Bejai";
  var EASE = "cubic-bezier(.22,1,.36,1)";
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp01 = function (t) { return t < 0 ? 0 : t > 1 ? 1 : t; };
  var waLink = function (text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); };

  // ---------- Fixed banner + sticky header: their heights feed the pinned stages and anchor offsets ----------
  var banner = $("#banner"), header = $("#header");
  var topH = function () { return (banner ? banner.offsetHeight : 0) + (header ? header.offsetHeight : 0); };
  function setTop() {
    var root = document.documentElement.style;
    root.setProperty("--banner-h", (banner ? banner.offsetHeight : 0) + "px");
    root.setProperty("--top-h", topH() + "px");
  }
  setTop();
  var onHeader = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onHeader, { passive: true });
  onHeader();

  // ---------- Reveals: Web Animations with fill backwards, finished by a 2.6 s safety net ----------
  function rise(el, delay, dist, dur) {
    if (reduce.matches || !el.animate) return null;
    var a = el.animate([{ opacity: 0, transform: "translateY(" + dist + "px)" }, { opacity: 1, transform: "none" }],
      { duration: dur, delay: delay, easing: EASE, fill: "backwards" });
    setTimeout(function () { if (a.playState === "running" || a.playState === "pending") a.finish(); }, Math.max(2600, delay + dur + 400));
    return a;
  }
  if ("IntersectionObserver" in window && !reduce.matches) {
    var revealIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        revealIo.unobserve(e.target);
        rise(e.target, parseInt(e.target.getAttribute("data-reveal"), 10) || 0, 24, 820);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    $$("[data-reveal]").forEach(function (el) { revealIo.observe(el); });
  }

  // ---------- Hours: today highlighted + live open/closed badge (clinic time, Asia/Kolkata) ----------
  var OPEN = 10 * 60, CLOSE = 19 * 60, DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function indiaNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var get = function (t) { return (parts.filter(function (p) { return p.type === t; })[0] || {}).value; };
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      return { day: day, mins: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10) };
    } catch (err) { var d = new Date(); return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() }; }
  }
  function status() {
    var n = indiaNow();
    var open = n.mins >= OPEN && n.mins < CLOSE;
    var text = open ? "Open now · until 7 pm" : n.mins < OPEN ? "Closed now · opens 10 am today" : "Closed now · opens 10 am tomorrow";
    $$("[data-status]").forEach(function (el) {
      var t = $(".status-text", el);
      if (t) t.textContent = text;
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
    });
    $$("[data-today-name]").forEach(function (el) { el.textContent = DAYS[n.day] || "Every day"; });
    $$(".day-table tr").forEach(function (r) { r.classList.toggle("is-today", r.getAttribute("data-day") === String(n.day)); });
  }
  status();
  setInterval(status, 60000);

  /* ---------- Pinned strips: the page scroll drives each row sideways ----------
     Same manner as the Dr Vivek / Onyx / Facets pinned tracks. A tall wrapper (section.pin), a sticky stage under the
     header, progress p = how far the wrapper has scrolled past the pin (0..1), target = p * travel. A smoothed `current`
     is lerped toward it in a rAF loop that only runs while there is distance left, and render(x) is a pure function of x,
     so scrolling back up reverses exactly. One passive scroll listener; the wheel is never intercepted.
     html.pin-anim is added only once the engines have measured, so a JS error, reduced motion, a short screen
     (landscape phone) or no sticky support all leave the plain swipeable snap rows. */
  var LERP = 0.16;
  var pins = {};
  window.__pins = pins;

  function wantPin() {
    return !reduce.matches && window.innerHeight >= 560 && !!(window.CSS && CSS.supports && CSS.supports("position", "sticky"));
  }

  function makeStrip(sec) {
    var e = {
      sec: sec, stage: $(".pin-stage", sec), view: $(".pin-view", sec), track: $(".pin-track", sec),
      ppNow: $(".pp-now", sec), ppFill: $(".pp-fill", sec),
      on: false, travel: 0, current: 0, target: 0, raf: 0, frozen: false, factor: 1
    };
    e.tiles = $$(".tile", e.track);
    e.denom = function () { return Math.max(1, sec.offsetHeight - e.stage.offsetHeight); };
    e.progress = function () { return clamp01((topH() - sec.getBoundingClientRect().top) / e.denom()); };
    e.paint = function (p) {
      var n = Math.min(e.tiles.length, 1 + Math.round(p * (e.tiles.length - 1)));
      if (e.ppNow) e.ppNow.textContent = (n < 10 ? "0" : "") + n;
      if (e.ppFill) e.ppFill.style.transform = "scaleX(" + (n / e.tiles.length).toFixed(4) + ")";
    };
    e.render = function (x) {
      e.track.style.transform = "translate3d(" + (-x).toFixed(2) + "px,0,0)";
      e.paint(e.travel ? x / e.travel : 0);
    };
    e.tick = function () {
      e.raf = 0;
      if (!e.on) return;
      if (!e.frozen) e.target = e.progress() * e.travel;
      var d = e.target - e.current;
      e.current = Math.abs(d) < 0.4 ? e.target : e.current + d * LERP;
      e.render(e.current);
      if (e.current !== e.target) e.raf = requestAnimationFrame(e.tick);
    };
    e.kick = function () { if (e.on && !e.raf) e.raf = requestAnimationFrame(e.tick); };
    e.measure = function () {
      e.travel = Math.max(0, e.track.scrollWidth - e.view.clientWidth);
      sec.style.height = Math.round(e.stage.offsetHeight + e.travel * e.factor) + "px";
      e.target = e.progress() * e.travel;
      e.current = e.target;
      e.render(e.current);
    };
    e.start = function () { e.on = true; e.measure(); };
    e.stop = function () {
      e.on = false;
      sec.style.height = "";
      e.track.style.transform = "";
      e.paintFallback();
    };
    e.paintFallback = function () {
      var max = e.view.scrollWidth - e.view.clientWidth;
      e.paint(max > 0 ? e.view.scrollLeft / max : 0);
    };
    // Page position where a tile sits at the start of the visible row (pinned), or row scroll (fallback).
    e.goTo = function (tile, instant) {
      var pad = parseFloat(getComputedStyle(e.track).paddingLeft) || 0;
      if (e.on) {
        var x = Math.max(0, Math.min(e.travel, tile.offsetLeft - pad));
        var p = e.travel ? x / e.travel : 0;
        var y = Math.round(window.scrollY + sec.getBoundingClientRect().top - topH() + p * e.denom());
        window.scrollTo({ top: y, behavior: instant || reduce.matches ? "auto" : "smooth" });
        return y;
      }
      sec.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
      e.view.scrollTo({ left: tile.offsetLeft - pad, behavior: reduce.matches ? "auto" : "smooth" });
      return null;
    };
    e.view.addEventListener("scroll", function () { if (!e.on) e.paintFallback(); }, { passive: true });

    // Manual drag / swipe / sideways wheel still work. Pinned: they move the page, which moves the row (one number).
    var drag = null;
    e.track.addEventListener("pointerdown", function (ev) {
      if (ev.pointerType !== "mouse" || ev.button !== 0 || ev.target.closest(".tile-panel, a, button, input")) return;
      ev.preventDefault(); // no native image drag or text selection: the drag moves the row
      drag = { x: ev.clientX, moved: false };
    });
    window.addEventListener("pointermove", function (ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      if (!drag.moved) return;
      if (e.on) { if (!e.frozen) window.scrollBy(0, -dx * e.factor); } else e.view.scrollLeft -= dx;
      drag.x = ev.clientX;
    });
    window.addEventListener("pointerup", function () {
      if (drag && drag.moved) { e.track.__dragged = true; setTimeout(function () { e.track.__dragged = false; }, 60); }
      drag = null;
    });
    var touch = null;
    e.track.addEventListener("touchstart", function (ev) {
      if (!e.on || ev.touches.length !== 1) return;
      touch = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, lock: "" };
    }, { passive: true });
    e.track.addEventListener("touchmove", function (ev) {
      if (!touch) return;
      var t = ev.touches[0], dx = t.clientX - touch.x, dy = t.clientY - touch.y;
      if (!touch.lock && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) touch.lock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (touch.lock === "x") { ev.preventDefault(); if (!e.frozen) window.scrollBy(0, -dx * e.factor); touch.x = t.clientX; }
    }, { passive: false });
    e.track.addEventListener("touchend", function () { touch = null; }, { passive: true });
    e.view.addEventListener("wheel", function (ev) {
      if (!e.on || e.frozen || Math.abs(ev.deltaX) <= Math.abs(ev.deltaY)) return;
      ev.preventDefault();
      window.scrollBy(0, ev.deltaX * e.factor);
    }, { passive: false });

    // Keyboard: focusing a tile that sits off to the side scrolls the page to where it is in view.
    e.track.addEventListener("focusin", function (ev) {
      var tile = ev.target.closest(".tile");
      if (!tile || !e.on) return;
      e.view.scrollLeft = 0; e.stage.scrollLeft = 0;
      if (e.frozen) return;
      var r = tile.getBoundingClientRect();
      if (r.left < 0 || r.right > window.innerWidth) e.goTo(tile, true);
    });

    // Off-screen tiles sit behind the stage's clip, where native lazy-loading would fetch them late. Load them early.
    if ("IntersectionObserver" in window) {
      var near = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        $$("img", e.track).forEach(function (im) { im.loading = "eager"; });
        near.disconnect();
      }, { rootMargin: "150% 0px" });
      near.observe(sec);
    }
    return e;
  }

  var strips = $$("[data-pin]").map(function (sec) { var e = makeStrip(sec); pins[sec.getAttribute("data-pin")] = e; return e; });
  function startPins() {
    try {
      document.documentElement.classList.add("pin-anim");
      strips.forEach(function (e) { e.start(); });
      // Measure top to bottom again: the height of the first wrapper moves the second.
      strips.forEach(function (e) { e.measure(); });
    } catch (err) { stopPins(); }
  }
  function stopPins() {
    document.documentElement.classList.remove("pin-anim");
    strips.forEach(function (e) { e.stop(); });
  }
  window.__pinsOff = stopPins; window.__pinsOn = startPins;
  function remeasure() { strips.forEach(function (e) { if (e.on) e.measure(); }); }
  if (strips.length) {
    if (wantPin()) startPins(); else stopPins();
    window.addEventListener("scroll", function () { strips.forEach(function (e) { e.kick(); }); }, { passive: true });
    var rt = 0;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        setTop();
        var want = wantPin(), on = strips[0].on;
        if (want && !on) startPins(); else if (!want && on) stopPins(); else if (on) remeasure();
      }, 120);
    });
    if (reduce.addEventListener) reduce.addEventListener("change", function () { if (wantPin()) startPins(); else stopPins(); });
    window.addEventListener("load", function () { setTop(); remeasure(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTop(); remeasure(); });
  }

  // ---------- Slow opener: each tile rises, a soft curtain lifts off its 3D picture, then the words come in ----------
  // One after another (150 ms apart), each opening about 1 s, once per tile, only for tiles not on screen at load.
  window.__openLog = [];
  function setupOpener(e) {
    if (reduce.matches || !("IntersectionObserver" in window)) { e.tiles.forEach(function (t) { t.classList.add("is-opened"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; }).map(function (en) { return en.target; });
      shown.sort(function (a, b) { return e.tiles.indexOf(a) - e.tiles.indexOf(b); });
      shown.forEach(function (el, i) {
        io.unobserve(el);
        var delay = i * 150;
        el.style.setProperty("--tile-delay", (delay + 120) + "ms");
        rise(el, delay, 24, 900);
        el.classList.add("is-opening");
        var words = [$(".tile-name", el), $(".tile-line", el)];
        words.forEach(function (w, j) { if (w) rise(w, delay + 560 + j * 90, 12, 700); });
        window.__openLog.push({ id: el.id, at: performance.now(), delay: delay });
        // Once open, drop the animation class so a later layout switch (resize, reduced motion) never replays it.
        setTimeout(function () { el.classList.add("is-opened"); el.classList.remove("is-opening"); }, delay + 1700);
      });
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    e.tiles.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0 && r.left < window.innerWidth) el.classList.add("is-opened"); else io.observe(el);
    });
  }
  strips.forEach(setupOpener);

  // ---------- Treatment tiles open in place (0.65 s), one at a time; the row freezes while one is open ----------
  var s2 = pins.s2;
  var txTiles = s2 ? s2.tiles : [];
  function setTile(tile, open, focusBack) {
    if (open) txTiles.forEach(function (t) { if (t !== tile && t.classList.contains("is-open")) setTile(t, false); });
    tile.classList.toggle("is-open", open);
    var btn = $(".tile-btn", tile), panel = $(".tile-panel", tile);
    btn.setAttribute("aria-expanded", String(open));
    if ("inert" in panel) panel.inert = !open; else panel.setAttribute("aria-hidden", String(!open));
    s2.frozen = txTiles.some(function (t) { return t.classList.contains("is-open"); });
    if (!s2.frozen) s2.kick();
    if (open) { var a = $(".tile-panel a", tile); if (a && tile.contains(document.activeElement)) a.focus({ preventScroll: true }); }
    if (!open && focusBack) btn.focus({ preventScroll: true });
  }
  if (s2) {
    txTiles.forEach(function (tile) {
      var panel = $(".tile-panel", tile);
      if ("inert" in panel) panel.inert = true; else panel.setAttribute("aria-hidden", "true");
      tile.addEventListener("click", function (ev) {
        if (s2.track.__dragged || ev.target.closest(".tile-panel")) return;
        setTile(tile, !tile.classList.contains("is-open"));
      });
      $(".tile-close", tile).addEventListener("click", function (ev) { ev.stopPropagation(); setTile(tile, false, true); });
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      txTiles.forEach(function (t) { if (t.classList.contains("is-open")) setTile(t, false, true); });
    });
    // Concern links and "What OrthoSquare does": scroll the treatments row to the tile, then open it.
    $$("[data-open]").forEach(function (a) {
      a.addEventListener("click", function (ev) {
        var tile = document.getElementById(a.getAttribute("data-open"));
        if (!tile || txTiles.indexOf(tile) < 0) return;
        ev.preventDefault();
        txTiles.forEach(function (t) { if (t.classList.contains("is-open")) setTile(t, false); });
        var y = s2.goTo(tile, false), t0 = Date.now();
        (function wait() {
          var settled = y === null ? Date.now() - t0 > 700 : Math.abs(window.scrollY - y) < 2;
          if (!settled && Date.now() - t0 < 2600) return setTimeout(wait, 60);
          setTimeout(function () { setTile(tile, true); $(".tile-btn", tile).focus({ preventScroll: true }); }, reduce.matches ? 0 : 420);
        })();
      });
    });
  }

  // ---------- 3-step booking widget: builds a wa.me link, sends nothing ----------
  var booker = $("[data-booker]");
  if (booker) {
    var steps = $$(".bk-step", booker), bars = $$(".bk-progress li", booker), daysBox = $("[data-days]", booker);
    var send = $("[data-send]", booker), summary = $("[data-summary]", booker), nameIn = $('input[name="name"]', booker);
    var cur = 0, chosenDay = "";
    function show(n) {
      cur = n;
      steps.forEach(function (s, i) { s.classList.toggle("is-active", i === n); });
      bars.forEach(function (b, i) { b.classList.toggle("is-on", i <= n); });
      if (n === 2) build();
      var first = $("input:checked, .bk-day[aria-checked='true'], input", steps[n]);
      if (first && booker.contains(document.activeElement)) first.focus({ preventScroll: true });
    }
    $$("[data-next]", booker).forEach(function (b) { b.addEventListener("click", function () { show(Math.min(2, cur + 1)); }); });
    $$("[data-back]", booker).forEach(function (b) { b.addEventListener("click", function () { show(Math.max(0, cur - 1)); }); });
    // Next 14 days, starting today (India time). Open every day.
    var names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var now = new Date(), past = indiaNow().mins >= CLOSE - 60;
    daysBox.innerHTML = "";
    daysBox.setAttribute("role", "radiogroup");
    daysBox.setAttribute("aria-label", "Day");
    for (var i = past ? 1 : 0; i < (past ? 15 : 14); i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      var label = (i === 0 ? "Today, " : i === 1 ? "Tomorrow, " : "") + DAYS[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()];
      var b = document.createElement("button");
      b.type = "button"; b.className = "bk-day"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
      b.setAttribute("data-value", label); b.setAttribute("aria-label", label);
      b.innerHTML = "<small>" + (i === 0 ? "Today" : names[d.getDay()]) + "</small><b>" + d.getDate() + "</b>";
      daysBox.appendChild(b);
    }
    function pickDay(btn) {
      $$(".bk-day", daysBox).forEach(function (x) { x.setAttribute("aria-checked", x === btn ? "true" : "false"); });
      chosenDay = btn.getAttribute("data-value");
      build();
    }
    daysBox.addEventListener("click", function (ev) { var btn = ev.target.closest(".bk-day"); if (btn) pickDay(btn); });
    pickDay($(".bk-day", daysBox));
    function val(n) { var c = $('input[name="' + n + '"]:checked', booker); return c ? c.value : ""; }
    function build() {
      var nm = nameIn.value.trim();
      var lines = ["About: " + val("tx"), "Day: " + chosenDay, "Time: " + val("slot")];
      if (nm) lines.push("Name: " + nm);
      summary.textContent = lines.join("\n");
      send.href = waLink("Hello, I'd like to book a visit at " + CLINIC + ".\n" + lines.join("\n"));
    }
    nameIn.addEventListener("input", build);
    booker.addEventListener("change", build);
    show(0);
  }

  // ---------- AI receptionist demo: scripted, offline, answers only from the clinic's facts ----------
  var chat = $("[data-chat]");
  if (chat) {
    var log = $(".chat-log", chat), form = $(".chat-form", chat), input = $("#chat-in");
    var A = {
      fees: "Fees depend on your treatment plan, so the team explains them after an examination. For a question about payment, WhatsApp or call +91 98923 25392.",
      pay: "The clinic's page lists cash, debit and credit cards, and UPI or QR scan.",
      hours: "The clinic is open Monday to Sunday, 10 am to 7 pm. Sunday too.",
      where: "No. 12, Ground Floor, Poojan Palace Building, Kapikad, Kavoor Road, opposite Kottara Cross, Bejai, Mangaluru 575004. The Visit section has a Google Maps button.",
      urgent: "Please call +91 98923 25392 first. The team will tell you when they can see you.",
      book: "Use the booking steps on this page, or WhatsApp or call +91 98923 25392. The clinic replies to confirm your time.",
      phone: "Mobile and WhatsApp: +91 98923 25392. Other phone: +91 80718 20887. Email: marketing@orthosquare.com.",
      doctor: "Dentist names will be shown here once the clinic shares them. The front desk can tell you who is in: +91 98923 25392.",
      braces: "Braces and clear aligners are both on the OrthoSquare treatment list. At your visit the dentist explains which one suits your teeth. Open the Braces or Clear aligners tile above to read more.",
      implant: "Dental implants are on the OrthoSquare treatment list. An implant is planned after an examination and X-rays, and the dentist explains each step. Crowns, bridges and dentures are options too.",
      kids: "Kids dentistry is on the OrthoSquare treatment list. Bring your child for a first visit and ask the Bejai team anything you like.",
      clean: "Yes, cleaning and scaling is one of the treatments. The booking steps on this page can set it up: pick Cleaning, a day and a time.",
      tx: "The OrthoSquare treatments are braces, clear aligners, dental implants, root canal treatment, crowns and bridges, cleaning and scaling, smile makeover, teeth whitening, kids dentistry, tooth extraction, dentures and full mouth rehabilitation. The Bejai team can tell you which suit you.",
      fallback: "I am not sure about that one, so I will pass it to the front desk. You can also WhatsApp them on +91 98923 25392."
    };
    var RULES = [
      [/\b(cost|price|fee|fees|charge|how much|rate|emi|expensive|offer|discount)/, "fees"],
      [/\b(pay|payment|card|cards|upi|cash|gpay|qr)\b/, "pay"],
      [/(emergency|urgent|swell|bleed|severe|right now)/, "urgent"],
      [/(time|timing|hour|open|close|sunday|today|when)/, "hours"],
      [/(where|address|location|map|direction|reach|kottara|bejai|kapikad|park)/, "where"],
      [/(doctor|dentist|who is|team|specialist)/, "doctor"],
      [/(brace|aligner|straight|crooked)/, "braces"],
      [/(implant|missing|crown|bridge|denture)/, "implant"],
      [/(kid|child|son|daughter|baby)/, "kids"],
      [/(clean|scal|tartar)/, "clean"],
      [/(book|appoint|slot|visit|schedule)/, "book"],
      [/(phone|call|number|contact|whatsapp|email|mail)/, "phone"],
      [/(treat|root|canal|whiten|smile|extract|service)/, "tx"]
    ];
    function add(text, who) {
      var m = document.createElement("p");
      m.className = "msg " + (who === "me" ? "msg-me" : "msg-bot");
      m.textContent = text;
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
    }
    function answer(q) {
      var s = q.toLowerCase();
      for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(s)) return A[RULES[i][1]];
      return A.fallback;
    }
    function ask(q) {
      q = (q || "").trim();
      if (!q) return;
      add(q, "me");
      setTimeout(function () { add(answer(q), "bot"); }, reduce.matches ? 0 : 420);
    }
    $$("[data-q]").forEach(function (b) { b.addEventListener("click", function () { ask(b.getAttribute("data-q")); }); });
    form.addEventListener("submit", function (ev) { ev.preventDefault(); ask(input.value); input.value = ""; });
  }
})();
