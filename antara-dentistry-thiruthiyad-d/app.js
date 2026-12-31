/* Antara Dentistry · concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';
  var WA = '918590602344';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  /* ---------- Time in Kolkata ---------- */
  function istNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return { day: SHORT.indexOf(o.weekday), mins: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10), y: +o.year, m: +o.month, d: +o.day };
    } catch (e) {
      var n = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
      return { day: n.getDay(), mins: n.getHours() * 60 + n.getMinutes(), y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
    }
  }
  var OPEN = 600, CLOSE = 1140; // 10:00 to 19:00, Monday to Saturday
  function status() {
    var t = istNow();
    if (t.day >= 1 && t.day <= 6) {
      if (t.mins >= OPEN && t.mins < CLOSE) return { open: true, text: 'Open now · until 7 PM' };
      if (t.mins < OPEN) return { open: false, text: 'Closed · opens today 10 AM' };
      if (t.day === 6) return { open: false, text: 'Closed · Sunday by appointment, Mon 10 AM' };
      return { open: false, text: 'Closed · opens tomorrow 10 AM' };
    }
    return { open: false, text: 'Sunday by appointment · opens Mon 10 AM' };
  }
  function paintStatus() {
    var s = status();
    $$('[data-open-badge]').forEach(function (b) {
      b.classList.toggle('is-open', s.open);
      b.classList.toggle('is-closed', !s.open);
      b.querySelector('span').textContent = s.text;
    });
    var today = istNow().day;
    $$('[data-hours] li').forEach(function (li) { li.classList.toggle('is-today', +li.getAttribute('data-day') === today); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Concept banner height: the banner wraps to 2 or 3 lines on phones; the sticky header and the strip
     pins sit right under it, so --bar-h follows its real height (styles.css holds a fallback for JS off) ---------- */
  var banner = $('.concept-bar');
  // Measured again when the web font arrives (the fallback font wraps to an extra line) and whenever the banner
  // resizes; when the value changes, a resize event lets the scroll-linked strips re-measure their pins.
  var barH = 0;
  function fitBanner() {
    var h = Math.floor(banner.getBoundingClientRect().height);
    if (h === barH) return;
    barH = h;
    document.documentElement.style.setProperty('--bar-h', h + 'px');
    window.dispatchEvent(new Event('resize'));
  }
  fitBanner();
  window.addEventListener('resize', fitBanner);
  window.addEventListener('load', fitBanner);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBanner);
  if ('ResizeObserver' in window) new ResizeObserver(fitBanner).observe(banner);

  /* ---------- Header shadow; the receptionist launcher waits until the booking band is passed ---------- */
  var header = $('.site-header');
  var heroEl = $('.plan');
  function onScroll() { header.classList.toggle('is-scrolled', header.getBoundingClientRect().top <= parseFloat(getComputedStyle(header).top) + 0.5 && window.scrollY > 8); document.body.classList.toggle('past-hero', heroEl.getBoundingClientRect().bottom < window.innerHeight * 0.4); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Menu (phones and tablets): 44x44 button opens a panel with the same six items + Call Now ---------- */
  var menuBtn = $('[data-menu-btn]'), menuPanel = $('[data-menu-panel]');
  function setMenu(open) {
    menuPanel.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open && !reduce && menuPanel.animate) menuPanel.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.22,.8,.24,1)' });
  }
  menuBtn.addEventListener('click', function () { setMenu(menuPanel.hidden); });
  $$('a', menuPanel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('click', function (e) { if (!menuPanel.hidden && !menuPanel.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false); });
  window.addEventListener('resize', function () { if (!menuPanel.hidden && getComputedStyle(menuBtn).display === 'none') setMenu(false); });

  /* ---------- Reveal on scroll (JS-only hiding, safety net at 2.6 s) ---------- */
  var EASE = 'cubic-bezier(.22,.8,.24,1)';
  function reveal(el, delay) {
    if (el.__shown) return; el.__shown = true;
    el.style.opacity = '';
    if (reduce || !el.animate) return;
    el.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay: delay || 0, easing: EASE, fill: 'backwards' });
  }
  /* STD-29DEC slow opener: each treatment tile rises gently, a soft curtain lifts off its 3D picture, then the title
     and the one-line explanation fade in. Tiles open one after another (150 ms apart), once each, and only tiles
     still below the fold at load. The curtain is CSS (.is-opening); the rise and the text run here. */
  var OPEN_EASE = 'cubic-bezier(.22,1,.36,1)';
  function openTile(t, delay) {
    if (t.__shown) return; t.__shown = true;
    t.style.opacity = '';
    if (reduce || !t.animate) return;
    t.style.setProperty('--open-delay', delay + 'ms');
    t.classList.add('is-opening');
    t.animate([{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: delay, easing: OPEN_EASE, fill: 'backwards' });
    $$('h3, .tile-btn > p, .tile-incl, .tile-more-link, .tile-num', t).forEach(function (el, k) {
      el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay: delay + 620 + k * 90, easing: OPEN_EASE, fill: 'backwards' });
    });
    setTimeout(function () { t.classList.remove('is-opening'); t.style.removeProperty('--open-delay'); }, delay + 2200);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = $$('.sec-head, .ribbon-row > p, .plan-copy, .book-card, .story-copy, .story-photo, [data-strip-view], [data-stack-view], .visit-copy, .hours-card');
    var tileEls = $$('.tile');
    var vh = window.innerHeight;
    var pending = [];
    targets.concat(tileEls).forEach(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.92) { el.style.opacity = '0'; pending.push(el); }
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        reveal(en.target, 0);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    var tileIo = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        tileIo.unobserve(en.target);
        openTile(en.target, k++ * 150);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    pending.forEach(function (el) { (el.classList.contains('tile') ? tileIo : io).observe(el); });
    // Safety net: anything still hidden that sits in or above the viewport is forced visible.
    var net = function () {
      pending.forEach(function (el) { if (!el.__shown && el.getBoundingClientRect().top < window.innerHeight) (el.classList.contains('tile') ? openTile : reveal)(el, 0); });
    };
    setTimeout(net, 2600);
    window.addEventListener('scroll', function () { clearTimeout(net.t); net.t = setTimeout(net, 2600); }, { passive: true });
  }

  /* ---------- STD-29DEC: scroll-linked strip (clinic tour; the team became a carousel stack in T-141 round 2) ----------
     With motion allowed, each strip section pins and the page scroll slides its track sideways with translate3d:
     scrolling down moves it forward, scrolling up moves it back. One passive, rAF-throttled scroll listener per strip;
     the wheel is never intercepted. A sideways swipe or mouse drag scrolls the page by the same distance, and the
     prev/next buttons scroll the page to a card, so every input stays in step. Reduced motion or no JS: a plain
     swipeable snap row (the buttons then scroll the row). */
  $$('[data-strip]').forEach(function (sec) {
    var pin = $('[data-strip-pin]', sec), view = $('[data-strip-view]', sec), track = $('[data-strip-track]', sec);
    var items = Array.prototype.slice.call(track.children);
    var now = $('[data-strip-now]', sec), bar = $('[data-strip-bar]', sec), prev = $('[data-strip-prev]', sec), next = $('[data-strip-next]', sec);
    var pinned = !reduce && typeof requestAnimationFrame === 'function';
    var travel = 0, x = 0, stick = 0, raf = 0;
    var padL = function () { return items[0].offsetLeft; };
    var posX = function () { return pinned ? x : view.scrollLeft; };
    var maxX = function () { return pinned ? travel : Math.max(0, view.scrollWidth - view.clientWidth); };
    function current() {
      if (posX() >= maxX() - 4) return items.length - 1;
      var p = posX() + 8, i = 0;
      items.forEach(function (it, k) { if (it.offsetLeft - padL() <= p) i = k; });
      return i;
    }
    function paint() {
      var m = maxX();
      now.textContent = ('0' + (current() + 1)).slice(-2);
      bar.style.transform = 'scaleX(' + (m > 0 ? Math.max(0.06, posX() / m) : 1).toFixed(4) + ')';
      prev.disabled = posX() <= 4;
      next.disabled = posX() >= m - 4;
    }
    function itemX(i) { return Math.max(0, Math.min(maxX(), items[i].offsetLeft - padL())); }
    // page position at which the track sits at x = 0
    function startY() { return window.pageYOffset + sec.getBoundingClientRect().top - stick; }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      if (pinned) window.scrollTo({ top: startY() + itemX(i), behavior: 'smooth' });
      else view.scrollTo({ left: itemX(i), behavior: reduce ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(current() - 1); });
    next.addEventListener('click', function () { go(current() + 1); });

    if (!pinned) {
      view.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
      window.addEventListener('resize', paint);
      paint();
      return;
    }

    sec.classList.add('is-pinned');
    var head = $('.sec-head', sec), covers = $$('.site-header, .concept-bar');
    function paintPin() {
      var p = travel ? Math.min(1, Math.max(0, (stick - sec.getBoundingClientRect().top) / travel)) : 0;
      x = p * travel;
      track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px, 0, 0)';
      paint();
    }
    function measure() {
      travel = Math.max(0, track.offsetWidth - pin.clientWidth);
      // A pin taller than the screen sticks with its bottom edge at the screen's bottom, but never so high that its
      // heading slides under the fixed header (STD Judge round 2). styles.css keeps the panels short enough to fit
      // from 360x600 phones and 1024x600 laptops up, so the cap only acts on even shorter screens.
      var cover = Math.max.apply(null, covers.map(function (el) { return el.getBoundingClientRect().bottom; }));
      var pinTop = pin.getBoundingClientRect().top, over = window.innerHeight - pin.offsetHeight;
      var headOff = head ? head.getBoundingClientRect().top - pinTop : 0;
      stick = Math.max(over, Math.ceil(cover + 4 - headOff));
      // On a screen too short for the heading and the cards together (a phone held sideways), the cards win.
      if (view.getBoundingClientRect().bottom - pinTop + stick > window.innerHeight) stick = over;
      stick = Math.min(0, stick);
      pin.style.top = stick + 'px';
      sec.style.height = (pin.offsetHeight + travel) + 'px';
      paintPin();
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintPin(); }); }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measure); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();

    // Sideways swipe or mouse drag on the strip scrolls the page by the same distance (vertical swipes stay native).
    var drag = null;
    view.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var y0 = startY();
      drag = { x: e.clientX, y: e.clientY, top: window.pageYOffset, lo: Math.min(window.pageYOffset, y0), hi: Math.max(window.pageYOffset, y0 + travel), on: false };
    }, { passive: true });
    view.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        drag.on = true; view.classList.add('is-drag');
        try { view.setPointerCapture(e.pointerId); } catch (er) { /* not capturable */ }
      }
      window.scrollTo({ top: Math.max(drag.lo, Math.min(drag.hi, drag.top - dx)), behavior: 'instant' });
    }, { passive: true });
    var endDrag = function () { if (drag && drag.on) view.classList.remove('is-drag'); drag = null; };
    // v3: end only on pointerup/pointercancel (heard on window). On touch, setPointerCapture fires an immediate
    // lostpointercapture, which used to end the swipe after its first 18 px.
    ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, endDrag, { passive: true }); });
    // Trackpad sideways scroll over the strip moves the page the same way.
    view.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 1) window.scrollBy({ top: e.deltaX, behavior: 'instant' });
    }, { passive: true });

    // Frames off to the side sit behind the pin's clip, where native lazy loading would fetch them only as they slide
    // in. Warm the cache once the section is near, so no frame arrives empty.
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        near.disconnect();
        $$('picture', track).forEach(function (pc) {
          var src = pc.querySelector('source'), img = pc.querySelector('img'), warm = new Image();
          warm.src = src ? src.getAttribute('srcset') : img.getAttribute('src');
        });
      }, { rootMargin: '150% 0px' });
      near.observe(sec);
    }
  });

  /* ---------- T-141 round 2: "Meet the dental team" carousel stack ----------
     With motion allowed, the section pins for about 0.85 of a screen of scroll per card and the page scroll turns the
     stack: down = forward, up = back. The scroll gives a target index that rests on each card for a short stretch and
     eases (smoothstep) to the next; a rAF loop glides a float index p toward it and places every card from its offset
     d = i - p: the front card flat and full size, the ones behind further back, turned and pushed out to both sides
     under a cream veil. Prev/next, the arrow keys, a sideways swipe or drag and a click on a card behind all scroll the
     page, so page and stack never disagree. One passive scroll listener; each frame reads the section's top once, then
     writes. Reduced motion or no JS: the plain list of all six (styles.css). */
  (function () {
    var sec = $('[data-stack]');
    if (!sec || reduce || typeof requestAnimationFrame !== 'function') return;
    var pin = $('[data-strip-pin]', sec), view = $('[data-stack-view]', sec), ring = $('[data-stack-ring]', sec);
    var cards = $$('.doc', ring), N = cards.length;
    var now = $('[data-strip-now]', sec), bar = $('[data-strip-bar]', sec), prev = $('[data-strip-prev]', sec), next = $('[data-strip-next]', sec);
    var head = $('.sec-head', sec), covers = $$('.site-header, .concept-bar');
    var stick = 0, step = 700, travel = 0, W = 0, G = null;
    var raw = 0, tgt = 0, p = 0, painted = NaN, front = -1, raf = 0, last = 0, aim = 0, aimT = 0, dragEnd = 0;
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    function ease(r) { var i = Math.floor(r), t = clamp((r - i - 0.18) / 0.64, 0, 1); return i + t * t * (3 - 2 * t); }
    // x: sideways shift per step of depth (share of the card width), z: push back (px), r: turn (deg); cards deeper
    // than vis fade to a faint 5% (never hidden: their text stays in the page for screen readers and find-in-page)
    function geometry() {
      return innerWidth <= 720 ? { x: [0.18, 0.09, 0.04], z: [90, 70, 50], r: [14, 6, 3], vis: 2.5 }
        : { x: [0.38, 0.22, 0.12], z: [180, 120, 80], r: [24, 10, 5], vis: 3.2 };
    }
    sec.classList.add('is-pinned');
    sec.__stack = function () { return { p: p, tgt: tgt, raw: raw, front: front, n: N, step: step, stick: stick, travel: travel }; };

    function paint() {
      if (p !== painted) {
        painted = p;
        var f = clamp(Math.round(p), 0, N - 1);
        for (var i = 0; i < N; i++) {
          var d = i - p, a = Math.abs(d), s = d < 0 ? -1 : 1;
          var k1 = Math.min(a, 1), k2 = clamp(a - 1, 0, 1), k3 = clamp(a - 2, 0, 1.5);
          var x = s * W * (G.x[0] * k1 + G.x[1] * k2 + G.x[2] * k3);
          var z = -(G.z[0] * k1 + G.z[1] * k2 + G.z[2] * k3);
          var r = s * (G.r[0] * k1 + G.r[1] * k2 + G.r[2] * k3);
          var o = 0.05 + 0.95 * clamp((G.vis - a) / 0.7, 0, 1), st = cards[i].style;
          st.transform = 'translate3d(' + x.toFixed(1) + 'px, 0, ' + z.toFixed(1) + 'px) rotateY(' + r.toFixed(2) + 'deg)';
          st.zIndex = String(100 - Math.round(a * 20) + (i === f ? 1 : 0)); // half way, the card the counter names is on top
          st.setProperty('--veil', Math.min(0.62, a * 0.3).toFixed(3));
          st.opacity = o >= 1 ? '' : o.toFixed(3);
        }
        if (f !== front) {
          front = f;
          now.textContent = ('0' + (f + 1)).slice(-2);
          cards.forEach(function (c, k) { c.classList.toggle('is-back', k !== f); });
        }
        bar.style.transform = 'scaleX(' + Math.max(0.06, p / (N - 1)).toFixed(4) + ')';
      }
      prev.disabled = tgt < 0.01;
      next.disabled = tgt > N - 1.01;
    }
    function frame(ts) {
      raf = 0;
      raw = clamp((stick - sec.getBoundingClientRect().top) / step, 0, N - 1); // the one layout read per frame
      tgt = ease(raw);
      var dt = last ? Math.min(64, ts - last) : 16;
      last = ts;
      p += (tgt - p) * (1 - Math.exp(-dt / 85));
      if (Math.abs(tgt - p) < 0.0008) p = tgt;
      paint();
      if (p !== tgt) raf = requestAnimationFrame(frame); else last = 0;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    function measure() {
      G = geometry();
      W = ring.offsetWidth;
      step = Math.round(clamp(window.innerHeight * 0.85, 480, 900));
      travel = step * (N - 1);
      // same pin rule as the strips: the heading never slides under the fixed header (STD Judge round 2)
      var cover = Math.max.apply(null, covers.map(function (el) { return el.getBoundingClientRect().bottom; }));
      var pinTop = pin.getBoundingClientRect().top, over = window.innerHeight - pin.offsetHeight;
      var headOff = head ? head.getBoundingClientRect().top - pinTop : 0;
      stick = Math.max(over, Math.ceil(cover + 4 - headOff));
      if (view.getBoundingClientRect().bottom - pinTop + stick > window.innerHeight) stick = over;
      stick = Math.min(0, stick);
      pin.style.top = stick + 'px';
      sec.style.height = (pin.offsetHeight + travel) + 'px';
      raw = clamp((stick - sec.getBoundingClientRect().top) / step, 0, N - 1);
      tgt = p = ease(raw);
      painted = NaN;
      paint();
    }
    function startY() { return window.pageYOffset + sec.getBoundingClientRect().top - stick; }
    function go(i) {
      aim = clamp(i, 0, N - 1); aimT = Date.now();
      window.scrollTo({ top: startY() + aim * step, behavior: 'smooth' });
    }
    function base() { return Date.now() - aimT < 900 ? aim : Math.round(tgt); }
    prev.addEventListener('click', function () { go(base() - 1); });
    next.addEventListener('click', function () { go(base() + 1); });
    cards.forEach(function (c, i) { c.addEventListener('click', function () { if (Date.now() - dragEnd > 300 && i !== front) go(i); }); });
    document.addEventListener('keydown', function (e) {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey) return;
      var ae = document.activeElement, top = sec.getBoundingClientRect().top;
      var pinnedNow = top <= stick + 1 && top >= stick - travel - 1;
      if (!sec.contains(ae) && !(pinnedNow && (!ae || ae === document.body || ae === document.documentElement))) return;
      e.preventDefault();
      go(base() + (e.key === 'ArrowRight' ? 1 : -1));
    });

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measure); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();

    // A sideways swipe or mouse drag scrolls the page (one card per ~half a card width), then settles on the nearest card.
    var drag = null;
    var unit = function () { return Math.max(120, W * (innerWidth <= 720 ? 0.55 : 0.45)); };
    view.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var y0 = startY();
      drag = { x: e.clientX, y: e.clientY, top: window.pageYOffset, lo: Math.min(window.pageYOffset, y0), hi: Math.max(window.pageYOffset, y0 + travel), on: false };
    }, { passive: true });
    view.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        drag.on = true; view.classList.add('is-drag');
        try { view.setPointerCapture(e.pointerId); } catch (er) { /* not capturable */ }
      }
      window.scrollTo({ top: clamp(drag.top - dx * step / unit(), drag.lo, drag.hi), behavior: 'instant' });
    }, { passive: true });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      window.addEventListener(t, function () {
        if (drag && drag.on) {
          view.classList.remove('is-drag'); dragEnd = Date.now();
          raw = clamp((stick - sec.getBoundingClientRect().top) / step, 0, N - 1);
          go(Math.round(raw));
        }
        drag = null;
      }, { passive: true });
    });
    view.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 1) window.scrollBy({ top: e.deltaX * step / unit(), behavior: 'instant' });
    }, { passive: true });

    // all six photos sit in one place, most of them behind the front card: warm the cache once the section is near
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        near.disconnect();
        $$('picture', ring).forEach(function (pc) {
          var src = pc.querySelector('source'), img = pc.querySelector('img'), warm = new Image();
          warm.src = src ? src.getAttribute('srcset') : img.getAttribute('src');
        });
      }, { rootMargin: '150% 0px' });
      near.observe(sec);
    }
  })();

  /* ---------- Treatment filter chips ---------- */
  $$('[data-chips] .chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('[data-chips] .chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      $$('.tile').forEach(function (t) {
        var on = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !on;
        if (on) {
          t.style.opacity = ''; t.__shown = true;
          if (!reduce && t.animate) t.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: shown * 90, easing: EASE, fill: 'backwards' });
          shown++;
        }
      });
    });
  });

  /* ---------- Treatment side sheet ---------- */
  var sheet = $('[data-sheet]'), backdrop = $('[data-sheet-backdrop]'), lastFocus = null, closeTimer = null;
  var TREAT_MAP = { checkup: 'A check up and cleaning', diagnostic: 'A check up and cleaning', xray: 'A check up and cleaning', gums: 'Gum treatment', rootcanal: 'Root canal treatment', laser: 'Not sure yet, I would like advice', implants: 'Tooth replacement or implants', surgery: 'An extraction or oral surgery', ortho: 'Braces or clear aligners', cosmetic: 'Cosmetic dentistry or whitening', children: "Children's dentistry" };
  function openSheet(tile) {
    clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    var title = $('h3', tile).textContent, lede = $('.tile-btn p', tile).textContent;
    $('[data-sheet-num]').textContent = 'Treatment ' + $('.tile-num', tile).textContent + ' of 11';
    $('[data-sheet-title]').textContent = title;
    $('[data-sheet-lede]').textContent = lede;
    $('[data-sheet-body]').innerHTML = $('.tile-more', tile).innerHTML;
    $('[data-sheet-wa]').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Antara Dentistry, I would like to know more about ' + title.toLowerCase() + '.');
    $('[data-sheet-book]').setAttribute('data-treat', TREAT_MAP[tile.getAttribute('data-id')] || '');
    sheet.hidden = false; backdrop.hidden = false;
    document.body.classList.add('sheet-open');
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('is-on'); backdrop.classList.add('is-on'); }); });
    $('[data-sheet-close]').focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('is-on'); backdrop.classList.remove('is-on');
    document.body.classList.remove('sheet-open');
    closeTimer = setTimeout(function () { sheet.hidden = true; backdrop.hidden = true; }, reduce ? 0 : 460);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.tile-btn').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.closest('.tile')); }); });
  $('[data-sheet-close]').addEventListener('click', closeSheet);
  backdrop.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); closeChat(); if (!menuPanel.hidden) { setMenu(false); menuBtn.focus(); } }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('a[href], button', sheet); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('[data-sheet-book]').addEventListener('click', function () {
    var v = this.getAttribute('data-treat');
    closeSheet();
    if (v) { var r = $('input[name="treat"][value="' + v.replace(/"/g, '\\"') + '"]'); if (r) { r.checked = true; } }
    goStep(1);
  });

  /* ---------- Booking widget (3 steps, sends nothing) ---------- */
  var form = $('[data-booker]'), step = 1;
  var fName = form.elements.namedItem('name'), fPhone = form.elements.namedItem('phone');
  var dayRow = $('[data-days]');
  (function buildDays() {
    var t = istNow();
    var base = new Date(Date.UTC(t.y, t.m - 1, t.d));
    var html = '', count = 0, i = 0;
    while (count < 8 && i < 14) {
      var d = new Date(base.getTime() + i * 86400000);
      var dow = d.getUTCDay();
      var todayClosed = i === 0 && (t.mins >= CLOSE - 60 || dow === 0);
      if (!todayClosed) {
        var label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : SHORT[dow];
        var val = DAYS[dow] + ' ' + d.getUTCDate() + ' ' + d.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }) + (dow === 0 ? ' (Sunday, by appointment)' : '');
        html += '<label><input type="radio" name="day" value="' + val + '"' + (count === 0 ? ' checked' : '') + '><span><b>' + d.getUTCDate() + '</b>' + (dow === 0 ? 'Sun appt' : label) + '</span></label>';
        count++;
      }
      i++;
    }
    dayRow.innerHTML = html;
  })();
  var steps = $$('.bstep', form), dots = $$('.book-steps li');
  function val(n) { var el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ''; }
  function message() {
    var name = fName.value.trim(), phone = fPhone.value.trim();
    return 'Hello Antara Dentistry, I would like to book an appointment.\n' +
      'For: ' + val('treat') + '\n' +
      'Day: ' + val('day') + ', ' + val('session') + '\n' +
      'Name: ' + (name || '-') + '\n' + 'Phone: ' + (phone || '-');
  }
  function refreshLink() {
    $('[data-wa]', form).href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(message());
    $('[data-summary]', form).textContent = 'You are asking for ' + val('treat').toLowerCase() + ' on ' + val('day') + ', ' + val('session') + '.';
  }
  function goStep(n) {
    step = Math.max(1, Math.min(3, n));
    steps.forEach(function (s, i) {
      var on = i === step - 1; s.classList.toggle('is-on', on);
      if (on && !reduce && s.animate) s.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    });
    dots.forEach(function (d, i) { d.classList.toggle('is-on', i === step - 1); d.classList.toggle('is-done', i < step - 1); });
    form.classList.toggle('at-first', step === 1);
    form.classList.toggle('at-last', step === 3);
    refreshLink();
  }
  $('[data-next]', form).addEventListener('click', function () { goStep(step + 1); });
  $('[data-back]', form).addEventListener('click', function () { goStep(step - 1); });
  form.addEventListener('change', refreshLink);
  form.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('is-bad'); refreshLink(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('[data-wa]', form).addEventListener('click', function (e) {
    var ok = true;
    var nm = fName, ph = fPhone;
    if (!nm.value.trim()) { nm.classList.add('is-bad'); ok = false; }
    if (!/^(\+?91)?[6-9]\d{9}$/.test(ph.value.replace(/[\s-]/g, ''))) { ph.classList.add('is-bad'); ok = false; }
    if (!ok) { e.preventDefault(); $('[data-summary]', form).textContent = 'Please add your name and a 10 digit mobile number first.'; (nm.value.trim() ? ph : nm).focus(); return; }
    refreshLink();
  });
  goStep(1);

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('[data-chat]'), launch = $('[data-chat-open]'), log = $('[data-chat-log]'), greeted = false;
  var waLink = '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
  var FALLBACK = "I'll pass this to the front desk, or tap " + waLink + '.';
  function hoursLine() { return 'Monday to Saturday, 10:00 AM to 7:00 PM. Sunday is by appointment only.'; }
  var RULES = [
    { k: ['open now', 'open today', 'are you open', 'closed'], a: function () { return 'Right now: ' + status().text + '. ' + hoursLine(); } },
    { k: ['timing', 'hour', 'time', 'when', 'sunday', 'saturday'], a: hoursLine },
    { k: ['where', 'address', 'location', 'direction', 'map', 'reach'], a: function () { return 'We are near SNES Euro Kids School, Thiruthiyad, Calicut City, Kerala 673004. <a href="https://www.google.com/maps/search/?api=1&query=Antara%20Dentistry%20Thiruthiyad%20Kozhikode" target="_blank" rel="noopener">Open in Google Maps</a>.'; } },
    { k: ['doctor', 'dentist', 'who', 'team', 'specialist'], a: function () { return 'Antara was founded by Dr. Anjana Krishnakumar, MDS (Periodontist) and Dr. Rahul Ravindran, MDS (Prosthodontist and Oral Implantologist). The team also includes Dr. Joseph Johnny, Dr. Sherin C Jose, Dr. Harshit Atul Kumar and Dr. Thejus G.'; } },
    { k: ['implant', 'denture', 'crown', 'bridge', 'missing'], a: function () { return 'Yes. Tooth replacement includes dental implants, dentures, crowns and bridges, and inlays and onlays. Dr. Rahul Ravindran is a Prosthodontist and Oral Implantologist.'; } },
    { k: ['child', 'kid', 'son', 'daughter', 'baby'], a: function () { return 'Yes. Children\'s dentistry covers preventive care, fillings and space maintainers, and behaviour management to make visits more comfortable for children.'; } },
    { k: ['gum', 'bleed', 'periodont', 'scaling', 'cleaning'], a: function () { return 'Gum care includes scaling and root planing, antibiotics when needed, gum surgery when gum disease is more serious, and maintenance visits. Dr. Anjana Krishnakumar is a Periodontist.'; } },
    { k: ['root canal', 'rct', 'pulp'], a: function () { return 'Yes. Endodontic care covers root canal treatment, pulp capping, retreatment and endodontic surgery.'; } },
    { k: ['brace', 'aligner', 'straight', 'ortho', 'retainer'], a: function () { return 'Yes. Orthodontics covers metal, ceramic or lingual braces, clear aligners, retainers and palatal expanders.'; } },
    { k: ['whiten', 'cosmetic', 'smile', 'filling'], a: function () { return 'Cosmetic care includes teeth whitening, tooth coloured fillings and bonded composite fillings.'; } },
    { k: ['laser'], a: function () { return 'Yes. Laser treatment is used on teeth and gums, as a less invasive option. Dr. Anjana Krishnakumar is certified in Laser Dentistry.'; } },
    { k: ['extract', 'wisdom', 'remove', 'surgery'], a: function () { return 'Yes. Extractions include wisdom teeth, alongside soft tissue surgery and bone grafting. Dr. Thejus G is an Oral and Maxillofacial Surgeon.'; } },
    { k: ['x ray', 'xray', 'x-ray', 'radiograph', 'cancer', 'screening'], a: function () { return 'The clinic offers dental X rays with proper protection, plus oral cancer screening. Dr. Joseph Johnny is an MDS in Oral Medicine & Radiology.'; } },
    { k: ['book', 'appointment', 'slot'], a: function () { return 'You can plan your visit in the booking card under \u201cPlan your visit\u201d on this page, or message us on ' + waLink + ' at +91 85906 02344.'; } },
    { k: ['phone', 'call', 'number', 'contact', 'email', 'whatsapp'], a: function () { return 'Call <a href="tel:+919497646895">+91 94976 46895</a> or <a href="tel:+919809514431">+91 98095 14431</a>, WhatsApp +91 85906 02344, or email antaradentistry@gmail.com.'; } },
    { k: ['antara', 'name', 'mean'], a: function () { return 'In Sanskrit, "Antara" means "within" or "internal".'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    if (/cost|price|fee|charge|how much|rate|insurance|emi|discount/.test(s)) return FALLBACK;
    for (var i = 0; i < RULES.length; i++) {
      for (var j = 0; j < RULES[i].k.length; j++) if (s.indexOf(RULES[i].k[j]) > -1) return RULES[i].a();
    }
    return FALLBACK;
  }
  function say(html, who) {
    var m = document.createElement('div');
    m.className = 'msg ' + who;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
    if (!reduce && m.animate) m.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE });
  }
  function ask(q) {
    if (!q.trim()) return;
    say(q, 'me');
    var a = answer(q);
    setTimeout(function () { say(a, 'bot'); }, reduce ? 0 : 380);
  }
  function openChat() {
    chat.hidden = false; launch.setAttribute('aria-expanded', 'true'); $('[data-concierge]').classList.add('is-open');
    if (!greeted) { greeted = true; say('Hello, welcome to Antara Dentistry. Ask me about timings, treatments, doctors or directions.', 'bot'); }
    if (!reduce && chat.animate) chat.animate([{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE });
    setTimeout(function () { $('#chat-input').focus({ preventScroll: true }); }, 50);
  }
  function closeChat() { if (chat.hidden) return; chat.hidden = true; launch.setAttribute('aria-expanded', 'false'); $('[data-concierge]').classList.remove('is-open'); }
  launch.addEventListener('click', function () { chat.hidden ? openChat() : closeChat(); });
  $('[data-chat-close]').addEventListener('click', closeChat);
  $$('[data-chat-quick] button').forEach(function (b) { b.addEventListener('click', function () { ask(b.textContent); }); });
  $('[data-chat-form]').addEventListener('submit', function (e) { e.preventDefault(); var inp = $('#chat-input'); ask(inp.value); inp.value = ''; });

  /* ---------- Hero entrance ---------- */
  if (!reduce && document.body.animate) {
    $$('.hero-copy > *').forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 110, easing: EASE, fill: 'backwards' });
    });
    $('.hero-photo').animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: 120, easing: EASE, fill: 'backwards' });
  }
})();
