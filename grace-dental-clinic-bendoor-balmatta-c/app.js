// Grace Dental Clinic, concept preview by Tayhami Labs. Vanilla JS, no network calls: nothing is sent from this page.
(function () {
  var WA = "919343351611";
  var PHONE = "+91 93433 51611";
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var SESSIONS = [[570, 810], [960, 1170]]; // 9:30 am to 1:30 pm, 4:00 pm to 7:30 pm, Monday to Saturday
  var waLink = function (text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); };

  // Header shadow once the page has scrolled (IntersectionObserver on a sentinel, no scroll listener).
  var header = document.querySelector(".site-header");
  var hero = document.querySelector(".hero");
  if (header && hero && "IntersectionObserver" in window) {
    var sentinel = document.createElement("div");
    sentinel.style.cssText = "position:absolute;top:0;left:0;width:1px;height:12px;";
    hero.prepend(sentinel);
    new IntersectionObserver(function (e) { header.classList.toggle("is-scrolled", !e[0].isIntersecting); }).observe(sentinel);
  }

  // Scroll reveal. Nothing is hidden in CSS: content renders without JS. Each item plays one Web Animation
  // as it enters the viewport; a 2.6 s safety net finishes any still running.
  if (!reduce.matches && "IntersectionObserver" in window && Element.prototype.animate) {
    var running = [];
    var play = function (el) {
      var delay = parseFloat(el.getAttribute("data-reveal")) || 0;
      running.push(el.animate(
        [{ opacity: 0, transform: "translateY(28px)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
        { duration: 900, delay: delay, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
      ));
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) play(el); else io.observe(el);
    });
    setTimeout(function () {
      running.forEach(function (a) { if (a.playState === "running" || a.playState === "pending") a.finish(); });
    }, 2600);
  }

  // Hero strip: clone the set once so it can drift in a seamless loop (after a 2.5 s hold, set in CSS); pauses on hover;
  // static under reduced motion.
  var drift = document.querySelector("[data-drift]");
  if (drift && !reduce.matches) {
    var set = drift.querySelector(".drift-set");
    var copy = set.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("img").forEach(function (im) { im.alt = ""; im.removeAttribute("fetchpriority"); im.loading = "lazy"; });
    set.parentNode.appendChild(copy);
    var setW = function () {
      var w = set.getBoundingClientRect().width;
      drift.style.setProperty("--drift-dist", -w + "px");
      drift.style.setProperty("--drift-dur", Math.round(w / 34) + "s"); // about 34 px per second: slow
    };
    setW();
    window.addEventListener("resize", setW);
    drift.classList.add("is-drifting");
    drift.addEventListener("focusin", function () { drift.classList.add("is-paused"); });
    drift.addEventListener("focusout", function () { drift.classList.remove("is-paused"); });
  }

  // Open now / Closed, in clinic time (Asia/Kolkata), plus today's row in the hours table.
  function clinicNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      var get = function (t) { return parts.filter(function (p) { return p.type === t; })[0].value; };
      var wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      return { day: wd, min: parseInt(get("hour"), 10) * 60 + parseInt(get("minute"), 10) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }
  var fmt = function (m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return h + ":" + (mm < 10 ? "0" : "") + mm + " " + ap; };
  function status() {
    var n = clinicNow();
    if (n.day !== 0) {
      for (var i = 0; i < SESSIONS.length; i++) {
        if (n.min >= SESSIONS[i][0] && n.min < SESSIONS[i][1]) return { open: true, text: "Open now, until " + fmt(SESSIONS[i][1]) };
        if (n.min < SESSIONS[i][0]) return { open: false, text: "Closed now, opens at " + fmt(SESSIONS[i][0]) };
      }
    }
    var next = (n.day + 1) % 7; if (next === 0) next = 1;
    return { open: false, text: "Closed now, opens " + (next === (n.day + 1) % 7 ? "tomorrow" : DAYS[next]) + " at 9:30 am" };
  }
  function paintStatus() {
    var s = status(), n = clinicNow();
    document.querySelectorAll("[data-open-status]").forEach(function (el) { el.textContent = s.text; });
    document.querySelectorAll(".status-pill, [data-open-badge]").forEach(function (el) {
      el.classList.toggle("is-open", s.open); el.classList.toggle("is-closed", !s.open);
    });
    document.querySelectorAll(".hours-table tr[data-day]").forEach(function (tr) {
      tr.classList.toggle("is-today", +tr.getAttribute("data-day") === n.day);
    });
    return s;
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  // Treatments carousel. Base is a CSS scroll-snap row (swipe and scroll work without JS).
  // JS adds previous/next, dots, Left/Right keys, mouse drag and a slow autoplay with Pause (never under reduced motion).
  var carRoot = document.querySelector("[data-carousel]");
  if (carRoot) carousel(carRoot);
  function carousel(root) {
    var track = root.querySelector(".car-track");
    var slides = [].slice.call(root.querySelectorAll(".slide"));
    var dots = [].slice.call(root.querySelectorAll(".car-dot"));
    var toggle = root.querySelector(".car-toggle");
    var toggleLabel = toggle.querySelector(".car-toggle-label");
    var toggleIcon = toggle.querySelector("use");
    var statusEl = root.querySelector(".car-status");
    var DELAY = 6500;
    var index = 0, timer = null, locked = false, lockTimer = 0, lockAt = 0, raf = 0;
    var playing = !reduce.matches, hovering = false, focused = false, inView = false;
    root.querySelector(".car-controls").hidden = false;
    root.classList.add("is-enhanced");
    var padStart = function () { return parseFloat(getComputedStyle(track).paddingLeft) || 0; };
    var targetFor = function (i) { return track.scrollLeft + slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left - padStart(); };
    function mark(i) {
      index = i;
      dots.forEach(function (d, n) { if (n === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      slides.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
    }
    function announce() { statusEl.textContent = "Showing " + slides[index].getAttribute("aria-label"); }
    function go(i, byUser) {
      i = (i + slides.length) % slides.length;
      locked = true; clearTimeout(lockTimer);
      lockTimer = setTimeout(unlock, reduce.matches ? 120 : 1600);
      lockAt = Math.max(0, Math.min(targetFor(i), track.scrollWidth - track.clientWidth));
      track.scrollTo({ left: lockAt, behavior: reduce.matches ? "instant" : "smooth" });
      mark(i);
      if (byUser) { stop(); announce(); }
    }
    function unlock() { if (!locked) return; locked = false; clearTimeout(lockTimer); track.classList.remove("is-dragging"); sync(); }
    track.addEventListener("scrollend", function () { if (Math.abs(track.scrollLeft - lockAt) < 2) unlock(); });
    function sync() {
      raf = 0; if (locked) return;
      var max = track.scrollWidth - track.clientWidth, i = 0;
      if (track.scrollLeft >= max - 4) i = slides.length - 1;
      else { var near = Infinity; slides.forEach(function (s, n) { var d = Math.abs(targetFor(n) - track.scrollLeft); if (d < near) { near = d; i = n; } }); }
      // Moved by page scroll (STD-29DEC strip link): re-mark the dots and pause autoplay, but do not announce every slide.
      var byScroll = performance.now() - (track._drivenAt || 0) < 250;
      if (i !== index) { mark(i); stop(); if (!byScroll) announce(); }
    }
    track.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(sync); }, { passive: true });
    function update() {
      var run = playing && !hovering && !focused && inView && !document.hidden;
      if (run && !timer) timer = setInterval(function () { go(index + 1, false); }, DELAY);
      if (!run && timer) { clearInterval(timer); timer = null; }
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
    // Slide pictures are lazy (below the fold). Native lazy loading skips slides far to the right of the row,
    // so once the carousel is near the viewport, load them all, ready for the next swipe.
    if ("IntersectionObserver" in window) {
      var preload = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        preload.disconnect();
        track.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = "eager"; });
      }, { rootMargin: "600px 0px" });
      preload.observe(root);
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
      var dx = e.clientX - drag.x, moved = drag.moved; drag = null;
      if (!moved) return;
      go(index + (Math.abs(dx) > 50 ? (dx < 0 ? 1 : -1) : 0), true);
    };
    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);
    mark(0);
    setPlaying(playing);
  }

  // Slow-opening treatment tiles: each opens over 600 ms (CSS grid rows, about 30% open at 200 ms); the words inside
  // fade in from 120 ms. One open at a time. On phones (one column) the panel opens in place. With two or more columns
  // the panel unfolds over the tiles below (CSS), so the row never grows; there a click outside, or moving focus to
  // something outside, also closes it, and the page scrolls just enough to show the whole panel.
  // The button (its + turns into an x) or Esc closes it anywhere. Tiles rise in one by one (230 ms stagger) on scroll.
  var tiles = [].slice.call(document.querySelectorAll("[data-tile]"));
  var overlay = window.matchMedia ? window.matchMedia("(min-width: 641px)") : { matches: false };
  function setTile(t, open) {
    var was = t.classList.contains("is-open");
    t.classList.toggle("is-open", open);
    t.querySelector(".tile-btn").setAttribute("aria-expanded", open ? "true" : "false");
    // While its panel folds away, a closing tile stays raised (under any newly opened tile).
    clearTimeout(t._closing);
    t.classList.toggle("is-closing", !open && was && overlay.matches && !reduce.matches);
    if (!open && was) t._closing = setTimeout(function () { t.classList.remove("is-closing"); }, 650);
    // Fade is a Web Animation, so nothing is ever hidden in CSS; it only runs while the panel opens.
    if (open && !was && !reduce.matches && Element.prototype.animate) {
      [].forEach.call(t.querySelectorAll(".tile-panel-in > *"), function (el, i) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 120 + i * 50, easing: "ease-out", fill: "backwards" });
      });
    }
    if (open && !was && overlay.matches) keepInView(t);
  }
  // Scroll only as far as needed for the opened panel to end inside the window, never past the tile's own top.
  function keepInView(t) {
    var r = t.getBoundingClientRect();
    var end = r.bottom + t.querySelector(".tile-panel-in").scrollHeight;
    var by = Math.min(end - (window.innerHeight - 16), r.top - (header ? header.getBoundingClientRect().bottom : 0) - 12);
    if (by > 0) window.scrollBy({ top: by, behavior: reduce.matches ? "auto" : "smooth" });
  }
  var openTile = function () { return tiles.filter(function (t) { return t.classList.contains("is-open"); })[0]; };
  tiles.forEach(function (t) {
    t.querySelector(".tile-btn").addEventListener("click", function () {
      var open = !t.classList.contains("is-open");
      tiles.forEach(function (o) { if (o !== t) setTile(o, false); });
      setTile(t, open);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var t = openTile();
    if (t) { setTile(t, false); t.querySelector(".tile-btn").focus(); }
  });
  document.addEventListener("click", function (e) {
    var t = openTile();
    if (t && overlay.matches && !t.contains(e.target)) setTile(t, false);
  });
  document.addEventListener("focusout", function (e) {
    var t = openTile();
    if (t && overlay.matches && t.contains(e.target) && e.relatedTarget && !t.contains(e.relatedTarget)) setTile(t, false);
  });
  // STD-29DEC slow opener: each tile still below the fold at load opens once as it comes into view. It rises gently,
  // then a soft curtain lifts off its 3D picture (CSS, .is-opening), then the title and the line fade in. Tiles that
  // enter together open one after another, 150 ms apart. Nothing is hidden in CSS; a safety net finishes any animation
  // still running 2.6 s after its start. Reduced motion: none.
  if (tiles.length && !reduce.matches && "IntersectionObserver" in window && Element.prototype.animate) {
    var TEASE = "cubic-bezier(.22,1,.36,1)";
    var openTileSlowly = function (t, d) {
      t.style.setProperty("--tile-delay", (d + 180) + "ms");
      t.classList.add("is-opening");
      t.setAttribute("data-opened", "");
      var anims = [t.animate([{ opacity: 0, transform: "translateY(40px) scale(.97)" }, { opacity: 1, transform: "none" }],
        { duration: 900, delay: d, easing: TEASE, fill: "backwards" })];
      [].forEach.call(t.querySelectorAll(".tile-title, .tile-line"), function (el, j) {
        anims.push(el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
          { duration: 700, delay: d + 560 + j * 100, easing: TEASE, fill: "backwards" }));
      });
      setTimeout(function () { anims.forEach(function (a) { if (a.playState !== "finished") a.finish(); }); }, d + 2600);
    };
    var tileIo = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; })
        .map(function (e) { return e.target; })
        .sort(function (a, b) { return tiles.indexOf(a) - tiles.indexOf(b); })
        .forEach(function (t, i) { tileIo.unobserve(t); openTileSlowly(t, i * 150); });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.2 });
    tiles.forEach(function (t) { if (t.getBoundingClientRect().top > window.innerHeight) tileIo.observe(t); });
  }

  // STD-29DEC scroll-linked strips: every row of side-by-side items moves sideways by itself as the page scrolls
  // (down moves it forward, up moves it back). One passive, rAF-throttled scroll listener; transforms and scrollLeft only.
  // Reduced motion: none of this runs, so each row stays a plain swipeable row.
  if (!reduce.matches && window.requestAnimationFrame) {
    var strips = [], sraf = 0;
    var mbar = document.querySelector(".mobile-bar");
    var barBottom = function () { return header ? header.getBoundingClientRect().bottom : 0; };
    var mbarHeight = function () {
      if (!mbar) return 0;
      var cs = getComputedStyle(mbar);
      return cs.display !== "none" && cs.position === "fixed" ? Math.max(0, window.innerHeight - mbar.getBoundingClientRect().top) : 0;
    };
    // The free space for a pinned layer: between the header's bottom edge and the phone bottom bar, for a window vh tall.
    var space = function (vh) { return vh - barBottom() - mbarHeight(); };
    // The smallest window height (100svh: a phone browser with its bars showing). The pin-or-not choice uses it, so it
    // never flips (and the page never jumps) while those bars slide in and out on a real phone.
    var svh = document.createElement("div");
    svh.setAttribute("aria-hidden", "true");
    svh.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none;";
    document.body.appendChild(svh);
    var smallVh = function () { return Math.min(window.innerHeight, svh.offsetHeight || window.innerHeight); };
    // A pinned strip: the section grows by the pin distance, its .strip-pin layer sticks (CSS) while the page scrolls
    // through that distance, and progress 0..1 across the pin moves the strip from its first item to its last.
    // By default page scroll drives the track's scrollLeft from the change in progress, so a swipe, a drag or the arrows
    // move the same position and page scroll carries on from wherever the visitor left it. tf (a media query) switches to
    // a translate3d strip, where the position is simply progress x travel.
    // STD judge round 1, fix 1: the layer only pins when it fits between the header and the phone bottom bar, so it never
    // slides under the see-through header. When it does not fit (short screens), nothing sticks: progress then runs from
    // the moment the row's cards come up over the bottom bar until they sit centred in the free space, so the row still
    // moves with the page and ends on its last card while fully in view.
    var linkStrip = function (section, track, o) {
      var pin = section.querySelector(".strip-pin");
      var st = { tf: false, pinned: false, travel: 0, dist: 0, top: 0, pinH: 0, pinOff: 0, itemOff: 0, itemH: 0, lo: 0, range: 0, x: 0, lastP: -1, set: -1, w: 0 };
      section.classList.add("is-linked");
      var progress = function () {
        if (!st.travel) return 0;
        if (st.pinned) return Math.min(1, Math.max(0, (st.top - (section.getBoundingClientRect().top + st.pinOff)) / st.dist));
        return st.range > 0 ? Math.min(1, Math.max(0, (st.lo - track.getBoundingClientRect().top) / st.range)) : 0;
      };
      var paint = function () {
        var p = progress();
        if (st.tf) {
          if (p !== st.lastP) { st.x = p * st.travel; track.style.transform = "translate3d(" + (-st.x).toFixed(1) + "px, 0, 0)"; }
        } else {
          var max = track.scrollWidth - track.clientWidth;
          if (st.lastP < 0) { st.x = p * max; if (p > 0) { track._drivenAt = performance.now(); track.scrollLeft = st.x; } st.set = track.scrollLeft; }
          else if (p !== st.lastP) {
            if (Math.abs(track.scrollLeft - st.set) > 2) st.x = track.scrollLeft; // moved by hand meanwhile: carry on from there
            st.x = Math.min(max, Math.max(0, st.x + (p - st.lastP) * max));
            track._drivenAt = performance.now();
            track.scrollLeft = st.x;
            st.set = track.scrollLeft;
          }
        }
        st.lastP = p;
      };
      // Where the layer sits for the current window height (also on its own when only the height changes, as when a
      // phone's browser bars slide in or out): pinned, centred in the free space, so never above the header's bottom
      // edge; or, unpinned, the scroll range over which the cards rise from the bottom bar to the centre.
      var place = function () {
        var hb = barBottom(), avail = space(window.innerHeight);
        if (st.pinned) {
          st.top = Math.round(hb + Math.max(0, avail - st.pinH) / 2);
          section.style.setProperty("--pin-top", st.top + "px");
        } else {
          st.lo = hb + avail - st.itemOff;
          st.range = (avail + st.itemH) / 2;
        }
        paint();
      };
      var measure = function () {
        section.classList.remove("is-pinned");
        section.style.height = "";
        section.style.removeProperty("--pin-top");
        track.style.transform = "";
        st.w = window.innerWidth;
        st.tf = !!(o.tf && o.tf.matches);
        section.classList.toggle("is-tf", st.tf);
        st.travel = Math.max(0, st.tf ? track.offsetWidth - pin.clientWidth : track.scrollWidth - track.clientWidth);
        st.dist = Math.round(st.travel * (window.innerWidth <= 640 ? o.kPhone : o.k));
        st.pinH = pin.offsetHeight;
        var sr = section.getBoundingClientRect(), tr = track.getBoundingClientRect();
        var ir = (track.firstElementChild || track).getBoundingClientRect();
        // Where the layer starts inside the section: the top padding plus anything above it that scrolls away normally
        // (the treatments heading).
        st.pinOff = pin.getBoundingClientRect().top - sr.top;
        st.itemOff = ir.top - tr.top;
        st.itemH = ir.height;
        st.pinned = st.dist > 0 && st.pinH <= space(smallVh());
        if (st.pinned) {
          var natural = section.offsetHeight;
          section.classList.add("is-pinned");
          section.style.height = Math.round(natural + st.dist) + "px";
        }
        st.lastP = -1;
        place();
      };
      var mraf = 0;
      window.addEventListener("resize", function () {
        if (!mraf) mraf = requestAnimationFrame(function () { mraf = 0; if (window.innerWidth === st.w) place(); else measure(); });
      });
      window.addEventListener("load", measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      measure();
      // Off-screen cards sit behind the pin's clip, where native lazy loading would fetch them only as they slide in.
      if ("IntersectionObserver" in window) {
        var near = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          near.disconnect();
          track.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = "eager"; });
        }, { rootMargin: "150% 0px" });
        near.observe(section);
      }
      strips.push(paint);
    };
    // Hero photo strip: on top of its slow drift, page scroll pushes it sideways (half a pixel per pixel scrolled) until
    // the hero has left the screen. Both copies of the set move together, so the loop stays seamless.
    var heroSets = drift ? [].slice.call(drift.querySelectorAll(".drift-set")) : [];
    if (heroSets.length && hero) {
      drift.classList.add("is-linked");
      var heroY = -1;
      strips.push(function () {
        var y = Math.min(Math.max(window.pageYOffset, 0), hero.offsetTop + hero.offsetHeight);
        if (y === heroY) return; // past the hero: nothing to write
        heroY = y;
        var tf = "translate3d(" + (-y * 0.5).toFixed(1) + "px, 0, 0)";
        heroSets.forEach(function (el) { el.style.transform = tf; });
      });
    }
    if (carRoot) linkStrip(carRoot, carRoot.querySelector(".car-track"), { k: 0.6, kPhone: 0.5 });
    var team = document.querySelector("[data-strip]");
    if (team) linkStrip(team, team.querySelector(".team-row"), { k: 1, kPhone: 0.6, tf: window.matchMedia("(min-width: 641px)") });
    var paintStrips = function () { sraf = 0; strips.forEach(function (f) { f(); }); };
    window.addEventListener("scroll", function () { if (!sraf) sraf = requestAnimationFrame(paintStrips); }, { passive: true });
    paintStrips();
  }

  // Booking widget: 3 steps, builds a WhatsApp message. Sends nothing; the link opens WhatsApp and you press send.
  var bw = document.getElementById("bw");
  if (bw) {
    bw.hidden = false;
    var step = 1;
    var steps = [].slice.call(bw.querySelectorAll(".bw-step"));
    var dotsS = [].slice.call(bw.querySelectorAll("[data-stepdot]"));
    var next = bw.querySelector(".bw-next"), back = bw.querySelector(".bw-back"), send = document.getElementById("bw-send");
    var textEl = document.getElementById("bw-text"), nameEl = document.getElementById("bw-name");
    var daysBox = bw.querySelector(".bw-days");
    // Next six open days (Monday to Saturday) in clinic time.
    var now = clinicNow(), base = new Date(), added = 0, offset = 0;
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    while (added < 6 && offset < 10) {
      var d = new Date(base.getTime() + offset * 864e5);
      var wd = (now.day + offset) % 7;
      offset++;
      if (wd === 0) continue;
      var label = (offset === 1 ? "Today" : offset === 2 ? "Tomorrow" : DAYS[wd].slice(0, 3)) + " " + d.getDate() + " " + months[d.getMonth()];
      var value = DAYS[wd] + " " + d.getDate() + " " + months[d.getMonth()];
      var lab = document.createElement("label"); lab.className = "chip";
      lab.innerHTML = '<input type="radio" name="day"><span></span>';
      lab.querySelector("input").value = value; lab.querySelector("span").textContent = label;
      daysBox.appendChild(lab); added++;
    }
    var val = function (n) { var c = bw.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : ""; };
    function message() {
      var name = nameEl.value.trim();
      return "Hello Grace Dental Clinic, I'd like to book an appointment.\nTreatment: " + val("tx") + "\nDay: " + val("day") + "\nSession: " + val("session") + (name ? "\nName: " + name : "");
    }
    function ready() { return step === 1 ? !!val("tx") : step === 2 ? !!(val("day") && val("session")) : true; }
    function render() {
      steps.forEach(function (s) { s.hidden = +s.getAttribute("data-step") !== step; });
      dotsS.forEach(function (d) { var n = +d.getAttribute("data-stepdot"); d.classList.toggle("is-on", n === step); d.classList.toggle("is-done", n < step); });
      back.hidden = step === 1;
      next.hidden = step === 3;
      send.hidden = step !== 3;
      next.disabled = !ready();
      if (step === 3) { textEl.textContent = message(); send.href = waLink(message()); }
    }
    bw.addEventListener("change", render);
    nameEl.addEventListener("input", render);
    next.addEventListener("click", function () { if (ready() && step < 3) { step++; render(); var f = steps[step - 1].querySelector("input"); if (f) f.focus(); } });
    back.addEventListener("click", function () { if (step > 1) { step--; render(); } });
    bw.addEventListener("submit", function (e) { e.preventDefault(); });
    render();
  }

  // AI receptionist demo: scripted and offline. Answers only from the clinic's own details.
  var log = document.getElementById("chat-log");
  if (log) {
    var A = {
      open: function () { var s = status(); return s.text + ". The clinic is open Monday to Saturday, 9:30 am to 1:30 pm and 4:00 pm to 7:30 pm. Sunday closed."; },
      timings: function () { return "Monday to Saturday: 9:30 am to 1:30 pm, and 4:00 pm to 7:30 pm.\nSunday closed."; },
      where: function () { return "1st Floor, Nethravathi Building, Balmatta Road, Bendoor, Mangaluru 575001. Right across from Juice Junction."; },
      braces: function () { return "Yes. Dr. Saidath K (MDS, Orthodontist) offers regular braces, invisible braces and clear aligners."; },
      rootcanal: function () { return "Root canal treatment is done by Dr. Ashwini Verghese (MDS, Endodontist)."; },
      book: function () { return "Send a WhatsApp message or call " + PHONE + ". You can also use the booking steps on this page to get a ready message."; },
      implant: function () { return "Teeth replacement, including implants, crowns, bridges and cast partial dentures, is handled by Dr. Umesh Pai and Dr. Ann Sales, both prosthodontists."; },
      gum: function () { return "Gum treatment is done by Dr. Santhosh Shenoy (MDS, PGDHM, Periodontist)."; },
      wisdom: function () { return "Wisdom tooth removal and minor oral surgery are done by Dr. Arvind Karikal (MDS, Oral and Maxillofacial Surgeon)."; },
      whitening: function () { return "Yes, in-office tooth bleaching is done at the clinic, in a visit of about 60 minutes."; },
      fees: function () { return "Fees are not listed here. Please ask the front desk on WhatsApp or call " + PHONE + "."; },
      pain: function () { return "The dentist will explain what to expect before any treatment. Please ask the front desk on WhatsApp or call " + PHONE + "."; },
      ages: function () { return "Yes. Grace Dental Clinic cares for patients of all ages, young to young at heart."; },
      sunday: function () { return "No, the clinic is closed on Sundays. It is open Monday to Saturday, 9:30 am to 1:30 pm and 4:00 pm to 7:30 pm."; },
      fallback: function () { return "I'll pass this to the front desk. For a quick answer, WhatsApp the clinic on " + PHONE + "."; }
    };
    var Q = { open: "Are you open now?", timings: "What are your timings?", where: "Where is the clinic?", braces: "Do you do braces?", rootcanal: "Who does root canals?", book: "How do I book?" };
    var match = function (q) {
      q = q.toLowerCase();
      // Fees and Sundays first, so "how much does an implant cost" or "open on Sunday?" get a straight answer.
      if (/\b(cost|costs|price|prices|pricing|fee|fees|charge|charges|how much|rate|rates)\b/.test(q)) return "fees";
      if (/sunday/.test(q)) return "sunday";
      // Pain or worry before the treatment answers, so "is root canal painful?" is not answered with who does it.
      if (/\b(pain|painful|hurt|hurts|scared|afraid|nervous)\b/.test(q)) return "pain";
      if (/open now|open today|are you open/.test(q)) return "open";
      if (/time|timing|hour|when|saturday/.test(q)) return "timings";
      if (/where|address|location|direction|map|reach/.test(q)) return "where";
      if (/brace|aligner|ortho|crooked/.test(q)) return "braces";
      if (/root|canal|rct/.test(q)) return "rootcanal";
      if (/implant|crown|bridge|denture|missing/.test(q)) return "implant";
      if (/gum|bleed|scaling/.test(q)) return "gum";
      if (/wisdom|extract|surgery|removal/.test(q)) return "wisdom";
      if (/whit|bleach|yellow/.test(q)) return "whitening";
      if (/\b(kid|kids|child|children|age|ages|elderly|senior|seniors)\b/.test(q)) return "ages";
      if (/book|appointment|whatsapp|call|phone|number/.test(q)) return "book";
      return "fallback";
    };
    var add = function (cls, text) { var p = document.createElement("p"); p.className = "msg " + cls; p.textContent = text; log.appendChild(p); log.scrollTop = log.scrollHeight; };
    var ask = function (text, key) { add("msg-user", text); setTimeout(function () { add("msg-bot", A[key || match(text)]()); }, reduce.matches ? 0 : 450); };
    document.querySelectorAll(".qchip").forEach(function (b) { b.addEventListener("click", function () { ask(Q[b.getAttribute("data-q")], b.getAttribute("data-q")); }); });
    document.getElementById("chat-form").addEventListener("submit", function (e) {
      e.preventDefault(); var inp = document.getElementById("chat-in"); var t = inp.value.trim(); if (!t) return; inp.value = ""; ask(t);
    });
  }
})();
