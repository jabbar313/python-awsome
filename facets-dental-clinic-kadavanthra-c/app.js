// Facets Dental, Kadavanthra · concept preview v4 by Tayhami Labs.
// Vanilla JS, no libraries, no network calls: nothing is sent anywhere from this page.
(function () {
  var WA = "919020160160";
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var waLink = function (text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); };

  // Sticky top bar height feeds the hero height and the anchor offset.
  var topbar = $("#topbar");
  function setTop() { document.documentElement.style.setProperty("--top-h", topbar.offsetHeight + "px"); }
  setTop();
  window.addEventListener("resize", setTop);

  var header = $(".site-header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Scroll reveals. Nothing is hidden in CSS: each item plays one Web Animation as it enters,
  // and a 2.6 s safety net finishes any still running. Tiles rise one by one, 220 ms apart.
  var canAnimate = !reduce.matches && "IntersectionObserver" in window && Element.prototype.animate;
  function rise(el, delay, dist, dur) {
    var a = el.animate(
      [{ opacity: 0, transform: "translateY(" + dist + "px)" }, { opacity: 1, transform: "none" }],
      { duration: dur, delay: delay, easing: "cubic-bezier(.22,.8,.24,1)", fill: "backwards" }
    );
    // Safety net: whatever is still animating 2.6 s after it was triggered is finished at once.
    setTimeout(function () { if (a.playState === "running" || a.playState === "pending") a.finish(); }, 2600);
  }
  if (canAnimate) {
    var inView = function (el) { var r = el.getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); rise(e.target, parseFloat(e.target.getAttribute("data-reveal")) || 0, 26, 900); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    $$("[data-reveal]").forEach(function (el) {
      if (inView(el)) rise(el, parseFloat(el.getAttribute("data-reveal")) || 0, 26, 900);
      else io.observe(el);
    });
    var tio = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      batch.sort(function (a, b) { return a.compareDocumentPosition(b) & 2 ? 1 : -1; });
      batch.forEach(function (el, i) { tio.unobserve(el); rise(el, i * 220, 34, 760); });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".tile").forEach(function (el) { tio.observe(el); });
  }

  // ---------- Slow-opening treatment tiles ----------
  var tiles = $$(".tile");
  function setTile(tile, open, focusBtn) {
    var btn = $(".tile-btn", tile);
    tile.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open && focusBtn) btn.focus({ preventScroll: true });
  }
  tiles.forEach(function (tile) {
    var btn = $(".tile-btn", tile);
    btn.addEventListener("click", function () { setTile(tile, !tile.classList.contains("is-open")); });
    $(".tile-close", tile).addEventListener("click", function () { setTile(tile, false, true); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var t = document.activeElement && document.activeElement.closest && document.activeElement.closest(".tile.is-open");
    if (t) setTile(t, false, true);
  });
  // Links from the quick picks and the slides open the matching tile once it is on screen.
  $$("[data-open]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var tile = document.getElementById(a.getAttribute("data-open"));
      if (!tile) return;
      e.preventDefault();
      tile.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
      setTimeout(function () { setTile(tile, true); $(".tile-btn", tile).focus({ preventScroll: true }); }, reduce.matches ? 0 : 650);
    });
  });

  // ---------- Hours: today highlighted + live open/closed badge (clinic time, Asia/Kolkata) ----------
  var OPEN = 10 * 60, CLOSE = 18 * 60;
  function kochiNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var get = function (t) { return (parts.filter(function (p) { return p.type === t; })[0] || {}).value; };
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      return { day: day, mins: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10) };
    } catch (err) { var d = new Date(); return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() }; }
  }
  function status() {
    var n = kochiNow();
    var row = $('.hours-table tr[data-day="' + n.day + '"]');
    $$(".hours-table tr").forEach(function (r) { r.classList.toggle("is-today", r === row); });
    var open = n.day >= 1 && n.day <= 6 && n.mins >= OPEN && n.mins < CLOSE;
    var text;
    if (open) text = "Open now · until 6 pm";
    else if (n.day >= 1 && n.day <= 6 && n.mins < OPEN) text = "Closed now · opens 10 am";
    else if (n.day === 6 || n.day === 0) text = n.day === 0 ? "Closed now · Sunday on request" : "Closed now · opens Mon 10 am";
    else text = "Closed now · opens 10 am tomorrow";
    $$("[data-status]").forEach(function (el) {
      el.textContent = text;
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
    });
  }
  status();
  setInterval(status, 60000);

  // ---------- Carousels (treatments with autoplay, centres without) ----------
  $$("[data-carousel]").forEach(carousel);
  function carousel(root) {
    var track = $(".car-track", root);
    var slides = $$(".slide", root);
    var dots = $$(".car-dot", root);
    var controls = $(".car-controls", root);
    var toggle = $(".car-toggle", root);
    var statusEl = $(".car-status", root);
    var auto = root.hasAttribute("data-autoplay");
    var DELAY = 6500;
    var index = 0, timer = null, locked = false, lockTimer = 0, lockAt = 0, raf = 0;
    var playing = auto && !reduce.matches;
    var hovering = false, focused = false, visible = true;
    controls.hidden = false;
    root.classList.add("is-enhanced");
    // Slides sit off to the side, where native lazy loading waits until a swipe reaches them: load them once the strip is near.
    var lazy = $$('img[loading="lazy"]', track);
    if (lazy.length && "IntersectionObserver" in window) {
      var lio = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        lazy.forEach(function (img) { img.loading = "eager"; });
        lio.disconnect();
      }, { rootMargin: "600px 0px" });
      lio.observe(root);
    }
    if (toggle && !auto) toggle.hidden = true;

    var pad = function () { return parseFloat(getComputedStyle(track).paddingLeft) || 0; };
    var targetFor = function (i) { return track.scrollLeft + slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left - pad(); };
    function mark(i) {
      index = i;
      dots.forEach(function (d, n) { if (n === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      slides.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
    }
    function announce() { statusEl.textContent = "Showing " + slides[index].getAttribute("aria-label"); }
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

    function update() {
      var run = playing && !hovering && !focused && visible && !document.hidden;
      if (run && !timer) timer = setInterval(function () { go(index + 1, false); }, DELAY);
      if (!run && timer) { clearInterval(timer); timer = null; }
    }
    function setPlaying(on) {
      playing = on;
      if (toggle) {
        $(".car-toggle-label", toggle).textContent = on ? "Pause" : "Play";
        $("use", toggle).setAttribute("href", on ? "#i-pause" : "#i-play");
      }
      update();
    }
    function stop() { if (playing) setPlaying(false); }
    if (toggle) toggle.addEventListener("click", function () { setPlaying(!playing); });
    $(".car-prev", root).addEventListener("click", function () { go(index - 1, true); });
    $(".car-next", root).addEventListener("click", function () { go(index + 1, true); });
    dots.forEach(function (d, n) { d.addEventListener("click", function () { go(n, true); }); });
    root.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest("input, textarea")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(index + (e.key === "ArrowRight" ? 1 : -1), true); }
    });
    root.addEventListener("mouseenter", function () { hovering = true; update(); });
    root.addEventListener("mouseleave", function () { hovering = false; update(); });
    root.addEventListener("focusin", function () { focused = true; update(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { focused = false; update(); } });
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; update(); }, { threshold: .35 }).observe(root);

    // Mouse or pen drag swipes one slide; touch keeps native scroll-snap.
    var drag = null;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch" || e.button !== 0 || e.target.closest("a, button")) return;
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
      if (moved) go(index + (Math.abs(dx) > 50 ? (dx < 0 ? 1 : -1) : 0), true);
    };
    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);
    mark(0);
    setPlaying(playing);
  }

  // ---------- 3-step booking widget: builds a wa.me link, sends nothing ----------
  var form = $("#booker");
  if (form) {
    var steps = $$(".bk-step", form), pills = $$(".bk-steps li", form);
    var daysBox = $("#bk-days"), send = $("#bk-send"), summary = $("#bk-summary");
    var chosenDay = "";
    $$(".bk-next", form).forEach(function (b) { b.disabled = false; });
    function show(n) {
      steps.forEach(function (s) { s.hidden = s.getAttribute("data-step") !== String(n); });
      pills.forEach(function (p, i) { p.classList.toggle("is-on", i < n); });
      if (n === 3) build();
      var first = $('.bk-step[data-step="' + n + '"] input, .bk-step[data-step="' + n + '"] button.bk-day:not(:disabled)', form);
      if (first) first.focus({ preventScroll: true });
    }
    $$("[data-go]", form).forEach(function (b) { b.addEventListener("click", function () { show(parseInt(b.getAttribute("data-go"), 10)); }); });
    // Next 14 days; Sundays need a call, so they are not offered here.
    var names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var today = new Date(), firstOpen = null;
    for (var i = 1; i <= 14; i++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      var label = names[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()];
      var b = document.createElement("button");
      b.type = "button"; b.className = "bk-day"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
      b.setAttribute("data-value", label); b.setAttribute("aria-label", label + (d.getDay() === 0 ? ", Sunday, please call" : ""));
      b.innerHTML = "<small>" + names[d.getDay()] + "</small><b>" + d.getDate() + "</b>";
      if (d.getDay() === 0) b.disabled = true;
      else if (!firstOpen) firstOpen = b;
      daysBox.appendChild(b);
    }
    function pickDay(btn) {
      $$(".bk-day", daysBox).forEach(function (x) { x.setAttribute("aria-checked", x === btn ? "true" : "false"); });
      chosenDay = btn.getAttribute("data-value");
    }
    daysBox.addEventListener("click", function (e) { var btn = e.target.closest(".bk-day"); if (btn && !btn.disabled) pickDay(btn); });
    if (firstOpen) pickDay(firstOpen);
    function val(name) { var c = $('input[name="' + name + '"]:checked', form); return c ? c.value : ""; }
    function build() {
      var name = $("#bk-name").value.trim(), phone = $("#bk-phone").value.trim();
      var lines = ["Hello Facets Dental, I'd like to book an appointment at Kadavanthra.", "Treatment: " + val("bk-tx"), "Day: " + chosenDay, "Time: " + val("bk-time")];
      if (name) lines.push("Name: " + name);
      if (phone) lines.push("Phone: " + phone);
      summary.textContent = lines.slice(1).join("\n");
      send.href = waLink(lines.join("\n"));
    }
    ["#bk-name", "#bk-phone"].forEach(function (s) { $(s).addEventListener("input", build); });
    form.addEventListener("change", function () { if (!steps[2].hidden) build(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  // ---------- AI receptionist demo: scripted, offline, answers only from the clinic's facts ----------
  var log = $("#chat-log"), chatForm = $("#chat-form"), input = $("#chat-in");
  // Order matters: the first rule that matches answers. Fee questions come first so "How much does an implant cost?"
  // never gets a treatment "Yes". Facets' clinical policy: an estimate follows the first examination; no prices online.
  var FALLBACK = "I don't have that detail. I'll pass this to the front desk: please WhatsApp +91 90201 60160 and the team will reply.";
  var ANSWERS = [
    [/\b(cost|costs|costing|price|prices|pricing|fee|fees|charge|charges|charged|how much|rate|rates|emi|expense|expensive|afford|affordable)\b/i, "Fees depend on your treatment plan. After the first examination, Facets prepares an estimate for you to think over. For questions about payment options, please call 90201 60160."],
    [/time|timing|hour|open|close|when|sunday/i, "Kadavanthra is open Monday to Saturday, 10 am to 6 pm. For Sundays or evenings in Kochi City, please call first to confirm a session."],
    [/where|location|address|map|direction|reach|find/i, "Facets Dental is on Ponneth Temple Rd, opposite Ponneth Temple, near Giridhar Eye Care, Elamkulam, Kadavanthra, Kochi 682020. The Visit section has a Google Maps button."],
    [/implant|missing|crown|bridge|denture/i, "Yes. Facets offers dental implants, crowns, bridges and dentures. Dr. Hisham Ibrahim (Oral & Maxillofacial Surgeon / Implantologist) and Dr Sreeja Aravind MDS (Periodontics & Implantology) are on the team."],
    [/ortho|brace|align|straight/i, "Dr. Glodwin Antony is the orthodontist. Facets offers braces and clear aligners, including its own D4K Smile Aligner centre in Panampilly Nagar."],
    [/book|appoint|whatsapp|call|phone|number|contact/i, "You can WhatsApp +91 90201 60160 or call the Kadavanthra clinic on 86062 29997. The booking steps on this page write the message for you."],
    // Root canal is not on their treatment list, so it goes to the front desk instead of the team list.
    [/root canal|endodont/i, FALLBACK],
    [/doctor|dentist|seby|founder|team/i, "Facets was founded in 2010 by Dr. Seby Varghese, BDS, Aesthetic Dentist. The team includes Dr Sreeja Aravind MDS, Dr. Ann Mary Mathew, Dr. Hisham Ibrahim and Dr. Glodwin Antony."],
    [/smile|veneer|white|design|laminate|bond/i, "Facets offers smile analysis and digital smile design, veneers and laminates, composite bonding, whitening and smile brightening. The founder, Dr. Seby Varghese, is an Aesthetic Dentist."],
    [/kid|child|son|daughter/i, "Yes, there is a kids and teen clinic, including braces and facial growth correction. Facets suggests bringing children along with the rest of the family."],
    [/park|wifi|wi-fi|\bcards?\b|financ|\bpay/i, "The clinic lists ample car parking, Wi-Fi, easy financial options and all major credit cards. For details on payment options, please call 90201 60160."]
  ];
  function add(text, who) {
    var p = document.createElement("p");
    p.className = "msg " + (who === "me" ? "msg-me" : "msg-bot");
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add(q, "me");
    var a = FALLBACK;
    for (var i = 0; i < ANSWERS.length; i++) if (ANSWERS[i][0].test(q)) { a = ANSWERS[i][1]; break; }
    setTimeout(function () { add(a, "bot"); }, reduce.matches ? 0 : 420);
  }
  if (log && chatForm) {
    $$(".chat-quick button").forEach(function (b) { b.addEventListener("click", function () { ask(b.getAttribute("data-q")); }); });
    chatForm.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); input.value = ""; });
  }
})();
