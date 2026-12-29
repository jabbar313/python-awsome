/*
  Nayak's Dental Speciality Clinic, concept preview v4 by Tayhami Labs.
  Vanilla JavaScript, no libraries, no network calls. Nothing is sent from this page:
  every booking path only builds a wa.me link that the visitor opens and sends themselves.
*/
const WA_NUMBER = "919845242020"; // Clinic mobile / WhatsApp from their site: +91 98452 42020

(function () {
  "use strict";

  var CLINIC = "Nayak’s Dental Speciality Clinic";
  var reduceMQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var reduce = reduceMQ.matches;
  var digits = String(WA_NUMBER).replace(/\D/g, "");
  var waBase = /^91[6-9]\d{9}$/.test(digits) ? "https://wa.me/" + digits : null;

  function waHref(text) {
    var enc = encodeURIComponent(text).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29");
    return waBase ? waBase + "?text=" + enc : "tel:+918242442640";
  }

  // Booking links already work without JS; re-point them in case the number constant changes.
  document.querySelectorAll("a.wa-link").forEach(function (a) {
    a.href = waHref("Hello, I'd like to book an appointment at " + CLINIC + ".");
  });
  document.querySelectorAll("a.wa-ask").forEach(function (a) {
    a.href = waHref("Hello, I'd like to ask about " + a.getAttribute("data-tx") + " at " + CLINIC + ".");
  });

  /* ---------- Header shadow (IntersectionObserver on a 1px sentinel, no scroll listener) ---------- */
  (function () {
    var header = document.getElementById("header");
    if (!header || !("IntersectionObserver" in window)) return;
    var s = document.createElement("div");
    s.setAttribute("aria-hidden", "true");
    s.style.cssText = "position:absolute;top:0;left:0;width:1px;height:12px;pointer-events:none";
    document.body.prepend(s);
    new IntersectionObserver(function (e) { header.classList.toggle("is-scrolled", !e[0].isIntersecting); }).observe(s);
  })();

  /* ---------- Scroll reveals ----------
     Nothing is hidden in CSS: content renders fully with JS off. Each item plays one Web Animation
     as it enters the viewport (fill: backwards), and a 2.6 s safety net finishes any still running. */
  var running = [];
  function rise(el, delay, dist) {
    if (!el.animate) return;
    running.push(el.animate(
      [{ opacity: 0, transform: "translateY(" + (dist || 26) + "px)" }, { opacity: 1, transform: "none" }],
      { duration: 900, delay: delay || 0, easing: "cubic-bezier(.22,.8,.24,1)", fill: "backwards" }
    ));
  }
  if (!reduce && "IntersectionObserver" in window && Element.prototype.animate) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); rise(e.target, parseFloat(e.target.getAttribute("data-reveal")) || 0); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) rise(el, parseFloat(el.getAttribute("data-reveal")) || 0);
      else io.observe(el);
    });
    setTimeout(function () {
      running.forEach(function (a) { if (a.playState === "running" || a.playState === "pending") a.finish(); });
    }, 2600);
  }

  /* ---------- Hero card stack: gentle pointer parallax on desktop ---------- */
  (function () {
    var hero = document.querySelector(".hero");
    var stack = document.querySelector(".hero-stack");
    if (!hero || !stack || reduce || !window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1025px)").matches) return;
    var raf = 0, px = 0, py = 0;
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width - 0.5) * 2;
      py = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        stack.style.setProperty("--px", px.toFixed(3));
        stack.style.setProperty("--py", py.toFixed(3));
      });
    });
    hero.addEventListener("pointerleave", function () { stack.style.setProperty("--px", "0"); stack.style.setProperty("--py", "0"); });
  })();

  /* ---------- Treatment tiles: rise in one by one, open slowly in place ---------- */
  (function () {
    var wrap = document.querySelector("[data-tiles]");
    if (!wrap) return;
    var tiles = [].slice.call(wrap.querySelectorAll(".tile"));

    if (!reduce && "IntersectionObserver" in window && Element.prototype.animate) {
      var seen = false;
      var tio = new IntersectionObserver(function (en) {
        if (seen || !en[0].isIntersecting) return;
        seen = true; tio.disconnect();
        tiles.forEach(function (t, i) { rise(t, i * 230, 34); });
        setTimeout(function () { running.forEach(function (a) { if (a.playState === "running") a.finish(); }); }, 2600 + tiles.length * 230);
      }, { threshold: 0.12 });
      var r = wrap.getBoundingClientRect();
      if (!(r.top < window.innerHeight && r.bottom > 0)) tio.observe(wrap);
    }

    function setOpen(tile, open) {
      tile.classList.toggle("is-open", open);
      tile.querySelector(".tile-head").setAttribute("aria-expanded", open ? "true" : "false");
    }
    tiles.forEach(function (tile) {
      tile.querySelector(".tile-head").addEventListener("click", function () {
        var open = !tile.classList.contains("is-open");
        tiles.forEach(function (t) { if (t !== tile) setOpen(t, false); });
        setOpen(tile, open);
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var openTile = wrap.querySelector(".tile.is-open");
      if (openTile) { setOpen(openTile, false); openTile.querySelector(".tile-head").focus(); }
    });
  })();

  /* ---------- Hours: today highlighted + live Open now / Closed badge (clinic time, Asia/Kolkata) ---------- */
  var SESSIONS = [[570, 750], [900, 1200]]; // 9:30 to 12:30, 15:00 to 20:00, Monday to Saturday
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function clinicNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday);
      return { day: wd, min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10), y: +o.year, m: +o.month, d: +o.day };
    } catch (err) {
      var n = new Date();
      return { day: n.getDay(), min: n.getHours() * 60 + n.getMinutes(), y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
    }
  }
  function fmt(m) {
    var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return h + ":" + (mm < 10 ? "0" : "") + mm + " " + ap;
  }
  (function () {
    var now = clinicNow();
    var row = document.querySelector('.hours-table tr[data-day="' + now.day + '"]');
    if (row) row.classList.add("is-today");
    var open = false, text = "";
    if (now.day !== 0) {
      for (var i = 0; i < SESSIONS.length; i++) {
        if (now.min >= SESSIONS[i][0] && now.min < SESSIONS[i][1]) { open = true; text = "Open now · until " + fmt(SESSIONS[i][1]); break; }
      }
      if (!open) {
        if (now.min < SESSIONS[0][0]) text = "Closed now · opens " + fmt(SESSIONS[0][0]);
        else if (now.min < SESSIONS[1][0]) text = "Closed now · opens " + fmt(SESSIONS[1][0]);
      }
    }
    if (!open && !text) {
      var next = (now.day + 1) % 7; if (next === 0) next = 1;
      text = "Closed now · opens " + (next === (now.day + 1) % 7 ? "tomorrow" : DAYS[next]) + " " + fmt(SESSIONS[0][0]);
    }
    document.querySelectorAll("[data-status]").forEach(function (b) {
      b.textContent = text;
      b.classList.add(open ? "is-open" : "is-closed");
    });
  })();

  /* ---------- 3-step booking widget: builds a wa.me link only, sends nothing ---------- */
  (function () {
    var form = document.getElementById("booker");
    if (!form) return;
    var steps = [].slice.call(form.querySelectorAll(".step"));
    var prog = [].slice.call(form.querySelectorAll(".booker-progress li"));
    var daysBox = document.getElementById("days");
    var go = document.getElementById("wa-go");
    var summary = document.getElementById("b-summary");
    var cur = 0;

    // Next 14 days in clinic time; Sundays disabled.
    var now = clinicNow();
    var base = new Date(Date.UTC(now.y, now.m - 1, now.d));
    var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var html = "", firstOpen = -1;
    for (var i = 0; i < 14; i++) {
      var d = new Date(base.getTime() + i * 864e5);
      var wd = d.getUTCDay();
      var label = DAYS[wd] + " " + d.getUTCDate() + " " + MON[d.getUTCMonth()];
      var closedToday = i === 0 && now.min >= SESSIONS[1][1];
      var dis = wd === 0 || closedToday;
      if (!dis && firstOpen < 0) firstOpen = i;
      html += '<label class="day"><input type="radio" name="day" value="' + label + '"' + (dis ? " disabled" : "") + (i === firstOpen && !dis ? " checked" : "") +
        '><span>' + (i === 0 ? "Today" : DAYS[wd].slice(0, 3)) + "<b>" + d.getUTCDate() + "</b>" + MON[d.getUTCMonth()] + "</span></label>";
    }
    daysBox.innerHTML = html;

    function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ""; }
    function message() {
      var lines = ["Hello, I'd like to book an appointment at " + CLINIC + "."];
      lines.push("Treatment: " + val("treatment"));
      if (val("day")) lines.push("Day: " + val("day"));
      lines.push("Session: " + val("session"));
      var n = document.getElementById("b-name").value.trim();
      var p = document.getElementById("b-phone").value.trim();
      if (n) lines.push("Name: " + n);
      if (p) lines.push("Phone: " + p);
      return lines.join("\n");
    }
    function update() {
      var m = message();
      go.href = waHref(m);
      summary.textContent = m.split("\n").slice(1).join("\n");
    }
    function show(i) {
      cur = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach(function (s, n) { s.classList.toggle("is-active", n === cur); });
      prog.forEach(function (p, n) { p.classList.toggle("is-on", n <= cur); });
      update();
      if (!reduce && steps[cur].animate) steps[cur].animate([{ opacity: 0, transform: "translateX(18px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)" });
    }
    form.addEventListener("click", function (e) {
      if (e.target.closest("[data-next]")) show(cur + 1);
      else if (e.target.closest("[data-back]")) show(cur - 1);
    });
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    update();
  })();

  /* ---------- AI receptionist demo: scripted, offline, answers only from the clinic's own facts ---------- */
  (function () {
    var fab = document.getElementById("chat-fab");
    var panel = document.getElementById("chat-panel");
    var log = document.getElementById("chat-log");
    var formEl = document.getElementById("chat-form");
    var input = document.getElementById("chat-in");
    if (!fab || !panel) return;
    var HOURS = "Monday to Saturday: 9:30 AM to 12:30 PM and 3:00 PM to 8:00 PM.\nSunday closed.";
    var ANSWERS = [
      [/time|timing|hour|open|close|sunday|when/i, "Consultation hours:\n" + HOURS],
      [/where|address|location|map|direction|reach|station/i, "1st Floor, Trinity Complex, N.G. Road, Attavar, Mangaluru 575 004, near the railway station."],
      [/brace|ortho|align|crooked|straight|ceramic/i, "Yes. Orthodontics is led by Prof. (Dr.) U.S. Krishna Nayak, Consultant Orthodontist. The clinic offers pre-adjusted “straight wire” braces and ceramic braces."],
      [/doctor|dentist|who|krishna|nayak|qualif/i, "Prof. (Dr.) U.S. Krishna Nayak, B.D.S., M.D.S. (Ortho), MFDS RCPS (Glasgow), is Dean and Head of Orthodontics at A.B. Shetty Memorial Institute of Dental Sciences. The clinic was founded in 1960 by Dr. U.S. Mohandas Nayak."],
      [/phone|call|number|contact|whatsapp|email|mail/i, "Phone: +91 824 244 2640\nMobile and WhatsApp: +91 98452 42020\nEmail: dr_krishnanayak@yahoo.com"],
      [/book|appointment|visit|slot/i, "You can book with the three-step form on this page, or send a WhatsApp message to +91 98452 42020."],
      [/treat|speciality|specialty|service|implant|root|crown|bridge|whiten|child|kid|gum|cosmetic/i, "The clinic covers Orthodontics, Endodontics, Prosthodontics, Oral and Maxillofacial Surgery, Cosmetic Dentistry, Periodontics, Pedodontics and Oral Implantology."],
      [/x-?ray|steril|clean|hygien|equipment|chair/i, "The clinic has 6 programmed dental chairs in separate air-conditioned operatories, digital X-ray on site, and follows vacuum autoclaving, cold sterilization, glass bead and ultrasonic cleaning."]
    ];
    var FALLBACK = "I don't have that answer here. I'll pass this to the front desk: please send it on WhatsApp to +91 98452 42020 and the clinic will reply.";

    function add(text, who) {
      var m = document.createElement("div");
      m.className = "msg msg-" + who;
      m.textContent = text;
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
    }
    function ask(q) {
      q = q.trim(); if (!q) return;
      add(q, "user");
      var a = FALLBACK;
      for (var i = 0; i < ANSWERS.length; i++) if (ANSWERS[i][0].test(q)) { a = ANSWERS[i][1]; break; }
      setTimeout(function () { add(a, "bot"); }, reduce ? 0 : 450);
    }
    function toggle(open) {
      panel.hidden = !open;
      fab.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) input.focus();
    }
    fab.addEventListener("click", function () { toggle(panel.hidden); });
    document.getElementById("chat-x").addEventListener("click", function () { toggle(false); fab.focus(); });
    formEl.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); input.value = ""; });
    panel.querySelectorAll("[data-q]").forEach(function (b) { b.addEventListener("click", function () { ask(b.getAttribute("data-q")); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { toggle(false); fab.focus(); } });
  })();

  /* ---------- Specialities carousel (ported from the Aster sample) ----------
     Base is a CSS scroll-snap row (swipe and scroll work with no JS). JS adds previous/next, dots,
     Left/Right keys, mouse drag, and slow autoplay with Pause that never starts under reduced motion. */
  var root = document.querySelector("[data-carousel]");
  if (root) carousel(root);

  function carousel(root) {
    var track = root.querySelector(".car-track");
    var slides = [].slice.call(root.querySelectorAll(".slide"));
    var dots = [].slice.call(root.querySelectorAll(".car-dot"));
    var controls = root.querySelector(".car-controls");
    var toggle = root.querySelector(".car-toggle");
    var toggleLabel = toggle.querySelector(".car-toggle-label");
    var toggleIcon = toggle.querySelector("use");
    var status = root.querySelector(".car-status");
    var DELAY = 6500;
    var index = 0, timer = null, locked = false, lockTimer = 0, lockAt = 0, raf = 0;
    var playing = !reduce;
    var hovering = false, focused = false, inView = false;

    controls.hidden = false;
    var name = function (i) { return slides[i].getAttribute("aria-label"); };
    var padStart = function () { return parseFloat(getComputedStyle(track).scrollPaddingLeft) || parseFloat(getComputedStyle(track).paddingLeft) || 0; };
    var targetFor = function (i) { return track.scrollLeft + slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left - padStart(); };

    function mark(i) {
      index = i;
      dots.forEach(function (d, n) { if (n === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      slides.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
    }
    function announce() { status.textContent = "Showing " + name(index); }
    function go(i, byUser) {
      i = (i + slides.length) % slides.length;
      locked = true;
      clearTimeout(lockTimer);
      lockTimer = setTimeout(unlock, reduce ? 120 : 1600);
      lockAt = Math.max(0, Math.min(targetFor(i), track.scrollWidth - track.clientWidth));
      track.scrollTo({ left: lockAt, behavior: reduce ? "instant" : "smooth" });
      mark(i);
      if (byUser) { stop(); announce(); }
    }
    function unlock() {
      if (!locked) return;
      locked = false;
      clearTimeout(lockTimer);
      track.classList.remove("is-dragging");
      sync();
    }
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
      status.setAttribute("aria-live", timer ? "off" : "polite");
    }
    function setPlaying(on) {
      playing = on;
      toggleLabel.textContent = on ? "Pause" : "Play";
      toggleIcon.setAttribute("href", on ? "#i-pause" : "#i-play");
      update();
    }
    function stop() { if (playing) setPlaying(false); }

    toggle.addEventListener("click", function () { setPlaying(!playing); });
    root.querySelector(".car-prev").addEventListener("click", function () { go(index - 1, true); });
    root.querySelector(".car-next").addEventListener("click", function () { go(index + 1, true); });
    dots.forEach(function (d, n) { d.addEventListener("click", function () { go(n, true); }); });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(index + (e.key === "ArrowRight" ? 1 : -1), true); }
    });
    root.addEventListener("mouseenter", function () { hovering = true; update(); });
    root.addEventListener("mouseleave", function () { hovering = false; update(); });
    root.addEventListener("focusin", function () { focused = true; update(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { focused = false; update(); } });
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; update(); }, { threshold: 0.35 }).observe(root);

    var drag = null;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch" || e.button !== 0) return;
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
})();
