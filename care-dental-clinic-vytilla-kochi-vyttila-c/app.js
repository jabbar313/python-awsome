// Care Dental Clinic, Vyttila: concept preview by Tayhami Labs.
// Vanilla JS, no network calls. Nothing is sent from this page: booking and chat only build wa.me links.
(function () {
  var WA = "919567681423";
  var TEL = "+919567681423";
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  document.documentElement.classList.add("js");

  function wa(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); }

  // Fixed banner + header: keep the page offset equal to their real height (the banner wraps on phones).
  var topbar = document.querySelector(".topbar");
  function setTop() { document.documentElement.style.setProperty("--top", topbar.offsetHeight + "px"); }
  setTop();
  if ("ResizeObserver" in window) new ResizeObserver(setTop).observe(topbar);
  else window.addEventListener("resize", setTop);

  var header = document.querySelector(".site-header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Open now / Closed (clinic time, Asia/Kolkata) ----------
  // Monday to Saturday 10:00 AM to 8:00 PM. Sunday by appointment only.
  var OPEN = 10 * 60, CLOSE = 20 * 60;
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function clinicNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var get = function (t) { return (parts.filter(function (p) { return p.type === t; })[0] || {}).value; };
      var wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      var h = parseInt(get("hour"), 10) % 24, m = parseInt(get("minute"), 10);
      return { day: wd, mins: h * 60 + m };
    } catch (e) { var d = new Date(); return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() }; }
  }
  function status() {
    var n = clinicNow();
    if (n.day === 0) return { open: false, text: "Closed today · Sunday by appointment", short: "Sunday: by appointment", compact: "Closed today · by appointment" };
    if (n.mins >= OPEN && n.mins < CLOSE) return { open: true, text: "Open now · until 8 PM", short: "Open now", compact: "Open now · until 8 PM" };
    if (n.mins < OPEN) return { open: false, text: "Closed now · opens 10 AM today", short: "Opens 10 AM today", compact: "Closed now · opens 10 AM" };
    if (n.day === 6) return { open: false, text: "Closed now · opens Monday 10 AM", short: "Opens Monday 10 AM", compact: "Closed now · opens Mon" };
    return { open: false, text: "Closed now · opens 10 AM tomorrow", short: "Opens 10 AM tomorrow", compact: "Closed now · opens 10 AM" };
  }
  function paintStatus() {
    var s = status(), n = clinicNow();
    document.querySelectorAll("[data-status]").forEach(function (el) {
      el.classList.toggle("is-open", s.open);
      el.classList.toggle("is-closed", !s.open);
      var t = el.querySelector(".status-text");
      if (t) t.textContent = el.hasAttribute("data-compact") ? s.compact : s.text;
    });
    document.querySelectorAll("[data-status-short]").forEach(function (el) { el.textContent = s.short; });
    document.querySelectorAll(".hours-table tr").forEach(function (tr) {
      tr.classList.toggle("is-today", String(n.day) === tr.getAttribute("data-day"));
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  // ---------- Scroll reveal ----------
  // Nothing is hidden in CSS. Each item plays one Web Animation as it enters; a 2.6 s safety net finishes any still running.
  var running = [];
  if (!reduce.matches && "IntersectionObserver" in window && Element.prototype.animate) {
    var play = function (el, delay) {
      running.push(el.animate(
        [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }],
        { duration: 900, delay: delay, easing: "cubic-bezier(.22,.8,.24,1)", fill: "backwards" }
      ));
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); play(e.target, parseFloat(e.target.getAttribute("data-reveal")) || 0); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) play(el, parseFloat(el.getAttribute("data-reveal")) || 0);
      else io.observe(el);
    });
    // Treatment tiles rise in one by one (230 ms stagger) when the grid scrolls into view.
    var tilesWrap = document.querySelector(".tiles");
    if (tilesWrap) {
      var tio = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        tio.disconnect();
        [].forEach.call(tilesWrap.children, function (t, i) { play(t, i * 230); });
        setTimeout(finishAll, 2600);
      }, { rootMargin: "0px 0px -10% 0px" });
      tio.observe(tilesWrap);
    }
    setTimeout(finishAll, 2600);
  }
  function finishAll() {
    running.forEach(function (a) { if (a.playState === "running" || a.playState === "pending") a.finish(); });
  }

  // ---------- Slow-opening treatment tiles ----------
  // Without JS every panel is open (readable). With JS they start closed.
  // Phones (one column, up to 640 px): the tile opens in place in ~560 ms; one open at a time.
  // Wider screens: the tile is highlighted and its explanation slides in from the right in a side sheet (~540 ms),
  // so no tile is left at its closed height beside an open one. Close with the x, Esc or the dimmed backdrop.
  // The sheet shows the treatment's photo (the same one as its carousel slide, named in the tile's data-pic),
  // and its WhatsApp button is pinned to the bottom so it stays in view on short laptop screens.
  var tiles = [].slice.call(document.querySelectorAll(".tile"));
  var wide = window.matchMedia ? window.matchMedia("(min-width: 641px)") : { matches: true };
  var sheet, scrim, sheetTile = null, sheetTimer = 0;

  function setTile(tile, open) {
    tile.classList.toggle("is-open", open);
    var b = tile.querySelector(".tile-head");
    b.setAttribute("aria-expanded", open ? "true" : "false");
    var panel = tile.querySelector(".tile-panel");
    if (open) panel.removeAttribute("inert"); else panel.setAttribute("inert", "");
  }
  function markTile(tile, on) {
    tile.classList.toggle("is-active", on);
    tile.querySelector(".tile-head").setAttribute("aria-expanded", on ? "true" : "false");
  }

  function buildSheet() {
    scrim = document.createElement("div");
    scrim.className = "sheet-scrim";
    scrim.hidden = true;
    sheet = document.createElement("aside");
    sheet.className = "sheet";
    sheet.id = "tile-sheet";
    sheet.hidden = true;
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-labelledby", "sheet-title");
    sheet.innerHTML = '<div class="sheet-top"><p class="sheet-kicker">Treatment, explained</p>' +
      '<div class="sheet-head"><span class="sheet-ico" aria-hidden="true"></span><div><h2 class="sheet-title" id="sheet-title"></h2><p class="sheet-sub"></p></div></div>' +
      '<button type="button" class="sheet-x" aria-label="Close"><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button></div>' +
      '<div class="sheet-body"></div><div class="sheet-foot"></div>';
    document.body.appendChild(scrim);
    document.body.appendChild(sheet);
    scrim.addEventListener("click", closeSheet);
    sheet.querySelector(".sheet-x").addEventListener("click", closeSheet);
    // Keep Tab inside the open sheet.
    sheet.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = sheet.querySelectorAll("a[href], button");
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  function openSheet(tile) {
    clearTimeout(sheetTimer);
    if (sheetTile && sheetTile !== tile) markTile(sheetTile, false);
    sheetTile = tile;
    markTile(tile, true);
    sheet.querySelector(".sheet-ico").innerHTML = tile.querySelector(".tile-ico").innerHTML;
    sheet.querySelector(".sheet-title").textContent = tile.querySelector(".tile-title").textContent;
    sheet.querySelector(".sheet-sub").textContent = tile.querySelector(".tile-sub").textContent;
    var body = sheet.querySelector(".sheet-body"), foot = sheet.querySelector(".sheet-foot");
    body.innerHTML = "";
    foot.innerHTML = "";
    var pic = tile.getAttribute("data-pic");
    if (pic) {
      var size = (tile.getAttribute("data-pic-size") || "").split("x");
      var fig = document.createElement("figure");
      fig.className = "sheet-pic" + (pic.indexOf("/team/") > -1 ? " sheet-pic--doc" : "") + (pic.indexOf("kids") > -1 ? " sheet-pic--kids" : "");
      fig.innerHTML = '<picture><source type="image/webp"><img decoding="async"></picture>';
      fig.querySelector("source").srcset = pic + ".webp";
      var img = fig.querySelector("img");
      img.src = pic + ".jpg";
      img.width = +size[0] || 0;
      img.height = +size[1] || 0;
      img.alt = tile.getAttribute("data-pic-alt") || "";
      body.appendChild(fig);
    }
    [].forEach.call(tile.querySelector(".tile-inner").children, function (c) {
      (c.classList.contains("wa-link") ? foot : body).appendChild(c.cloneNode(true));
    });
    sheet.hidden = false;
    scrim.hidden = false;
    body.scrollTop = 0;
    void sheet.offsetWidth; // start the slide from off-screen
    fitPortrait();
    sheet.classList.add("is-open");
    scrim.classList.add("is-open");
    sheet.querySelector(".sheet-x").focus({ preventScroll: true });
  }
  // Portraits (all ten are cut the same way: hair at 6.7% of the height, chin above 68%) keep the whole head in view.
  // In a box tall enough they stay anchored to the top, with the orange headroom band; in a shorter box (long sheets on
  // short laptop windows) the crop slides down just enough to keep the face down to the chin.
  function fitPortrait() {
    var img = sheet.querySelector(".sheet-pic--doc img");
    if (!img) return;
    var w = img.clientWidth, h = img.clientHeight, nw = +img.getAttribute("width"), nh = +img.getAttribute("height");
    if (!w || !h || !nw || !nh) return;
    var H = w * nh / nw, off = Math.min(Math.max(0, H * 0.68 - h), H - h);
    img.style.objectPosition = "50% " + (H > h ? +(off / (H - h) * 100).toFixed(2) : 0) + "%";
  }
  window.addEventListener("resize", function () { if (sheetTile) fitPortrait(); });
  function closeSheet() {
    if (!sheetTile) return;
    var tile = sheetTile;
    sheetTile = null;
    markTile(tile, false);
    sheet.classList.remove("is-open");
    scrim.classList.remove("is-open");
    sheetTimer = setTimeout(function () { sheet.hidden = true; scrim.hidden = true; }, reduce.matches ? 20 : 580);
    tile.querySelector(".tile-head").focus({ preventScroll: true });
  }
  function setMode() {
    closeSheet();
    tiles.forEach(function (tile) {
      var head = tile.querySelector(".tile-head");
      setTile(tile, false);
      head.setAttribute("aria-controls", wide.matches ? "tile-sheet" : tile.querySelector(".tile-panel").id);
      if (wide.matches) head.setAttribute("aria-haspopup", "dialog"); else head.removeAttribute("aria-haspopup");
    });
  }

  if (tiles.length) {
    buildSheet();
    setMode();
    if (wide.addEventListener) wide.addEventListener("change", setMode);
    else if (wide.addListener) wide.addListener(setMode);
  }
  tiles.forEach(function (tile) {
    tile.querySelector(".tile-head").addEventListener("click", function () {
      if (wide.matches) { if (sheetTile === tile) closeSheet(); else openSheet(tile); return; }
      var open = !tile.classList.contains("is-open");
      tiles.forEach(function (t) { if (t !== tile && t.classList.contains("is-open")) setTile(t, false); });
      setTile(tile, open);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (sheetTile) { closeSheet(); return; }
    var open = document.querySelector(".tile.is-open");
    if (open) { setTile(open, false); open.querySelector(".tile-head").focus(); }
  });

  // ---------- Carousels (treatments + clinic strip) ----------
  // Base is a CSS scroll-snap row (swipe and scroll work with no JS). JS adds previous/next, dots,
  // Left/Right keys, mouse drag, and (treatments only) slow autoplay with Pause. Reduced motion: no autoplay.
  document.querySelectorAll("[data-carousel]").forEach(carousel);

  function carousel(root) {
    var track = root.querySelector(".car-track");
    var slides = [].slice.call(track.children);
    var dots = [].slice.call(root.querySelectorAll(".car-dot"));
    var controls = root.querySelector(".car-controls");
    var toggle = root.querySelector(".car-toggle");
    var status = root.querySelector(".car-status");
    var auto = root.hasAttribute("data-autoplay");
    var DELAY = 6500;
    var index = 0, timer = null, locked = false, lockTimer = 0, lockAt = 0, raf = 0;
    var playing = auto && !reduce.matches;
    var hovering = false, focused = false, inView = false;

    controls.hidden = false;
    root.classList.add("is-enhanced");

    // Slides sit off-screen sideways, where lazy images never load; load them once the row nears the viewport.
    var eager = function () { track.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = "eager"; }); };
    if ("IntersectionObserver" in window) {
      var near = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { near.disconnect(); eager(); } }, { rootMargin: "600px 0px" });
      near.observe(root);
    } else eager();

    var name = function (i) { return slides[i].getAttribute("aria-label"); };
    var padStart = function () { return parseFloat(getComputedStyle(track).paddingLeft) || 0; };
    var targetFor = function (i) { return track.scrollLeft + slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left - padStart(); };

    function mark(i) {
      index = i;
      dots.forEach(function (d, n) { if (n === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      slides.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
      root.setAttribute("data-index", String(i));
    }
    function announce() { status.textContent = "Showing " + name(index) + ", " + (index + 1) + " of " + slides.length; }

    function go(i, byUser) {
      i = (i + slides.length) % slides.length;
      var instant = reduce.matches;
      locked = true;
      clearTimeout(lockTimer);
      lockTimer = setTimeout(unlock, instant ? 120 : 1400);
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

    function update() {
      if (!toggle) return;
      var run = playing && !hovering && !focused && inView && !document.hidden;
      if (run && !timer) timer = setInterval(function () { go(index + 1, false); }, DELAY);
      if (!run && timer) { clearInterval(timer); timer = null; }
    }
    function setPlaying(on) {
      if (!toggle) return;
      playing = on;
      toggle.querySelector(".car-toggle-label").textContent = on ? "Pause" : "Play";
      toggle.querySelector("use").setAttribute("href", on ? "#i-pause" : "#i-play");
      toggle.setAttribute("aria-label", on ? "Pause automatic slides" : "Play automatic slides");
      update();
    }
    function stop() { if (playing) setPlaying(false); }

    if (toggle) toggle.addEventListener("click", function () { setPlaying(!playing); });
    root.querySelector(".car-prev").addEventListener("click", function () { go(index - 1, true); });
    root.querySelector(".car-next").addEventListener("click", function () { go(index + 1, true); });
    dots.forEach(function (d, n) { d.addEventListener("click", function () { go(n, true); }); });
    root.addEventListener("keydown", function (e) {
      if (e.target.closest("input, textarea")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(index + (e.key === "ArrowRight" ? 1 : -1), true); }
    });
    root.addEventListener("mouseenter", function () { hovering = true; update(); });
    root.addEventListener("mouseleave", function () { hovering = false; update(); });
    root.addEventListener("focusin", function () { focused = true; update(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { focused = false; update(); } });
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; update(); }, { threshold: 0.35 }).observe(root);
    }

    // Mouse or pen drag swipes one slide; touch keeps native scroll-snap swiping.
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
    track.addEventListener("click", function (e) { if (track.classList.contains("is-dragging")) e.preventDefault(); }, true);

    mark(0);
    setPlaying(playing);
  }

  // ---------- 3-step booking widget (builds a wa.me link, sends nothing) ----------
  var form = document.getElementById("booker");
  if (form) {
    var steps = [].slice.call(form.querySelectorAll(".step"));
    var pills = [].slice.call(form.querySelectorAll(".booker-steps li"));
    var daysBox = document.getElementById("days");
    var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var base = new Date();
    var html = "";
    for (var i = 0; i < 12; i++) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      var label = DAYS[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()];
      var sun = d.getDay() === 0;
      var top = i === 0 ? "Today" : i === 1 ? "Tomorrow" : DAYS[d.getDay()].slice(0, 3);
      html += '<label class="day"><input type="radio" name="day" value="' + label + (sun ? " (Sunday, by appointment)" : "") + '"' + (i === 0 ? " checked" : "") + '><span>' + top + "<b>" + d.getDate() + "</b>" + MON[d.getMonth()] + (sun ? "<small>on request</small>" : "") + "</span></label>";
    }
    daysBox.innerHTML = html;

    var val = function (n) { var el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ""; };
    function show(n) {
      steps.forEach(function (s) { s.classList.toggle("is-active", s.getAttribute("data-step") === String(n)); });
      pills.forEach(function (p, k) { p.classList.toggle("is-on", k < n); });
      if (n === 3) build();
    }
    function build() {
      var name = document.getElementById("b-name").value.trim();
      var phone = document.getElementById("b-phone").value.trim();
      var lines = ["Hello Care Dental Clinic, I'd like to book an appointment.", "Treatment: " + val("treatment"), "Day: " + val("day"), "Time: " + val("session")];
      if (name) lines.push("Name: " + name);
      if (phone) lines.push("Phone: " + phone);
      document.getElementById("wa-go").href = wa(lines.join("\n"));
      document.getElementById("b-summary").textContent = lines.slice(1).join("\n");
    }
    form.addEventListener("click", function (e) {
      var cur = parseInt(form.querySelector(".step.is-active").getAttribute("data-step"), 10);
      if (e.target.closest("[data-next]")) show(Math.min(3, cur + 1));
      if (e.target.closest("[data-back]")) show(Math.max(1, cur - 1));
    });
    form.addEventListener("input", build);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  // ---------- AI receptionist demo (scripted, offline, facts only) ----------
  var fab = document.getElementById("chat-fab"), panel = document.getElementById("chat-panel");
  var log = document.getElementById("chat-log"), input = document.getElementById("chat-in");
  var greeted = false;
  var chatBox = document.getElementById("chat"), heroGrid = document.querySelector(".hero-grid"), tuckRaf = 0;
  var A = {
    hours: "The clinic is open Monday to Saturday, 10:00 AM to 8:00 PM. Sunday is by appointment only, so please contact the clinic in advance.",
    where: "Care Dental Clinic is on Kaniyampuzha Road, Vyttila Hub, near SBI ATM, Vyttila, Kochi, Kerala 682019. Look for the orange clinic sign at street level.",
    phone: "You can call +91 95676 81423 or +91 98474 01342, or WhatsApp +91 95676 81423. Email: info@caredentalclinickochi.com",
    aligners: "Yes. Care Dental Clinic is a Certified Invisalign Provider and a Certified Illusion Aligner Provider. Traditional braces are offered too. Dr. Rohit B is the orthodontist, and Dr. Swetha Binoy is a Certified Invisalign Provider.",
    implants: "Dental implants are done at the clinic. Dr. Manu Johns is the Prosthodontist and Implantologist.",
    rootcanal: "Root canal treatment is done with advanced rotary endodontics. Dr. Ashna Beegam is the endodontist.",
    kids: "Yes, children are welcome. Dr. Malini V (Pediatric Dentist) and Dr. Sreelakshmi (Pedodontist) look after children, and there is a kids play area.",
    gums: "Gum problems are treated with minimally invasive laser technology. Dr. Neethu Mary is the Periodontist and Laser Specialist.",
    surgery: "Oral surgery covers wisdom tooth removal, minor jaw surgery and bone grafting, under strict sterilisation. Dr. Mohamed Azharudeen S A is the Oral and Maxillofacial Surgeon.",
    cosmetic: "Cosmetic options include teeth whitening, veneers, bonding and aesthetic contouring, plus full smile makeovers. Dr. Mohammed Sajadh is the Aesthetic Specialist.",
    doctors: "The team has ten dentists: Dr. Binoy K P (Chief Dental Surgeon), Dr. Swetha Binoy, Dr. Rohit B, Dr. Ashna Beegam, Dr. Malini V, Dr. Sreelakshmi, Dr. Mohamed Azharudeen S A, Dr. Neethu Mary, Dr. Mohammed Sajadh and Dr. Manu Johns.",
    treatments: "Treatments: general dentistry, cosmetic dentistry, dental implants, orthodontics and aligners, root canal treatment, pediatric dentistry, periodontal and laser treatment, oral surgery and smile makeovers.",
    book: "The quickest way is WhatsApp: tap the WhatsApp button, or use the booking form on this page. The clinic team confirms your date and time.",
    fees: "Fees depend on your treatment plan, so the clinic shares them after a consultation. You can ask on WhatsApp: +91 95676 81423.",
    sunday: "Sunday appointments are available on request. Please contact the clinic in advance on +91 95676 81423.",
    hello: "Hello! I can help with timings, location, treatments, doctors and booking. What would you like to know?"
  };
  var RULES = [
    [/\b(pric\w*|costs?|costly|fees?|charges?|how much|rates?|expensive|afford\w*)\b/i, "fees"],
    [/sunday/i, "sunday"],
    [/(time|timing|hour|open|close|when)/i, "hours"],
    [/(where|address|location|direction|map|reach|vyttila hub)/i, "where"],
    [/(phone|call|number|contact|email|mail)/i, "phone"],
    [/(invisalign|aligner|brace|ortho|straight|crooked)/i, "aligners"],
    [/(implant|missing)/i, "implants"],
    [/(root canal|rct|endo)/i, "rootcanal"],
    [/(child|kid|son|daughter|baby|pediatric|paediatric)/i, "kids"],
    [/(gum|bleed|laser|perio)/i, "gums"],
    [/(wisdom|extract|surgery|surgeon)/i, "surgery"],
    [/(whiten|veneer|cosmetic|makeover|smile design)/i, "cosmetic"],
    [/(doctor|dentist|team|who)/i, "doctors"],
    [/(treatment|service|offer)/i, "treatments"],
    [/(book|appointment|slot|visit)/i, "book"],
    [/^(hi|hello|hey|namaste)\b/i, "hello"]
  ];
  function say(text, who) {
    var m = document.createElement("div");
    m.className = "msg msg--" + who;
    m.textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function answer(q) {
    for (var k = 0; k < RULES.length; k++) if (RULES[k][0].test(q)) return A[RULES[k][1]];
    return null;
  }
  function ask(q) {
    q = q.trim();
    if (!q) return;
    say(q, "me");
    setTimeout(function () {
      var a = answer(q);
      if (a) { say(a, "bot"); return; }
      var m = say("I'll pass this to the front desk. For a quick answer, message the clinic on WhatsApp: ", "bot");
      var link = document.createElement("a");
      link.href = wa("Hello Care Dental Clinic, " + q);
      link.target = "_blank"; link.rel = "noopener";
      link.textContent = "open WhatsApp";
      m.appendChild(link);
    }, 450);
  }
  if (fab) {
    fab.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      fab.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && !greeted) { greeted = true; say(A.hello, "bot"); }
      if (open) input.focus();
      tuck();
    });
    document.getElementById("chat-x").addEventListener("click", function () { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); fab.focus(); tuck(); });
    document.getElementById("chat-form").addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); input.value = ""; });
    document.getElementById("chat-quick").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) ask(b.getAttribute("data-q")); });

    // Keep the chat button off the hero. While its spot (bottom right) would overlap the hero's content, it is tucked
    // below the screen; once the hero has scrolled above it, it slides in. This stops it covering the "Open now" card
    // and hero text on laptop windows (1440x790, 1366x768, 1280x800, 1024x768) and on phones. An open chat never tucks.
    window.addEventListener("scroll", queueTuck, { passive: true });
    window.addEventListener("resize", queueTuck);
    if ("ResizeObserver" in window && heroGrid) new ResizeObserver(queueTuck).observe(heroGrid);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(tuck);
    tuck();
  }
  function tuck() {
    tuckRaf = 0;
    if (!chatBox || !heroGrid) return;
    var fabTop = window.innerHeight - (parseFloat(getComputedStyle(chatBox).bottom) || 0) - fab.offsetHeight - 24;
    chatBox.classList.toggle("is-tucked", panel.hidden && heroGrid.getBoundingClientRect().bottom > fabTop);
  }
  function queueTuck() { if (!tuckRaf) tuckRaf = requestAnimationFrame(tuck); }
})();
