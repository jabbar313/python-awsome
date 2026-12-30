// BM Dental Care concept preview by Tayhami Labs. Vanilla JS, no libraries, no network calls.
// Nothing on this page sends data anywhere: booking and chat only build a wa.me link or answer from facts.
(function () {
  var WA_NUMBER = "919148176076";
  var TEL = "+91 91481 76076";
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var waLink = function (text) { return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text); };

  // Keep the fixed banner's real height in a CSS variable. It wraps to more lines on phones and gets shorter
  // again when the web font arrives, so follow every size change (the banner's own min-height is a fixed
  // --bar-min, never this variable, or a 3-line fallback-font height would stick after the font swap).
  var bar = $(".preview-bar");
  function setBar() { if (bar) document.documentElement.style.setProperty("--bar-h", bar.offsetHeight + "px"); }
  setBar();
  if (bar && "ResizeObserver" in window) new ResizeObserver(setBar).observe(bar);
  else window.addEventListener("resize", setBar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setBar);

  // Header shadow after scrolling.
  var header = $(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // WhatsApp links with their own message.
  $$("a[data-wa-text]").forEach(function (a) { a.href = waLink(a.getAttribute("data-wa-text")); });

  // ---------- Open now / today (always clinic time, Asia/Kolkata) ----------
  var HOURS = { 0: [9, 17], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 20] };
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function clinicNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      var get = function (t) { return (parts.filter(function (p) { return p.type === t; })[0] || {}).value; };
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      return { day: day, mins: parseInt(get("hour"), 10) * 60 + parseInt(get("minute"), 10) };
    } catch (e) {
      var d = new Date(); return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() };
    }
  }
  var fmt = function (h) { return (h > 12 ? h - 12 : h) + ":00 " + (h >= 12 ? "PM" : "AM"); };
  function status() {
    var n = clinicNow(), h = HOURS[n.day];
    if (n.mins >= h[0] * 60 && n.mins < h[1] * 60) return { open: true, text: "Open now · until " + fmt(h[1]) };
    if (n.mins < h[0] * 60) return { open: false, text: "Closed now · opens " + fmt(h[0]) + " today" };
    var next = (n.day + 1) % 7;
    return { open: false, text: "Closed now · opens " + fmt(HOURS[next][0]) + " tomorrow" };
  }
  function paintStatus() {
    var s = status(), today = clinicNow().day;
    $$("[data-status]").forEach(function (el) {
      el.textContent = s.text;
      el.classList.toggle("is-open", s.open);
      el.classList.toggle("is-closed", !s.open);
    });
    $$(".hours-table tr").forEach(function (tr) { tr.classList.toggle("is-today", +tr.getAttribute("data-day") === today); });
    $$(".info-day").forEach(function (el) {
      var r = el.getAttribute("data-days");
      el.classList.toggle("is-today", r === "0" ? today === 0 : today !== 0);
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  // ---------- Scroll reveals (nothing hidden in CSS; Web Animations with a 2.6 s safety net) ----------
  var running = [];
  function rise(el, delay) {
    running.push(el.animate(
      [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }],
      { duration: 820, delay: delay || 0, easing: "cubic-bezier(.22,.8,.24,1)", fill: "backwards" }
    ));
  }
  if (!reduce.matches && "IntersectionObserver" in window && Element.prototype.animate) {
    var inView = function (el) { var r = el.getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        rise(e.target, parseFloat(e.target.getAttribute("data-reveal")) || 0);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$("[data-reveal]").forEach(function (el) {
      if (inView(el)) rise(el, parseFloat(el.getAttribute("data-reveal")) || 0);
      else io.observe(el);
    });

    // Treatment tiles: slow opener (STD-29DEC). Each tile rises gently, then a soft curtain lifts off its 3D picture,
    // then the title and the one-line explanation fade in: about 1.1 s per tile, one after another 150 ms apart.
    // Once per tile, and only for tiles still below the fold at load. Nothing is hidden in CSS: the hidden start
    // is the animations' backwards fill, and the 2.6 s safety net below finishes anything still running.
    var OPEN_EASE = "cubic-bezier(.22,1,.36,1)", nextOpen = 0;
    var openTileSlowly = function (t) {
      var now = performance.now(), start = Math.max(now, nextOpen), d = start - now;
      nextOpen = start + 150;
      var pic = $(".tile-ico", t), curtain = document.createElement("span");
      curtain.className = "tile-curtain";
      curtain.setAttribute("aria-hidden", "true");
      pic.appendChild(curtain);
      t.classList.add("is-opening");
      var play = function (el, frames, opts) { running.push(el.animate(frames, Object.assign({ fill: "backwards", easing: OPEN_EASE }, opts))); };
      play(t, [{ opacity: 0, transform: "translateY(40px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: d });
      play(curtain, [{ transform: "translateY(0)" }, { transform: "translateY(-101%)" }], { duration: 760, delay: d + 160, easing: "cubic-bezier(.65,0,.35,1)" });
      play($("img", pic), [{ transform: "scale(1.08)" }, { transform: "none" }], { duration: 1000, delay: d + 160 });
      play($(".tile-title", t), [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: d + 420 });
      play($(".tile-line", t), [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: d + 520 });
    };
    var tileIo = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; })
        .map(function (e) { return e.target; })
        .sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; })
        .forEach(function (t) { tileIo.unobserve(t); openTileSlowly(t); });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.12 });
    $$("[data-tiles] .tile").forEach(function (t) {
      if (t.getBoundingClientRect().top > window.innerHeight) { t.classList.add("is-waiting"); tileIo.observe(t); }
    });
    var safety = function () { running.forEach(function (a) { if (a.playState !== "finished") a.finish(); }); running = []; };
    setTimeout(safety, 2600);
    window.addEventListener("scroll", function late() {
      clearTimeout(late.t); late.t = setTimeout(safety, 2600);
    }, { passive: true });
  }

  // ---------- Treatment tiles: open slowly, one at a time ----------
  // Phones: the tile grows in place. Tablets and desktops: the open tile takes the whole row (two columns,
  // its card on the left and the explanation on the right) at the start of the row it sits in, so the grid
  // never shows a hole. The other tiles glide to their new places (FLIP) while the text eases open in 0.56 s.
  var tilesGrid = $("[data-tiles]");
  var tiles = $$(".tile");
  var TILE_MS = 560, EASE = "cubic-bezier(.22,.8,.24,1)";
  var wideMq = window.matchMedia ? window.matchMedia("(min-width: 761px)") : { matches: true };
  var mobileBar = $(".mobile-bar");
  function gridCols() { return getComputedStyle(tilesGrid).gridTemplateColumns.split(" ").filter(Boolean).length; }
  function setTile(tile, open) {
    tile.classList.toggle("is-open", open);
    $(".tile-btn", tile).setAttribute("aria-expanded", open ? "true" : "false");
  }
  function placeTiles(open) {
    var cols = gridCols(), wide = !!open && wideMq.matches && cols > 1;
    var at = open ? tiles.indexOf(open) : -1, rowStart = at - (at % cols);
    tiles.forEach(function (t, j) {
      t.classList.toggle("is-wide", wide && t === open);
      t.style.order = !wide ? "" : t === open ? "1" : j < rowStart ? "0" : "2";
    });
  }
  function boxes() { return tiles.map(function (t) { return t.getBoundingClientRect(); }); }
  function glide(before, grown) {
    if (reduce.matches || !Element.prototype.animate) return;
    tiles.forEach(function (t, j) {
      var a = before[j], b = t.getBoundingClientRect();
      var dx = a.left - b.left, dy = a.top - b.top;
      if (t === grown && b.width > a.width + 1) {
        // Start as the old card (clipped to its old width), then slide left and widen to the full row.
        t.animate([
          { transform: "translate(" + dx + "px," + dy + "px)", clipPath: "inset(0 " + (b.width - a.width) + "px 0 0 round 24px)" },
          { transform: "none", clipPath: "inset(0 0 0 0 round 24px)" }
        ], { duration: TILE_MS, easing: EASE });
      } else if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        t.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: TILE_MS, easing: EASE });
      }
    });
  }
  function snapShut(t) {
    var more = $(".tile-more", t), inner = $(".tile-inner", t);
    more.style.transition = inner.style.transition = "none";
    setTile(t, false);
    void more.offsetHeight;
    more.style.transition = inner.style.transition = "";
  }
  // After opening, bring the whole tile into view (below the sticky header, above the phone's bottom bar).
  function bringIntoView(t) {
    setTimeout(function () {
      if (!t.classList.contains("is-open")) return;
      var r = t.getBoundingClientRect();
      var top = header.getBoundingClientRect().bottom + 12;
      var bottom = window.innerHeight - (mobileBar && mobileBar.offsetHeight ? mobileBar.offsetHeight : 0) - 12;
      var dy = r.bottom > bottom ? r.bottom - bottom : 0;
      if (r.top - dy < top) dy = r.top - top;
      if (Math.abs(dy) > 2) window.scrollBy({ top: dy, behavior: reduce.matches ? "auto" : "smooth" });
    }, reduce.matches ? 30 : TILE_MS + 40);
  }
  function openTile(t, quiet) {
    var before = boxes();
    tiles.forEach(function (o) { clearTimeout(o.shutTimer); if (o !== t && o.classList.contains("is-open")) snapShut(o); });
    setTile(t, true);
    placeTiles(t);
    if (!quiet) { glide(before, t); bringIntoView(t); }
  }
  function closeTile(t, focusBtn) {
    clearTimeout(t.shutTimer);
    setTile(t, false);
    if (focusBtn) $(".tile-btn", t).focus();
    if (!t.classList.contains("is-wide")) return;
    // Let the text ease shut in the wide layout first, then hand the tile back its own cell.
    t.shutTimer = setTimeout(function () {
      if (t.classList.contains("is-open")) return;
      var before = boxes();
      placeTiles(null);
      glide(before, null);
    }, reduce.matches ? 0 : TILE_MS);
  }
  tiles.forEach(function (t) {
    setTile(t, false);
    $(".tile-btn", t).addEventListener("click", function () {
      if (t.classList.contains("is-open")) closeTile(t, false); else openTile(t);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var open = $(".tile.is-open");
    if (open) closeTile(open, true);
  });
  // Re-place the open tile if the column count changes (rotation, resizing).
  var lastCols = gridCols();
  window.addEventListener("resize", function () {
    var c = gridCols();
    if (c === lastCols) return;
    lastCols = c;
    placeTiles($(".tile.is-open"));
  });
  function openFromHash(hash, quiet) {
    var t = hash && hash.indexOf("#tile-") === 0 ? document.getElementById(hash.slice(1)) : null;
    if (!t) return false;
    openTile(t, quiet);
    return true;
  }
  $$('a[href^="#tile-"]').forEach(function (a) {
    a.addEventListener("click", function () { openFromHash(a.getAttribute("href"), true); });
  });
  openFromHash(location.hash, true);

  // ---------- Scroll-linked strips (STD-29DEC) ----------
  // With motion allowed, the section pins under the header and the page scroll moves the rail sideways with
  // translate3d: scrolling down moves it forward, scrolling up moves it back. One passive, rAF-throttled scroll
  // listener reads the section's live position, so content above changing height never knocks it out of step.
  // The wheel is never intercepted. Swipe, drag, sideways trackpad scrolls and the buttons all move the page,
  // so the rail and the page always agree. Reduced motion (or no JS): null, and the plain swipeable row stays.
  // speed > 1 moves the rail that many px per px of page scroll (the long treatments row needs less scrolling).
  function linkStrip(section, track, rail, speed) {
    var pin = $(".pin", section);
    if (reduce.matches || !pin || !window.requestAnimationFrame) return null;
    section.classList.add("is-pinned");
    var travel = 0, x = 0, top = 0, raf = 0, movers = [];
    function paint() {
      raf = 0;
      var span = travel / speed;
      var p = span ? Math.min(1, Math.max(0, (top - section.getBoundingClientRect().top) / span)) : 0;
      x = p * travel;
      rail.style.transform = "translate3d(" + (-x).toFixed(1) + "px, 0, 0)";
      movers.forEach(function (fn) { fn(x); });
    }
    function measure() {
      track.scrollLeft = 0;
      travel = Math.max(0, rail.offsetWidth - track.clientWidth);
      // Stick right under the header; if the pin is taller than the screen, stick lower so its bottom stays in view.
      var under = (bar ? bar.offsetHeight : 0) + header.offsetHeight;
      top = Math.min(under, window.innerHeight - pin.offsetHeight);
      section.style.setProperty("--pin-top", top + "px");
      section.style.height = Math.ceil(pin.offsetHeight + travel / speed) + "px";
      paint();
    }
    window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
    window.addEventListener("resize", function () { requestAnimationFrame(measure); }, { passive: true });
    window.addEventListener("load", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if ("ResizeObserver" in window) new ResizeObserver(function () { requestAnimationFrame(measure); }).observe(pin);
    // Frames off to the side sit behind the clip, where native lazy-loading would fetch them only as they slide in.
    var imgs = $$("img", rail), eager = function () { imgs.forEach(function (im) { im.loading = "eager"; }); };
    if ("IntersectionObserver" in window) {
      var near = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { eager(); near.disconnect(); } }, { rootMargin: "150% 0px" });
      near.observe(section);
    } else eager();
    var link = {
      x: function () { return x; },
      max: function () { return travel; },
      onMove: function (fn) { movers.push(fn); },
      // Scroll the page to the point where the rail sits at rail position px.
      toX: function (px, instant) {
        px = Math.max(0, Math.min(travel, px));
        window.scrollTo({ top: window.pageYOffset + section.getBoundingClientRect().top - top + px / speed, behavior: instant ? "instant" : "smooth" });
      }
    };
    // Swipe (touch, with pan-y left to the browser) and mouse drag: sideways movement scrolls the page.
    var drag = null, dragged = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: window.pageYOffset, moved: false, id: e.pointerId };
    });
    track.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true; track.classList.add("is-dragging");
        try { track.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
      }
      if (drag.moved) window.scrollTo({ top: drag.y - dx / speed, behavior: "instant" });
    });
    var end = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, moved = drag.moved;
      drag = null;
      if (!moved) return;
      track.classList.remove("is-dragging");
      dragged = true; setTimeout(function () { dragged = false; }, 0);
      if (link.onSwipe) link.onSwipe(Math.abs(dx) > 50 ? (dx < 0 ? 1 : -1) : 0);
    };
    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);
    track.addEventListener("click", function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    track.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) window.scrollBy({ top: e.deltaX / speed, behavior: "instant" });
    }, { passive: true });
    // Keyboard: tabbing onto an item that is off to the side brings it into view.
    track.addEventListener("focusin", function (e) {
      var item = e.target.closest(".slide, .shot"); if (!item) return;
      track.scrollLeft = 0;
      var r = item.getBoundingClientRect(), t = track.getBoundingClientRect();
      if (r.left < t.left || r.right > t.right) link.toX(item.offsetLeft - (parseFloat(getComputedStyle(rail).paddingLeft) || 0), true);
    });
    measure();
    return link;
  }

  // ---------- Treatments carousel (scroll-snap base; JS adds buttons, dots, keys, drag, autoplay) ----------
  // STD-29DEC: with motion allowed the row is scroll-linked (linkStrip), so there is no autoplay timer.
  var carRoot = $("[data-carousel]");
  if (carRoot) carousel(carRoot);
  function carousel(root) {
    var track = $(".car-track", root);
    var rail = $(".car-rail", root);
    var slides = $$(".slide", root);
    var link = linkStrip(root, track, rail, 1.4);
    var dots = $$(".car-dot", root);
    var toggle = $(".car-toggle", root);
    var toggleLabel = $(".car-toggle-label", toggle);
    var toggleIcon = $("use", toggle);
    var statusEl = $(".car-status", root);
    var DELAY = 6000;
    var index = 0, timer = null, locked = false, lockTimer = 0, lockAt = 0, raf = 0;
    var playing = !reduce.matches && !link, hovering = false, focused = false, visible = true;

    $(".car-controls", root).hidden = false;
    root.classList.add("is-enhanced");
    var padStart = function () { return parseFloat(getComputedStyle(rail).paddingLeft) || 0; };
    var targetFor = function (i) { return slides[i].offsetLeft - padStart(); };
    var pos = function () { return link ? link.x() : track.scrollLeft; };
    var maxPos = function () { return link ? link.max() : track.scrollWidth - track.clientWidth; };
    function mark(i) {
      index = i;
      dots.forEach(function (d, n) { if (n === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      slides.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
      root.setAttribute("data-index", String(i));
    }
    function announce() { statusEl.textContent = "Showing " + slides[index].getAttribute("aria-label"); }
    function go(i, byUser) {
      i = (i + slides.length) % slides.length;
      var instant = reduce.matches;
      locked = true;
      clearTimeout(lockTimer);
      lockTimer = setTimeout(unlock, instant ? 120 : 1400);
      lockAt = Math.max(0, Math.min(targetFor(i), maxPos()));
      if (link) link.toX(lockAt, instant);
      else track.scrollTo({ left: lockAt, behavior: instant ? "instant" : "smooth" });
      mark(i);
      if (byUser) { stop(); announce(); }
    }
    function unlock() { if (!locked) return; locked = false; clearTimeout(lockTimer); track.classList.remove("is-dragging"); if (link) { var i = nearest(); if (i !== index) mark(i); } else sync(); }
    track.addEventListener("scrollend", function () { if (Math.abs(track.scrollLeft - lockAt) < 2) unlock(); });
    function nearest() {
      var max = maxPos(), at = pos(), i = 0;
      if (at >= max - 4) return slides.length - 1;
      var near = Infinity;
      slides.forEach(function (s, n) { var d = Math.abs(targetFor(n) - at); if (d < near) { near = d; i = n; } });
      return i;
    }
    function sync() {
      raf = 0;
      if (locked) return;
      var i = nearest();
      if (i !== index) { mark(i); stop(); announce(); }
    }
    if (link) {
      // The page scroll moves the row: follow it quietly (no announcement for every slide that passes).
      link.onMove(function (x) {
        if (locked) { if (Math.abs(x - lockAt) < 2) unlock(); return; }
        var i = nearest(); if (i !== index) mark(i);
      });
      link.onSwipe = function (step) { go(index + step, true); };
    } else track.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(sync); }, { passive: true });
    function update() {
      var run = playing && !hovering && !focused && visible && !document.hidden;
      if (run && !timer) timer = setInterval(function () { go(index + 1, false); }, DELAY);
      if (!run && timer) { clearInterval(timer); timer = null; }
      statusEl.setAttribute("aria-live", timer ? "off" : "polite");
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
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(index + (e.key === "ArrowRight" ? 1 : -1), true); }
    });
    root.addEventListener("mouseenter", function () { hovering = true; update(); });
    root.addEventListener("mouseleave", function () { hovering = false; update(); });
    root.addEventListener("focusin", function () { focused = true; update(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { focused = false; update(); } });
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; update(); }, { threshold: 0.35 }).observe(root);
    if (!link) dragScroll(track, function (step) { go(index + step, true); });
    mark(0);
    setPlaying(playing);
  }

  // Mouse or pen drag on a scroll row (touch keeps native swiping).
  function dragScroll(row, onStep) {
    var drag = null;
    row.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch" || e.button !== 0) return;
      drag = { x: e.clientX, left: row.scrollLeft, moved: false, id: e.pointerId };
    });
    row.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; row.classList.add("is-dragging"); row.setPointerCapture(e.pointerId); }
      if (drag.moved) row.scrollLeft = drag.left - dx;
    });
    var end = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, moved = drag.moved;
      drag = null;
      if (!moved) return;
      row.classList.remove("is-dragging");
      onStep(Math.abs(dx) > 50 ? (dx < 0 ? 1 : -1) : 0);
    };
    row.addEventListener("pointerup", end);
    row.addEventListener("pointercancel", end);
    row.addEventListener("click", function (e) { if (row.classList.contains("is-dragging")) e.preventDefault(); }, true);
  }

  // ---------- Clinic photo strip ----------
  var stripRoot = $("[data-strip]");
  if (stripRoot) {
    var strip = $(".strip", stripRoot), stripRail = $(".strip-rail", stripRoot), shots = $$(".shot", strip);
    var stripLink = linkStrip(stripRoot, strip, stripRail, 1);
    var shotPad = function () { return parseFloat(getComputedStyle(stripRail).paddingLeft) || 0; };
    var shotPos = function () { return stripLink ? stripLink.x() : strip.scrollLeft; };
    var btns = $(".strip-buttons", stripRoot);
    btns.hidden = false;
    strip.classList.add("is-enhanced");
    var current = function () {
      var pad = shotPad(), at = shotPos(), best = 0, near = Infinity;
      if (stripLink && at >= stripLink.max() - 4) return shots.length - 1;
      shots.forEach(function (s, i) { var d = Math.abs(s.offsetLeft - pad - at); if (d < near) { near = d; best = i; } });
      return best;
    };
    var goShot = function (i) {
      i = Math.max(0, Math.min(shots.length - 1, i));
      if (stripLink) return stripLink.toX(shots[i].offsetLeft - shotPad());
      strip.scrollTo({ left: shots[i].offsetLeft - shotPad(), behavior: reduce.matches ? "instant" : "smooth" });
    };
    $(".strip-prev", stripRoot).addEventListener("click", function () { goShot(current() - 1); });
    $(".strip-next", stripRoot).addEventListener("click", function () { goShot(current() + 1); });
    strip.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); goShot(current() + (e.key === "ArrowRight" ? 1 : -1)); }
    });
    if (stripLink) stripLink.onSwipe = function (step) { goShot(current() + step); };
    else dragScroll(strip, function (step) { goShot(current() + step); });
  }

  // ---------- Booking widget: 3 steps, ends in a wa.me link, sends nothing ----------
  var form = $(".booker-form");
  if (form) {
    var steps = $$(".step", form), dotsNav = $$(".steps-nav li");
    var daysBox = $("#days"), waGo = $("#wa-go"), summary = $("#b-summary");
    var nameIn = $("#b-name"), phoneIn = $("#b-phone");
    var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var showStep = function (n) {
      steps.forEach(function (s) { s.classList.toggle("is-active", s.getAttribute("data-step") === String(n)); });
      dotsNav.forEach(function (d) {
        var k = +d.getAttribute("data-dot");
        d.classList.toggle("is-on", k === n);
        d.classList.toggle("is-done", k < n);
      });
      build();
      fadeDays();
    };
    // Next 14 days in clinic time. The clinic is open every day; Sunday closes at 5 PM, so no evening slot.
    var base = new Date();
    try {
      var ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(base).split("-");
      base = new Date(+ymd[0], +ymd[1] - 1, +ymd[2]);
    } catch (e) { /* keep the device date */ }
    var html = "";
    for (var i = 0; i < 14; i++) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      var wd = d.getDay();
      var label = DAYS[wd] + " " + d.getDate() + " " + MONTHS[d.getMonth()];
      var top = i === 0 ? "Today" : i === 1 ? "Tomorrow" : DAYS[wd].slice(0, 3);
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-wd="' + wd + '"' + (i === 0 ? " checked" : "") + '><span>' + top + "<b>" + d.getDate() + "</b>" + MONTHS[d.getMonth()].slice(0, 3) + "</span></label>";
    }
    daysBox.innerHTML = html;
    var fadeDays = function () {
      var max = daysBox.scrollWidth - daysBox.clientWidth;
      daysBox.classList.toggle("fade-l", daysBox.scrollLeft > 2);
      daysBox.classList.toggle("fade-r", max > 2 && daysBox.scrollLeft < max - 2);
    };
    daysBox.addEventListener("scroll", fadeDays, { passive: true });
    window.addEventListener("resize", fadeDays);
    var evening = $('input[name="session"][value^="Evening"]');
    var syncSessions = function () {
      var picked = $('input[name="day"]:checked', form);
      var sunday = picked && picked.getAttribute("data-wd") === "0";
      evening.disabled = sunday;
      $("small", evening.parentNode).textContent = sunday ? "Closed on Sunday" : "4 PM to 8 PM";
      if (sunday && evening.checked) $('input[name="session"]', form).checked = true;
    };
    var val = function (n) { var el = $('input[name="' + n + '"]:checked', form); return el ? el.value : ""; };
    function build() {
      var lines = ["Hello BM Dental Care, I'd like to book a visit.", "Treatment: " + val("treatment"), "Day: " + val("day"), "Time: " + val("session")];
      if (nameIn.value.trim()) lines.push("Name: " + nameIn.value.trim());
      if (phoneIn.value.trim()) lines.push("Phone: " + phoneIn.value.trim());
      waGo.href = waLink(lines.join("\n"));
      summary.textContent = val("treatment") + "\n" + val("day") + ", " + val("session");
    }
    form.addEventListener("change", function (e) { if (e.target.name === "day") syncSessions(); build(); });
    form.addEventListener("input", build);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    $$("[data-next]", form).forEach(function (b) { b.addEventListener("click", function () { showStep(+b.closest(".step").getAttribute("data-step") + 1); }); });
    $$("[data-back]", form).forEach(function (b) { b.addEventListener("click", function () { showStep(+b.closest(".step").getAttribute("data-step") - 1); }); });
    syncSessions();
    showStep(1);
  }

  // ---------- AI receptionist demo (scripted, offline, facts only) ----------
  var panel = $("#chat-panel"), log = $("#chat-log"), chatForm = $("#chat-form"), chatIn = $("#chat-in");
  var EMERGENCY = "For sudden pain, a broken tooth or bleeding, please call or WhatsApp " + TEL + " straight away.";
  // Order matters. 1) A patient describing their own pain is told to call now, whatever else the message asks.
  // 2) "Will it hurt?" questions get the local anaesthetic line. 3) Outcome promises and superlatives get the
  // options line. 4) Fees. Only then the topic answers. No answer starts with "Yes", so none can agree with a
  // question's premise.
  var ANSWERS = [
    { k: /\b(i have|i've got|i'm in|i am in|i'm having|i am having|(he|she|my \w+) (has|is having|is in)|my (tooth|teeth|gum|gums|jaw|face))\b[^.?!]{0,32}\b(pain|hurts?|hurting|ache|aching|swell\w*|bleed\w*|broken|broke|crack\w*)\b|toothache|swollen|bleeding|\b(with|having|severe|bad|sudden) (a |some )?(tooth |dental |jaw )?(pain|ache)\b/, a: EMERGENCY },
    { k: /(painless|pain[\s-]*free|without (any )?pain|no pain|(^|[.?!,]\s*)(is|are|does|do|did|will|would|can|could|should)\b[^.?!]*\b(hurts?|painful)\b)/, a: "Dr. Rihal will explain what to expect, including local anaesthetic, at your consultation." },
    { k: /(guarantee|\bbest\b(?!\s+(time|day|way))|\bno\.?\s?1\b|number (one|1)\b|\btop\s+(dentist|doctor|clinic)|100\s?%|success|lifetime|forever|permanent|how long[^.?!]*\blast)/, a: "Dr. Rihal will explain the options and what to expect for your case at your consultation." },
    { k: /(price|pricing|\bcosts?\b|\bcosting\b|\bfees?\b|\bcharg|how much|\brates?\b|expens|afford|cheap|rupee|\brs\b|\u20b9)/, a: "Fees depend on your treatment plan; the clinic explains them after a check-up. Ask on WhatsApp " + TEL + "." },
    { k: /\b(time|times|timing|timings|hours?|open|opening|close|closing|sunday|today|tomorrow|when)\b/, a: "Clinic hours:\nMonday to Saturday: 9:00 AM to 8:00 PM\nSunday: 9:00 AM to 5:00 PM" },
    { k: /(where|address|locat|direction|\bmaps?\b|reach|landmark|floor)/, a: "BM Dental Care is on the 1st Floor, Millennium Towers, Falnir Road, opposite Highland Hospital, Kankanady, Mangaluru 575002." },
    { k: /(\bbook|appoint|\bslots?\b|\bvisit)/, a: "You can book on WhatsApp or by phone on " + TEL + ", or use the 3-step booking form on this page. Walk-ins are welcome during clinic hours." },
    { k: /(\broot\b|\bcanal|\brct\b)/, a: "Root canal treatment is done at the clinic by Dr. Mohammed Rihal B.M. The infected pulp is cleaned out and the tooth is sealed; the aim is to keep your natural tooth." },
    { k: /(implant|missing)/, a: "Dr. Mohammed Rihal B.M plans and places dental implants at the clinic to replace missing teeth." },
    { k: /(crown|bridge|\bcaps?\b)/, a: "The clinic makes custom crowns for weak teeth and bridges to fill gaps." },
    { k: /(whiten|veneer|cosmetic|smile|makeover)/, a: "Cosmetic treatments at the clinic include teeth whitening, veneers and smile makeovers." },
    { k: /\b(child\w*|kids?|sons?|daughters?|bab(y|ies)|toddlers?|p(a)?ediatric\w*)\b/, a: "The clinic is child-friendly: care for children is gentle, with a focus on prevention and comfort." },
    { k: /(emergenc|urgent|\bpain|toothache|\baches?\b|broken|swell|bleed|\bhurt)/, a: EMERGENCY },
    { k: /(extract|remov|wisdom|\bpull)/, a: "When a tooth cannot be saved, it is removed carefully under local anaesthesia, with clear aftercare instructions." },
    { k: /(clean|check|\bscal(e|ing)\b|filling|cavit)/, a: "Check-ups, teeth cleaning and fillings are part of general dentistry at the clinic." },
    { k: /(doctor|dentist|\bwho\b|rihal|surgeon)/, a: "The lead dentist is Dr. Mohammed Rihal B.M, Dental Surgeon." },
    { k: /(\bwalk|without (an )?appointment)/, a: "Walk-ins are welcome during clinic hours. Booking ahead means a shorter wait." },
    { k: /(phone|number|\bcall|whatsapp|contact|e-?mail)/, a: "Phone and WhatsApp: " + TEL + "\nEmail: rbmdentalcare@gmail.com" },
    { k: /(treatment|service|offer|do you do)/, a: "Treatments: general dentistry, root canal treatment, dental implants, crowns and bridges, cosmetic dentistry, children's dentistry, tooth extraction and emergency care." },
    { k: /^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, a: "Hello! Ask me about timings, location, treatments or booking." }
  ];
  var FALLBACK = "I don't have that detail. I'll pass this to the front desk: for a quick answer, send a WhatsApp message to " + TEL + ".";
  function add(text, who) {
    var p = document.createElement("p");
    p.className = "msg msg-" + who;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }
  function ask(q) {
    q = String(q || "").trim();
    if (!q) return;
    add(q, "user");
    var low = q.toLowerCase().replace(/[‘’]/g, "'"), hit = null; // phone keyboards type I’m with a curly apostrophe
    for (var i = 0; i < ANSWERS.length && !hit; i++) if (ANSWERS[i].k.test(low)) hit = ANSWERS[i].a;
    setTimeout(function () { add(hit || FALLBACK, "bot"); }, reduce.matches ? 0 : 450);
  }
  // Triggers: the header button (tablets and desktops) and "Ask" in the phone bar. Both show the open state.
  var chatTriggers = $$("[data-chat-open]"), lastTrigger = null;
  function setChat(open, keepFocus) {
    panel.hidden = !open;
    chatTriggers.forEach(function (b) { b.setAttribute("aria-expanded", open ? "true" : "false"); });
    if (open) chatIn.focus();
    else if (!keepFocus && lastTrigger && lastTrigger.offsetParent !== null) lastTrigger.focus();
  }
  if (panel) {
    chatTriggers.forEach(function (b) { b.addEventListener("click", function () { lastTrigger = b; setChat(panel.hidden); }); });
    $("#chat-x").addEventListener("click", function () { setChat(false); });
    chatForm.addEventListener("submit", function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ""; });
    $$(".chat-quick button").forEach(function (b) { b.addEventListener("click", function () { ask(b.getAttribute("data-q")); }); });
    // Esc closes the chat wherever focus is (capture phase, so it does not also close an open treatment tile).
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || panel.hidden) return;
      e.stopImmediatePropagation();
      setChat(false);
    }, true);
    // A click outside the panel closes it without pulling focus away from what was clicked.
    document.addEventListener("click", function (e) {
      if (panel.hidden || panel.contains(e.target) || chatTriggers.some(function (b) { return b.contains(e.target); })) return;
      setChat(false, true);
    });
  }
})();
