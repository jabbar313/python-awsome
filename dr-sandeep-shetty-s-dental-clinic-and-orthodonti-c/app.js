// Dr. Sandeep Shetty's Dental Clinic and Orthodontic Centre: concept preview by Tayhami Labs.
// Vanilla JS, no network calls, nothing is sent anywhere. Every link already works without JS.
(function () {
  var WA_NUMBER = "917411133575"; // the WhatsApp number on the clinic's current website
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var waLink = function (text) { return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text); };

  $$("a.wa-link[data-wa]").forEach(function (a) { a.href = waLink(a.getAttribute("data-wa")); });

  // Header edge once the page scrolls.
  var header = $(".site-header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- scroll reveals: one Web Animation per element, nothing hidden in CSS, 2.6 s safety net ----------
  var running = [];
  var canAnimate = !reduce.matches && "IntersectionObserver" in window && Element.prototype.animate;
  function reveal(el, delay, dist) {
    running.push(el.animate(
      [{ opacity: 0, transform: "translateY(" + (dist || 24) + "px)" }, { opacity: 1, transform: "none" }],
      { duration: 820, delay: delay || 0, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }
    ));
  }
  function inView(el) { var r = el.getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; }
  if (canAnimate) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        reveal(e.target, parseFloat(e.target.getAttribute("data-reveal")) || 0);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    $$("[data-reveal]").forEach(function (el) {
      if (inView(el)) reveal(el, parseFloat(el.getAttribute("data-reveal")) || 0); else io.observe(el);
    });
    // Treatment tiles rise in one by one (220 ms stagger) when the grid enters view.
    var grid = $("[data-tiles]");
    if (grid) {
      var tio = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        tio.disconnect();
        $$(".tile", grid).forEach(function (t, i) { reveal(t, Math.min(i, 11) * 220, 30); });
        setTimeout(finishAll, 2600 + 11 * 220);
      }, { rootMargin: "0px 0px -10% 0px" });
      tio.observe(grid);
    }
    setTimeout(finishAll, 2600);
  }
  function finishAll() {
    running.forEach(function (a) { if (a.playState === "running" || a.playState === "pending") a.finish(); });
  }

  // ---------- treatments carousel (Aster pattern): scroll-snap base + buttons, dots, keys, drag, slow autoplay ----------
  var root = $("[data-carousel]");
  if (root) carousel(root);
  function carousel(root) {
    var track = $(".car-track", root);
    var slides = $$(".slide", root);
    var dots = $$(".car-dot", root);
    var toggle = $(".car-toggle", root);
    var toggleLabel = $(".car-toggle-label", toggle);
    var toggleIcon = $("use", toggle);
    var status = $(".car-status", root);
    var DELAY = 6500;
    var index = 0, timer = null, locked = false, lockTimer = 0, lockAt = 0, raf = 0;
    var playing = !reduce.matches, hovering = false, focused = false, visible = true;

    $(".car-controls", root).hidden = false;
    root.classList.add("is-enhanced");
    var name = function (i) { return slides[i].getAttribute("aria-label"); };
    var padStart = function () { return parseFloat(getComputedStyle(track).paddingLeft) || 0; };
    var targetFor = function (i) { return track.scrollLeft + slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left - padStart(); };

    function mark(i) {
      index = i;
      dots.forEach(function (d, n) { if (n === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      slides.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
      root.setAttribute("data-index", String(i));
    }
    function announce() { status.textContent = "Showing " + name(index); }
    function go(i, byUser) {
      i = (i + slides.length) % slides.length;
      var instant = reduce.matches;
      locked = true;
      clearTimeout(lockTimer);
      lockTimer = setTimeout(unlock, instant ? 120 : 1500);
      lockAt = Math.max(0, Math.min(targetFor(i), track.scrollWidth - track.clientWidth));
      track.scrollTo({ left: lockAt, behavior: instant ? "instant" : "smooth" });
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
      var run = playing && !hovering && !focused && visible && !document.hidden;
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
    $(".car-prev", root).addEventListener("click", function () { go(index - 1, true); });
    $(".car-next", root).addEventListener("click", function () { go(index + 1, true); });
    dots.forEach(function (d, n) { d.addEventListener("click", function () { go(n, true); }); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(index + (e.key === "ArrowRight" ? 1 : -1), true); }
    });
    track.addEventListener("mouseenter", function () { hovering = true; update(); });
    track.addEventListener("mouseleave", function () { hovering = false; update(); });
    root.addEventListener("focusin", function (e) { if (track.contains(e.target) || e.target.closest(".car-controls")) { focused = true; update(); } });
    root.addEventListener("focusout", function (e) { if (!e.relatedTarget || !root.contains(e.relatedTarget)) { focused = false; update(); } });
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; update(); }, { threshold: 0.35 }).observe(track);
    }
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

  // ---------- slow-opening treatment tiles: one open at a time, 520 ms, Close and Esc work anytime ----------
  var tiles = $$("[data-tile]");
  function setTile(tile, open) {
    tile.classList.toggle("is-open", open);
    $(".tile-btn", tile).setAttribute("aria-expanded", open ? "true" : "false");
  }
  tiles.forEach(function (tile) {
    setTile(tile, false);
    $(".tile-btn", tile).addEventListener("click", function () {
      var open = !tile.classList.contains("is-open");
      tiles.forEach(function (t) { if (t !== tile) setTile(t, false); });
      setTile(tile, open);
    });
    $(".tile-close", tile).addEventListener("click", function () { setTile(tile, false); $(".tile-btn", tile).focus(); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var open = $(".tile.is-open");
    if (open) { setTile(open, false); $(".tile-btn", open).focus(); }
  });

  // ---------- clinic photo strip: buttons step one photo; the short clip plays only while on screen ----------
  var strip = $(".strip");
  if (strip) {
    var step = function (dir) {
      var shot = $(".shot", strip);
      var w = shot.getBoundingClientRect().width + parseFloat(getComputedStyle(strip).columnGap || 18);
      strip.scrollBy({ left: dir * w, behavior: reduce.matches ? "instant" : "smooth" });
    };
    $(".strip-prev").addEventListener("click", function () { step(-1); });
    $(".strip-next").addEventListener("click", function () { step(1); });
    var vid = $("video", strip);
    if (vid && !reduce.matches && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause();
      }, { threshold: 0.4 }).observe(vid);
    }
  }

  // ---------- hours: today highlighted + live open / closed badge (India time) ----------
  var OPEN = 10, CLOSE = 20;
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function istNow() {
    var d = new Date();
    var utc = d.getTime() + d.getTimezoneOffset() * 60000;
    return new Date(utc + 330 * 60000);
  }
  function fmt(h) { return (h > 12 ? h - 12 : h) + (h >= 12 ? " pm" : " am"); }
  function updateHours() {
    var now = istNow(), day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
    $$(".hours-table tr").forEach(function (tr) { tr.classList.toggle("is-today", Number(tr.getAttribute("data-day")) === day); });
    var open = day !== 0 && mins >= OPEN * 60 && mins < CLOSE * 60;
    var text;
    if (open) text = "Open now · until " + fmt(CLOSE);
    else {
      var next = day, later = !(day !== 0 && mins < OPEN * 60);
      if (later) { next = (day + 1) % 7; if (next === 0) next = 1; }
      var when = !later ? "today" : (next === (day + 1) % 7 ? "tomorrow" : DAYS[next]);
      text = "Closed now · opens " + when + " at " + fmt(OPEN);
    }
    $$("[data-open-badge]").forEach(function (b) {
      b.textContent = text;
      b.classList.toggle("is-open", open);
      b.classList.toggle("is-closed", !open);
    });
  }
  updateHours();
  setInterval(updateHours, 60000);

  // ---------- 3-step booking: builds a WhatsApp message, sends nothing ----------
  var form = $("#booker");
  if (form) {
    var daysBox = $("#b-days");
    var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var base = istNow(), html = "", added = 0;
    for (var i = 0; added < 6 && i < 10; i++) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      if (d.getDay() === 0) continue;
      if (i === 0 && base.getHours() >= CLOSE - 1) continue;
      var label = (i === 0 ? "Today" : i === 1 ? "Tomorrow" : SHORT[d.getDay()]) + " " + d.getDate() + " " + MONTHS[d.getMonth()];
      var value = DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()];
      html += '<label class="pill"><input type="radio" name="day" value="' + value + '"' + (added === 0 ? " checked" : "") + "><span>" + label + "</span></label>";
      added++;
    }
    daysBox.innerHTML = html;
    var summary = $("#b-summary"), send = $("#b-send");
    var val = function (n) { var el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ""; };
    var build = function () {
      var name = form.elements.name.value.trim().replace(/\s+/g, " ");
      var msg = "Hello, " + (name ? "this is " + name + ". " : "") + "I'd like to book " + val("topic") + " at your " + val("branch") + " clinic, on " + val("day") + ", in the " + val("slot") + ".";
      if (val("topic") === "something else" || val("topic") === "tooth pain") msg = msg.replace("I'd like to book " + val("topic"), "I'd like an appointment about " + val("topic"));
      summary.textContent = msg;
      send.href = waLink(msg);
    };
    form.addEventListener("change", build);
    form.addEventListener("input", build);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    build();
  }

  // ---------- AI receptionist demo: scripted, offline, answers only from the clinic's published facts ----------
  var log = $("#chat-log"), chatForm = $("#chat-form"), input = $("#chat-input");
  var ANSWERS = [
    { k: /(time|timing|hour|open|close|when|sunday|today)/, a: "Both clinics are open Monday to Saturday, 10 am to 8 pm. They are closed on Sunday." },
    { k: /(where|address|location|locat|direction|map|pandeshwar|bunts|hampankatta|branch|reach)/, a: "There are two clinics. Main clinic: Marian Paradise Plaza, 1st floor, Shop No. 106, Bunts Hostel Rd, near PSR Silk Sarees, Mangaluru 575003. Branch: 1st Floor, Gateway Complex, above More Supermarket, Pandeshwar, Mangaluru 575001." },
    { k: /(invisalign|aligner|brace|ortho|crooked|straight)/, a: "Yes. Dr. Sandeep Shetty leads orthodontics, with Invisalign-certified treatment planning. Fixed braces are offered too, when clinically preferred." },
    { k: /(book|appointment|slot|visit|consult)/, a: "You can WhatsApp the clinic on 074111 33575 or call 0824 411 3388. The booking card on this page prepares the WhatsApp message for you." },
    { k: /(cost|price|fee|charge|rate|how much|expens)/, a: "Costs depend on what the dentist finds at the examination. The team explains your options, the sequence of visits and the costs before treatment begins." },
    { k: /(pain|emergenc|swell|broken|hurt|injur|bleed)/, a: "For pain, swelling or an injury, please call 0824 411 3388 during clinic hours. The team will tell you what to do next." },
    { k: /(implant|missing|denture|bridge)/, a: "Yes, the clinic offers dental implants, bridges and dentures. Planning starts with an examination and X-rays." },
    { k: /(child|kid|son|daughter|baby|paediatric|pediatric)/, a: "Yes. Children are seen with friendly, gentle pacing, and check-ups, sealants and fillings are done with kids in mind." },
    { k: /(doctor|dentist|who|dr\.?|anjali|sandeep)/, a: "Dr. Sandeep Shetty is the lead clinician, in orthodontics and multi-specialty dentistry. Dr. Anjali Shetty is a clinician at the practice." },
    { k: /(root canal|rct|whiten|bond|filling|extract|check.?up|clean|laser|guard|surgery|wisdom)/, a: "Yes, that is on the clinic's list of treatments. Open it in the treatments section above for a plain explanation, or ask the team on WhatsApp." },
    { k: /(phone|number|call|contact|whatsapp|email)/, a: "Call 0824 411 3388, WhatsApp 074111 33575, or for the Pandeshwar branch call +91 99800 44933." },
    { k: /(hello|hi|hey|namaste)/, a: "Hello! Ask me about timings, the two locations, treatments or how to book." }
  ];
  var FALLBACK = "I can only answer from the clinic's published details. For anything else, the front desk can help: call 0824 411 3388 or WhatsApp 074111 33575.";
  function add(text, who) {
    var p = document.createElement("p");
    p.className = "msg " + who;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    if (!reduce.matches && p.animate) p.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" });
  }
  function ask(q) {
    q = String(q || "").trim();
    if (!q) return;
    add(q, "user");
    var low = q.toLowerCase(), hit = null;
    for (var i = 0; i < ANSWERS.length && !hit; i++) if (ANSWERS[i].k.test(low)) hit = ANSWERS[i].a;
    setTimeout(function () { add(hit || FALLBACK, "bot"); }, reduce.matches ? 0 : 380);
  }
  if (chatForm) {
    chatForm.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); input.value = ""; });
    $$("#chat-quick .q").forEach(function (b) { b.addEventListener("click", function () { ask(b.getAttribute("data-q")); }); });
  }
})();
