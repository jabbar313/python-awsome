// OrthoSquare Dental Clinic, Bejai. Concept preview by Tayhami Labs.
// Vanilla JS, no network calls: nothing on this page is sent anywhere. WhatsApp links only open wa.me.
(function () {
  var WA_NUMBER = "919892325392";
  var CLINIC = "OrthoSquare Dental Clinic, Bejai";
  var OPEN_H = 10, CLOSE_H = 19; // Monday to Sunday, 10:00 am to 7:00 pm (India time)
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function wa(text) { return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text); }

  // Current time in India (the clinic's time zone), whatever the visitor's clock says.
  function nowIST() {
    var d = new Date();
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(d);
      var get = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ""; };
      var wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      return { day: wd, h: parseInt(get("hour"), 10), m: parseInt(get("minute"), 10) };
    } catch (e) {
      var u = new Date(d.getTime() + (d.getTimezoneOffset() + 330) * 60000);
      return { day: u.getDay(), h: u.getHours(), m: u.getMinutes() };
    }
  }

  // Header shadow once scrolled.
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Live open / closed badges + today's row in the hours table.
  function status() {
    var t = nowIST();
    var mins = t.h * 60 + t.m;
    var open = mins >= OPEN_H * 60 && mins < CLOSE_H * 60;
    var text;
    if (open) {
      var left = CLOSE_H * 60 - mins;
      text = left <= 60 ? "Open now, closes at 7 pm" : "Open now, until 7 pm";
    } else {
      text = mins < OPEN_H * 60 ? "Closed now, opens 10 am today" : "Closed, opens 10 am tomorrow";
    }
    document.querySelectorAll("[data-status]").forEach(function (el) {
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
      var s = el.querySelector(".status-text");
      if (s) s.textContent = text;
    });
    document.querySelectorAll("[data-today-name]").forEach(function (el) { el.textContent = DAYS[t.day]; });
    document.querySelectorAll(".day-table tr[data-day]").forEach(function (tr) {
      var today = Number(tr.getAttribute("data-day")) === t.day;
      tr.classList.toggle("is-today", today);
      if (today) tr.setAttribute("aria-current", "date"); else tr.removeAttribute("aria-current");
    });
  }
  status();
  setInterval(status, 60000);

  // Scroll reveal. Nothing is hidden in CSS. Each item plays one Web Animation as it enters;
  // a 2.6 s safety net finishes anything still running.
  var running = [];
  var canAnimate = !reduce.matches && "IntersectionObserver" in window && Element.prototype.animate;
  function reveal(el, delay, dist) {
    running.push(el.animate(
      [{ opacity: 0, transform: "translateY(" + (dist || 24) + "px)" }, { opacity: 1, transform: "none" }],
      { duration: 820, delay: delay || 0, easing: "cubic-bezier(.22,.8,.24,1)", fill: "backwards" }
    ));
  }
  if (canAnimate) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        reveal(e.target, parseFloat(e.target.getAttribute("data-reveal")) || 0);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) reveal(el, parseFloat(el.getAttribute("data-reveal")) || 0);
      else io.observe(el);
    });

    // Treatment tiles rise in one by one (230 ms stagger) when the grid scrolls into view.
    var grid = document.querySelector("[data-tiles]");
    if (grid) {
      var tio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          tio.unobserve(e.target);
          var tiles = [].slice.call(grid.querySelectorAll(".tile"));
          tiles.forEach(function (t, i) { reveal(t, i * 230, 32); });
          setTimeout(finishAll, 230 * tiles.length + 900);
        });
      }, { rootMargin: "0px 0px -10% 0px" });
      tio.observe(grid);
    }
    setTimeout(finishAll, 2600);
  }
  function finishAll() {
    running.forEach(function (a) { if (a.playState === "running" || a.playState === "pending") a.finish(); });
  }

  // Slow-opening treatment tiles. Without JS every panel is open. With JS they start closed and
  // open in place over ~540 ms (CSS grid-rows transition). One open at a time; Esc or a second tap closes.
  var tileEls = [].slice.call(document.querySelectorAll(".tile"));
  function setTile(tile, open, focus) {
    var btn = tile.querySelector(".tile-btn");
    var panel = tile.querySelector(".tile-panel");
    tile.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) panel.removeAttribute("inert"); else panel.setAttribute("inert", "");
    if (open && focus) btn.focus({ preventScroll: true });
  }
  function openTile(tile, opts) {
    opts = opts || {};
    tileEls.forEach(function (t) { if (t !== tile && t.classList.contains("is-open")) setTile(t, false); });
    setTile(tile, true, opts.focus);
    if (opts.scroll) tile.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
  }
  tileEls.forEach(function (tile) {
    setTile(tile, false);
    tile.querySelector(".tile-btn").addEventListener("click", function () {
      if (tile.classList.contains("is-open")) setTile(tile, false); else openTile(tile);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var open = document.querySelector(".tile.is-open");
    if (open && open.contains(document.activeElement)) { setTile(open, false); open.querySelector(".tile-btn").focus(); }
  });
  // Links from the concern slides open the matching tile.
  document.querySelectorAll("[data-open]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var tile = document.getElementById(a.getAttribute("data-open"));
      if (!tile) return;
      e.preventDefault();
      openTile(tile, { scroll: true, focus: true });
    });
  });

  // Concern carousel (Aster's car-track): scroll-snap base, plus buttons, dots, keys, drag, slow autoplay.
  var croot = document.querySelector("[data-carousel]");
  if (croot) carousel(croot);
  function carousel(root) {
    var track = root.querySelector(".car-track");
    var slides = [].slice.call(root.querySelectorAll(".slide"));
    var dots = [].slice.call(root.querySelectorAll(".car-dot"));
    var controls = root.querySelector(".car-controls");
    var toggle = root.querySelector(".car-toggle");
    var toggleLabel = toggle.querySelector(".car-toggle-label");
    var toggleIcon = toggle.querySelector("use");
    var live = root.querySelector(".car-status");
    var DELAY = 6500;
    var index = 0, timer = null, locked = false, lockTimer = 0, lockAt = 0, raf = 0;
    var playing = !reduce.matches, hovering = false, focused = false, inView = false;

    controls.hidden = false;
    root.classList.add("is-enhanced");
    var name = function (i) { return slides[i].getAttribute("aria-label"); };
    var padStart = function () { return parseFloat(getComputedStyle(track).paddingLeft) || 0; };
    var targetFor = function (i) { return track.scrollLeft + slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left - padStart(); };

    function mark(i) {
      index = i;
      dots.forEach(function (d, n) { if (n === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      slides.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
    }
    function announce() { live.textContent = "Showing " + name(index) + ", " + (index + 1) + " of " + slides.length; }
    function go(i, byUser) {
      i = (i + slides.length) % slides.length;
      var instant = reduce.matches;
      locked = true;
      clearTimeout(lockTimer);
      lockTimer = setTimeout(unlock, instant ? 120 : 1600);
      lockAt = Math.max(0, Math.min(targetFor(i), track.scrollWidth - track.clientWidth));
      track.scrollTo({ left: lockAt, behavior: instant ? "instant" : "smooth" });
      mark(i);
      if (byUser) { stop(); announce(); }
    }
    function unlock() { if (!locked) return; locked = false; clearTimeout(lockTimer); track.classList.remove("is-dragging"); sync(); }
    track.addEventListener("scrollend", function () { if (Math.abs(track.scrollLeft - lockAt) < 2) unlock(); });
    function sync() {
      raf = 0;
      if (locked) return;
      var max = track.scrollWidth - track.clientWidth, i = 0;
      if (track.scrollLeft >= max - 4) i = slides.length - 1;
      else {
        var near = Infinity;
        slides.forEach(function (s, n) { var d = Math.abs(targetFor(n) - track.scrollLeft); if (d < near) { near = d; i = n; } });
      }
      if (i !== index) { mark(i); stop(); announce(); }
    }
    track.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(sync); }, { passive: true });

    function tick() { go(index + 1, false); }
    function update() {
      var run = playing && !hovering && !focused && inView && !document.hidden;
      if (run && !timer) timer = setInterval(tick, DELAY);
      if (!run && timer) { clearInterval(timer); timer = null; }
      live.setAttribute("aria-live", timer ? "off" : "polite");
    }
    function setPlaying(on) {
      playing = on;
      toggleLabel.textContent = on ? "Pause" : "Play";
      toggle.setAttribute("aria-label", on ? "Pause the slides" : "Play the slides");
      toggleIcon.setAttribute("href", on ? "#i-pause" : "#i-play");
      update();
    }
    function stop() { if (playing) setPlaying(false); }
    toggle.addEventListener("click", function () { setPlaying(!playing); });
    root.querySelector(".car-prev").addEventListener("click", function () { go(index - 1, true); });
    root.querySelector(".car-next").addEventListener("click", function () { go(index + 1, true); });
    dots.forEach(function (d, n) { d.addEventListener("click", function () { go(n, true); }); });
    root.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest("a")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(index + (e.key === "ArrowRight" ? 1 : -1), true); }
    });
    root.addEventListener("mouseenter", function () { hovering = true; update(); });
    root.addEventListener("mouseleave", function () { hovering = false; update(); });
    root.addEventListener("focusin", function () { focused = true; update(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { focused = false; update(); } });
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; update(); }, { threshold: 0.35 }).observe(root);
    else inView = true;

    var drag = null;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch" || e.button !== 0 || (e.target.closest && e.target.closest("a"))) return;
      drag = { x: e.clientX, left: track.scrollLeft, moved: false, id: e.pointerId };
    });
    track.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; track.classList.add("is-dragging"); track.setPointerCapture(e.pointerId); }
      if (drag.moved) track.scrollLeft = drag.left - dx;
    });
    var end = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, moved = drag.moved;
      drag = null;
      if (!moved) return;
      go(index + (Math.abs(dx) > 50 ? (dx < 0 ? 1 : -1) : 0), true);
    };
    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);
    mark(0);
    setPlaying(playing);
  }

  // Booking widget: 3 steps, builds a WhatsApp message. Sends nothing itself.
  var booker = document.querySelector("[data-booker]");
  if (booker) {
    var steps = [].slice.call(booker.querySelectorAll(".bk-step"));
    var bars = [].slice.call(booker.querySelectorAll(".bk-progress li"));
    var daysBox = booker.querySelector("[data-days]");
    var send = booker.querySelector("[data-send]");
    var summary = booker.querySelector("[data-summary]");
    var nameIn = booker.querySelector('input[name="name"]');
    var step = 0, chosenDay = "";
    var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // Next 7 days in India time; the clinic is open every day. Today is offered only before 6 pm.
    daysBox.innerHTML = "";
    var t = nowIST();
    var base = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000);
    var first = t.h >= CLOSE_H - 1 ? 1 : 0;
    for (var i = first; i < first + 7; i++) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      var label = (i === 0 ? "Today" : i === 1 ? "Tomorrow" : DAYS[d.getDay()]) + ", " + d.getDate() + " " + MONTHS[d.getMonth()];
      var b = document.createElement("button");
      b.type = "button"; b.className = "bk-day"; b.setAttribute("aria-pressed", "false"); b.setAttribute("data-value", label);
      b.setAttribute("aria-label", label);
      b.innerHTML = "<small>" + (i === 0 ? "Today" : DAYS[d.getDay()].slice(0, 3)) + "</small><b>" + d.getDate() + "</b><small>" + MONTHS[d.getMonth()] + "</small>";
      daysBox.appendChild(b);
    }
    var dayBtns = [].slice.call(daysBox.querySelectorAll(".bk-day"));
    function pickDay(btn) {
      dayBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === btn ? "true" : "false"); });
      chosenDay = btn.getAttribute("data-value");
      build();
    }
    dayBtns.forEach(function (x) { x.addEventListener("click", function () { pickDay(x); }); });
    pickDay(dayBtns[0]);

    function val(n) { var el = booker.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ""; }
    function build() {
      var who = nameIn.value.trim();
      var msg = "Hello, I'd like to book a visit at " + CLINIC + ".\nAbout: " + val("tx") + "\nDay: " + chosenDay + "\nTime: " + val("slot") + (who ? "\nName: " + who : "");
      send.href = wa(msg);
      summary.textContent = val("tx") + " · " + chosenDay + " · " + val("slot").split(",")[0] + (who ? " · " + who : "");
    }
    function show(n) {
      step = Math.max(0, Math.min(steps.length - 1, n));
      steps.forEach(function (s, k) { s.classList.toggle("is-active", k === step); });
      bars.forEach(function (b, k) { b.classList.toggle("is-on", k <= step); });
      build();
    }
    booker.addEventListener("click", function (e) {
      var nx = e.target.closest("[data-next]"), bk = e.target.closest("[data-back]");
      if (nx) { show(step + 1); var f = steps[step].querySelector("input:checked, .bk-day[aria-pressed=true], input[type=text]"); if (f) f.focus({ preventScroll: true }); }
      if (bk) show(step - 1);
    });
    booker.addEventListener("change", build);
    nameIn.addEventListener("input", build);
    show(0);
  }

  // AI receptionist demo: scripted and offline. Answers only from the clinic's known facts.
  var chat = document.querySelector("[data-chat]");
  if (chat) {
    var fab = chat.querySelector(".chat-fab"), panel = chat.querySelector(".chat-panel"), log = chat.querySelector(".chat-log");
    var form = chat.querySelector(".chat-form"), input = chat.querySelector("#chat-in");
    var greeted = false;
    var A = {
      hours: "We are open Monday to Sunday, 10:00 am to 7:00 pm. Sunday too.",
      where: "No. 12, Ground Floor, Poojan Palace Building, Kapikad, Kavoor Road, opposite Kottara Cross, Bejai, Mangaluru 575004.",
      tx: "The OrthoSquare treatments are braces, clear aligners, dental implants, root canal treatment, crowns and bridges, cleaning and scaling, smile makeover, teeth whitening, kids dentistry, tooth extraction, dentures and full mouth rehabilitation. The team can tell you which suit you.",
      book: "Use the booking form on this page, or WhatsApp or call +91 98923 25392. The clinic replies to confirm your time.",
      phone: "Mobile and WhatsApp: +91 98923 25392. Other phone: +91 80718 20887. Email: marketing@orthosquare.com.",
      fallback: "I am not sure about that one, so I will pass this to the front desk. You can also WhatsApp them on +91 98923 25392."
    };
    function add(text, who) {
      var m = document.createElement("p");
      m.className = "msg " + (who === "me" ? "msg-me" : "msg-bot");
      m.textContent = text;
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
    }
    function answer(q) {
      var s = q.toLowerCase();
      if (/(time|timing|hour|open|close|sunday|today|when)/.test(s)) return A.hours;
      if (/(where|address|location|map|direction|reach|kottara|bejai|kapikad)/.test(s)) return A.where;
      if (/(book|appoint|slot|visit|schedule)/.test(s)) return A.book;
      if (/(phone|call|number|contact|whatsapp|email|mail)/.test(s)) return A.phone;
      if (/(treat|braces|aligner|implant|root|canal|crown|bridge|clean|scal|whiten|smile|kid|child|extract|denture|service)/.test(s)) return A.tx;
      return A.fallback;
    }
    function ask(q) {
      if (!q) return;
      add(q, "me");
      setTimeout(function () { add(answer(q), "bot"); }, reduce.matches ? 0 : 420);
    }
    function setOpen(on) {
      panel.hidden = !on;
      fab.setAttribute("aria-expanded", on ? "true" : "false");
      if (on && !greeted) { greeted = true; add("Hello! Ask me about timings, the address, treatments or booking.", "bot"); }
      if (on) input.focus({ preventScroll: true }); else fab.focus({ preventScroll: true });
    }
    fab.addEventListener("click", function () { setOpen(panel.hidden); });
    chat.querySelector(".chat-x").addEventListener("click", function () { setOpen(false); });
    chat.querySelectorAll("[data-q]").forEach(function (b) { b.addEventListener("click", function () { ask(b.getAttribute("data-q")); }); });
    form.addEventListener("submit", function (e) { e.preventDefault(); var q = input.value.trim(); input.value = ""; ask(q); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden && chat.contains(document.activeElement)) setOpen(false); });
  }
})();
