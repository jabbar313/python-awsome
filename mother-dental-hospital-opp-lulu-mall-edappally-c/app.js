/* Mother Dental Hospital, Edappally: concept preview by Tayhami Labs.
   Vanilla JS, no network. Everything here only enhances content that is already in the HTML. */
(function () {
  'use strict';

  var WA = '919946752222';
  var TEL = '+919946752222';
  var TEL_SHOW = '+91 99467 52222';
  var OPEN_H = 10, CLOSE_H = 19; // Monday to Sunday, 10 AM to 7 PM (Asia/Kolkata)
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- banner height -> CSS var ---------- */
  var bar = $('.preview-bar');
  function setBH() { document.documentElement.style.setProperty('--bh', bar.offsetHeight + 'px'); }
  setBH();
  window.addEventListener('resize', setBH);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setBH);

  /* ---------- sticky header shadow ---------- */
  var head = $('.site-head');
  function onScroll() { head.classList.toggle('is-stuck', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Kolkata time + open badge ---------- */
  function ist() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    var h = parseInt(o.hour, 10) % 24, m = parseInt(o.minute, 10);
    return { day: wd, mins: h * 60 + m, y: +o.year, mo: +o.month - 1, d: +o.day };
  }
  function status() {
    var t = ist();
    if (t.mins >= OPEN_H * 60 && t.mins < CLOSE_H * 60) return { open: true, text: 'Open now · until 7 PM' };
    if (t.mins < OPEN_H * 60) return { open: false, text: 'Closed now · opens 10 AM today' };
    return { open: false, text: 'Closed now · opens 10 AM tomorrow' };
  }
  function paintStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.textContent = s.text;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* today's row in the hours table */
  var today = ist();
  $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === today.day); });

  /* ---------- scroll reveals (no opacity baked into CSS; JS hides only what is below the first screen) ---------- */
  var revealEls = $$('.reveal');
  var tiles = $$('.tile');
  function reveal(el, delay) {
    if (!el.classList.contains('pre')) return;
    el.style.transitionDelay = (delay || 0) + 'ms';
    el.classList.remove('pre');
    setTimeout(function () { el.style.transitionDelay = ''; }, (delay || 0) + 900);
  }
  if (!reduced && 'IntersectionObserver' in window) {
    var vh = window.innerHeight;
    revealEls.forEach(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.92) el.classList.add('pre');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        reveal(e.target, 0);
        // safety net: force the final state 2.6 s after it was triggered
        setTimeout(function () { e.target.classList.remove('pre'); }, 2600);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    revealEls.forEach(function (el) { if (el.classList.contains('pre')) io.observe(el); });

    /* STD-29DEC: treatment tiles, slow opener. Each tile still below the fold at load is held shut (.is-shut, added
       here, never in the markup). As it scrolls into view it opens: rises, its 3D picture is unveiled by a soft curtain,
       then the title and one-line explanation fade in. Tiles arriving together open one after another, 150 ms apart.
       Once per tile; 2.6 s force-open safety net after each trigger. */
    var openTile = function (t, delay) {
      if (!t.classList.contains('is-shut')) return;
      t.style.setProperty('--d', delay + 'ms');
      t.classList.remove('is-shut');
      setTimeout(function () { t.style.removeProperty('--d'); }, delay + 1700);
    };
    tiles.forEach(function (t) { if (t.getBoundingClientRect().top > vh) t.classList.add('is-shut'); });
    var tio = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        tio.unobserve(e.target);
        if (e.target.hidden) return;
        var t = e.target, d = n++ * 150;
        openTile(t, d);
        setTimeout(function () { openTile(t, 0); }, d + 2600);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    tiles.forEach(function (t) { if (t.classList.contains('is-shut')) tio.observe(t); });
    // fallback: anything still hidden that is already above the fold after scrolling stops
    var st;
    window.addEventListener('scroll', function () {
      clearTimeout(st);
      st = setTimeout(function () {
        $$('.pre').forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 0.9) reveal(el, 0); });
        $$('.tile.is-shut').forEach(function (t, i) { if (t.getBoundingClientRect().top < window.innerHeight * 0.9) openTile(t, i * 150); });
      }, 400);
    }, { passive: true });
  }
  window.addEventListener('beforeprint', function () { $$('.pre').forEach(function (el) { el.classList.remove('pre'); }); $$('.is-shut').forEach(function (el) { el.classList.remove('is-shut'); }); });

  /* ---------- treatment filter ---------- */
  var chips = $$('.chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $('#tiles').classList.toggle('is-filtered', f !== 'all');
      var n = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) {
          t.classList.remove('pre', 'is-shut');
          if (!reduced && t.animate) t.animate([{ transform: 'translateY(14px)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: n * 70, easing: 'cubic-bezier(.2,.7,.2,1)' });
          n++;
        }
      });
    });
  });

  /* ---------- STD-29DEC: scroll-linked strip (Doctors Talk; the doctors are a rotating ring since T-160 v3) ----------
     Based on Dr Vivek Amin's pinned clinic strip. With motion allowed the strip pins (sticky, 100svh) and the page
     scroll slides its track sideways: progress 0..1 across the pin maps to translate3d(-x). Scrolling up slides it back.
     Phones use a shorter pin (k < 1). If the pinned view would not fit the screen, the row stays a normal swipe row whose
     scrollLeft follows the page scroll instead. Drag, swipe, horizontal trackpad, arrow keys and the prev/next buttons
     all move the page scroll, so everything stays in sync. Reduced motion or no JS: a plain swipeable row.
     One passive, rAF-throttled scroll listener per strip; the wheel is never intercepted. */
  function strip(root) {
    var pin = $('.strip__pin', root), track = $('.strip__track', root), items = $$('[data-s-item]', track);
    var now = $('[data-s-now]', root), bar = $('.strip__bar span', root), prevB = $('[data-s-prev]', root), nextB = $('[data-s-next]', root);
    var sec = root.closest('section');
    var mode = reduced ? 'swipe' : 'pin', travel = 0, k = 1, curX = 0, raf = 0, off = 0, setLeft = -1;
    var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    var maxX = function () { return mode === 'pin' ? travel : Math.max(0, track.scrollWidth - track.clientWidth); };
    var posX = function () { return mode === 'pin' ? curX : track.scrollLeft; };
    var firstX = function () { return items[0].getBoundingClientRect().left - track.getBoundingClientRect().left; };
    function xOf(i) { return clamp(items[i].getBoundingClientRect().left - track.getBoundingClientRect().left - firstX(), 0, maxX()); }
    function current() {
      if (posX() >= maxX() - 4) return items.length - 1;
      var i = 0, x = posX() + 8;
      items.forEach(function (it, j) { if (xOf(j) <= x) i = j; });
      return i;
    }
    function paintUi() {
      var m = maxX(), seen = m ? posX() / m : 1;
      now.textContent = ('0' + (current() + 1)).slice(-2);
      bar.style.transform = 'scaleX(' + (0.12 + 0.88 * clamp(seen, 0, 1)).toFixed(4) + ')';
      prevB.disabled = posX() <= 4;
      nextB.disabled = posX() >= m - 4;
    }
    function progressLinked() {
      var r = root.getBoundingClientRect(), vh = window.innerHeight;
      return clamp((vh - r.top) / (vh + r.height), 0, 1);
    }
    function paint() {
      if (mode === 'pin') {
        var span = travel * k, p = span ? clamp(-root.getBoundingClientRect().top / span, 0, 1) : 0;
        curX = p * travel;
        track.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px, 0, 0)';
      } else if (mode === 'link') {
        var want = clamp(progressLinked() * maxX() + off, 0, maxX());
        if (Math.abs(track.scrollLeft - want) > 0.5) { setLeft = Math.round(want); track.scrollLeft = want; }
      }
      paintUi();
    }
    function measure() {
      if (mode === 'swipe') { paintUi(); return; }
      root.classList.remove('is-linked');
      root.classList.add('is-pinned'); if (sec) sec.classList.add('has-pin');
      mode = 'pin';
      track.style.transform = 'none';
      // would the pinned view fit this screen? if not, fall back to a scroll-linked swipe row
      var fits = pin.scrollHeight <= pin.clientHeight + 2;
      if (!fits) {
        root.classList.remove('is-pinned'); if (sec) sec.classList.remove('has-pin');
        root.classList.add('is-linked'); root.style.height = '';
        mode = 'link';
        paint();
        return;
      }
      k = window.innerWidth <= 760 ? 0.6 : 1;
      travel = Math.max(0, track.offsetWidth - pin.clientWidth);
      root.style.height = (pin.offsetHeight + travel * k) + 'px';
      paint();
    }
    function go(i, instant) {
      i = clamp(i, 0, items.length - 1);
      var x = xOf(i);
      if (mode === 'pin') window.scrollTo({ top: window.pageYOffset + root.getBoundingClientRect().top + x * k, behavior: instant ? 'instant' : 'smooth' });
      else track.scrollTo({ left: x, behavior: (reduced || instant) ? 'auto' : 'smooth' });
    }
    prevB.addEventListener('click', function () { go(current() - 1); });
    nextB.addEventListener('click', function () { go(posX() >= maxX() - 4 ? items.length : current() + 1); });
    track.addEventListener('keydown', function (e) {
      if (e.target !== track) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
    });
    // swipe row (link / swipe modes): a user swipe shifts the scroll-linked position by the same amount
    track.addEventListener('scroll', function () {
      if (mode === 'link') {
        if (setLeft >= 0 && Math.abs(track.scrollLeft - setLeft) <= 1) setLeft = -1;
        else off = track.scrollLeft - progressLinked() * maxX();
      }
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintUi(); });
    }, { passive: true });
    window.addEventListener('scroll', function () { if (mode !== 'swipe' && !raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measure); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if (mode !== 'swipe') {
      // pinned: drag or swipe sideways on the track moves the page scroll by the same distance
      var sx = 0, sy = 0, sTop = 0, drag = false, moved = false;
      track.addEventListener('pointerdown', function (e) {
        if (mode !== 'pin' || e.button > 0) return;
        drag = true; moved = false; sx = e.clientX; sy = e.clientY; sTop = window.pageYOffset;
      }, { passive: true });
      window.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          if (Math.abs(dy) > Math.abs(dx)) { drag = false; return; }
          moved = true; track.classList.add('is-dragging');
        }
        window.scrollTo({ top: sTop - dx * k, behavior: 'instant' });
      }, { passive: true });
      var end = function () { drag = false; track.classList.remove('is-dragging'); };
      window.addEventListener('pointerup', end, { passive: true });
      window.addEventListener('pointercancel', end, { passive: true });
      track.addEventListener('dragstart', function (e) { e.preventDefault(); });
      // horizontal trackpad swipe over the pinned strip
      track.addEventListener('wheel', function (e) {
        if (mode === 'pin' && Math.abs(e.deltaX) > Math.abs(e.deltaY)) window.scrollBy({ top: e.deltaX * k, behavior: 'instant' });
      }, { passive: true });
      // keyboard: tabbing onto an item off to the side scrolls the page until it is in view
      track.addEventListener('focusin', function (e) {
        if (mode !== 'pin') return;
        var it = e.target.closest('[data-s-item]'); if (!it) return;
        pin.scrollLeft = 0;
        var r = it.getBoundingClientRect();
        if (r.left < 0 || r.right > pin.clientWidth) go(items.indexOf(it), true);
      });
      // off-screen pictures sit behind the pin's clip, where native lazy-loading fetches them late: load them early
      if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          $$('img', track).forEach(function (im) { im.loading = 'eager'; });
          near.disconnect();
        }, { rootMargin: '150% 0px' });
        near.observe(root);
      }
    }
    measure();
  }
  $$('[data-strip]').forEach(strip);

  /* ---------- T-160 (v3): "Our doctors", a rotating 3D ring of the clinic's own doctor photos ----------
     The 13 cards sit on a ring: the front doctor is full size and flat, the neighbours turn away behind it (perspective,
     rotateY, translateZ), shrink with depth and fade into the page. No pin: the page scrolls past freely.
     - Turns by itself: one doctor every 3.5 s (an 800 ms eased turn), looping 13 -> 1. Only while the ring is on screen
       and the tab is visible (IntersectionObserver + visibilitychange); it starts with no input.
     - Page scroll steps it too: while the ring is on screen, every `step` px of scroll (down = forward, up = back) turns
       it one doctor. Auto-rotation waits while scrolling and resumes 1.5 s after the scroll stops, so the two never
       fight. A jump of almost a screen in one event (an anchor link, a script) is not counted. The wheel is never held.
     - Mouse hover over a card, touch, drag and keyboard focus pause it; it resumes 3 s after. Drag or swipe turns it with
       the finger and settles on a doctor; a tap on a side card brings it to the front. Prev/next, the dots and the arrow
       keys turn it; the pause button stops it until pressed again.
     - Reduced motion or no JS: the plain swipeable row of all 13 (prev/next scroll it); no rotation, no 3D.
     Technique after the Mazhuvenchery v4 ring (T-152). */
  (function () {
    var sec = $('[data-dring]');
    if (!sec) return;
    var track = $('[data-dring-track]', sec), items = $$('.doc', track), N = items.length;
    var ctrl = $('[data-dring-ctrl]', sec), nowEl = $('[data-dring-now]', sec), countEl = $('[data-dring-count]', sec);
    var prevB = $('[data-dring-prev]', sec), nextB = $('[data-dring-next]', sec), pauseB = $('[data-dring-pause]', sec);
    var dotsBox = $('[data-dring-dots]', sec);
    var near = 'IntersectionObserver' in window && new IntersectionObserver(function (en) {   // load the cards behind early
      if (!en[0].isIntersecting) return;
      $$('img', track).forEach(function (im) { im.loading = 'eager'; });
      near.disconnect();
    }, { rootMargin: '150% 0px' });
    if (near) near.observe(sec);
    ctrl.hidden = false;
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    var live = !reduced && 'IntersectionObserver' in window && 'requestAnimationFrame' in window && N > 2;
    if (!live) {   // plain row: prev/next scroll it by one card
      countEl.hidden = true; pauseB.hidden = true;
      var rowGo = function (dir) { var w = items[0].offsetWidth + parseFloat(getComputedStyle(track).columnGap || 0); track.scrollBy({ left: dir * w, behavior: reduced ? 'auto' : 'smooth' }); };
      prevB.addEventListener('click', function () { rowGo(-1); });
      nextB.addEventListener('click', function () { rowGo(1); });
      track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); rowGo(e.key === 'ArrowRight' ? 1 : -1); } });
      return;
    }

    var EVERY = 3500, TURN = 800, AFTER_SCROLL = 1500, AFTER_TOUCH = 3000;
    var pos = 0, target = 0, tw = null, raf = 0, front = -1, cw = 300, step = 120;
    var inView = false, hovered = false, touching = false, kbFocus = false, userPaused = false, drag = null;
    var nextAuto = 0, timer = 0, lastY = window.scrollY, acc = 0;
    var mod = function (i) { return ((i % N) + N) % N; };
    var inOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var out = function (t) { return 1 - Math.pow(1 - t, 3); };
    sec.classList.add('is-live');
    track.setAttribute('aria-label', track.getAttribute('aria-label') + ', turning by itself; hover, touch or focus pauses it');

    // dots: one per doctor
    dotsBox.innerHTML = items.map(function (it, i) {
      return '<button type="button" class="dring__dot" data-i="' + i + '" aria-label="Show ' + $('.doc__name', it).textContent.replace(/"/g, '') + '"></button>';
    }).join('');
    dotsBox.hidden = false;
    var dots = $$('.dring__dot', dotsBox);

    function place() {
      var phone = track.clientWidth < 640;
      var th1 = phone ? 40 : 32, thn = phone ? 24 : 22, R = cw * (phone ? 1.15 : 1.7), extra = cw * (phone ? 0.1 : 0.28);
      var f0 = phone ? 1.5 : 2.2, f1 = phone ? 2.45 : 3.15;
      items.forEach(function (it, i) {
        var d = mod(i - pos);
        if (d > N / 2) d -= N;                       // signed distance from the front, wraps around the ring
        var ad = Math.abs(d), s = d < 0 ? -1 : 1;
        var deg = s * (Math.min(ad, 1) * th1 + Math.max(0, ad - 1) * thn), rad = deg * Math.PI / 180;
        var x = R * Math.sin(rad) + s * Math.max(0, ad - 1) * extra, z = R * (Math.cos(rad) - 1);
        var o = Math.min(1, Math.max(0, (f1 - ad) / (f1 - f0)));
        it.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + deg.toFixed(2) + 'deg)';
        it.style.opacity = o < 1 ? o.toFixed(3) : '';
        it.style.visibility = o < 0.02 ? 'hidden' : '';
        it.style.zIndex = String(100 - Math.round(ad * 10));
        it.style.setProperty('--veil', Math.min(0.62, ad * (phone ? 0.36 : 0.26)).toFixed(3));
      });
      var f = mod(Math.round(pos));
      if (f !== front) {
        front = f;
        items.forEach(function (it, i) { it.classList.toggle('is-front', i === f); it.setAttribute('aria-hidden', i === f ? 'false' : 'true'); });
        dots.forEach(function (b, i) { b.classList.toggle('is-on', i === f); b.setAttribute('aria-current', i === f ? 'true' : 'false'); });
        nowEl.textContent = String(f + 1);
        sec.dataset.front = f;
      }
      sec.dataset.pos = pos.toFixed(3);
    }
    function frame(t) {
      raf = 0;
      if (!tw) return;
      var k = Math.min(1, Math.max(0, (t - tw.t0) / tw.dur));
      pos = tw.from + (tw.to - tw.from) * tw.ease(k);
      place();
      if (k < 1) raf = requestAnimationFrame(frame); else { tw = null; pos = target; }
    }
    function turnTo(t, dur, ease) {
      target = t;
      tw = { from: pos, to: t, t0: performance.now(), dur: dur, ease: ease };
      if (!raf) raf = requestAnimationFrame(frame);
    }
    // n doctors forward (n > 0) or back; src: 'auto' | 'scroll' | 'user'
    function turn(n, src) {
      if (!n) return;
      var moving = !!tw;
      turnTo(target + n, src === 'scroll' ? 700 : Math.min(1100, TURN + (Math.abs(n) - 1) * 60), moving || src === 'scroll' ? out : inOut);
      if (src !== 'auto') hold(src === 'scroll' ? AFTER_SCROLL : AFTER_TOUCH);
    }
    function goIndex(i) { var d = mod(i - mod(target)); if (d > N / 2) d -= N; turn(d, 'user'); }
    // the next auto turn waits at least ms from now
    function hold(ms) { var t = performance.now() + ms; if (t > nextAuto) nextAuto = t; }

    // auto-rotation: a light 10 Hz check while the ring is on screen and the tab is visible
    function canAuto() { return inView && !document.hidden && !hovered && !touching && !drag && !kbFocus && !userPaused; }
    function tick() {
      var t = performance.now();
      sec.dataset.auto = canAuto() ? 'on' : 'off';
      if (!canAuto() || t < nextAuto) return;
      turn(1, 'auto');
      nextAuto = t + EVERY;
    }
    function runTimer() {
      var want = inView && !document.hidden;
      if (want && !timer) timer = setInterval(tick, 100);
      else if (!want && timer) { clearInterval(timer); timer = 0; }
      sec.dataset.auto = canAuto() ? 'on' : 'off';
    }
    new IntersectionObserver(function (en) {
      var was = inView;
      inView = en[0].isIntersecting;
      if (inView && !was) { nextAuto = 0; hold(1200); acc = 0; }
      runTimer();
    }, { rootMargin: '-10% 0px -10% 0px' }).observe(track);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) hold(1200); runTimer(); });

    // page scroll: while the ring is on screen, every `step` px turns it one doctor (down = forward, up = back)
    window.addEventListener('scroll', function () {
      var y = window.scrollY, d = y - lastY;
      lastY = y;
      if (!inView || drag) { acc = 0; return; }
      if (Math.abs(d) > innerHeight * 0.9) { acc = 0; return; }   // a jump, not a scroll
      hold(AFTER_SCROLL);
      acc += d;
      var n = 0;
      while (acc >= step) { n++; acc -= step; }
      while (acc <= -step) { n--; acc += step; }
      turn(n, 'scroll');
    }, { passive: true });

    // hover (mouse over a card), keyboard focus: pause; resume a moment after
    track.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var on = !!e.target.closest('.doc');
      if (hovered && !on) hold(AFTER_TOUCH);
      hovered = on; runTimer();
    });
    track.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse' && hovered) { hovered = false; hold(AFTER_TOUCH); runTimer(); }
    });
    var kbFocused = function (el) { try { return el.matches(':focus-visible'); } catch (err) { return false; } };   // older Safari
    sec.addEventListener('focusin', function (e) { if (kbFocused(e.target)) { kbFocus = true; runTimer(); } });
    sec.addEventListener('focusout', function () { if (kbFocus) { kbFocus = false; hold(AFTER_TOUCH); runTimer(); } });

    // drag / swipe: the ring follows the pointer (about one card width = one doctor), then settles on a doctor.
    // touch-action: pan-y leaves vertical swipes to the page (and so to the scroll step above).
    track.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      if (e.pointerType !== 'mouse') touching = true;
      drag = { id: e.pointerId, x: e.clientX, p: pos, f: Math.round(pos), dx: 0, on: false, card: e.target.closest('.doc'), touch: e.pointerType !== 'mouse' };
      runTimer();
    });
    track.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(drag.dx) < 8) return;
        drag.on = true;
        tw = null;
        drag.p = pos; drag.x = e.clientX; drag.dx = 0;
        sec.classList.add('is-dragging');
        try { track.setPointerCapture(e.pointerId); } catch (err) { /* pointer gone */ }
      }
      pos = drag.p - drag.dx / (cw * 0.8);
      target = pos;
      place();
    });
    function endDrag(e, cancelled) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag; drag = null;
      if (d.touch) touching = false;
      sec.classList.remove('is-dragging');
      if (d.on) {
        var t = Math.round(pos);
        if (Math.abs(d.dx) > 30 && t === d.f) t += d.dx < 0 ? 1 : -1;
        target = pos;
        turnTo(t, 600, out);
      } else if (!cancelled && d.card && !d.card.classList.contains('is-front')) {
        goIndex(items.indexOf(d.card));   // a tap or click on a side card brings it to the front
      }
      hold(AFTER_TOUCH);
      runTimer();
    }
    track.addEventListener('pointerup', function (e) { endDrag(e, false); });
    track.addEventListener('pointercancel', function (e) { endDrag(e, true); });

    prevB.addEventListener('click', function () { turn(-1, 'user'); });
    nextB.addEventListener('click', function () { turn(1, 'user'); });
    dotsBox.addEventListener('click', function (e) { var b = e.target.closest('.dring__dot'); if (b) goIndex(+b.dataset.i); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1, 'user'); }
    });
    pauseB.addEventListener('click', function () {
      userPaused = !userPaused;
      pauseB.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
      pauseB.setAttribute('aria-label', userPaused ? 'Play rotation' : 'Pause rotation');
      sec.classList.toggle('is-paused', userPaused);
      if (!userPaused) hold(600);
      runTimer();
    });

    // sizes: card width from CSS; every card as tall as the tallest, the stage as tall as a card plus room for the shadow
    function measure() {
      cw = items[0].offsetWidth;
      step = Math.round(Math.min(140, Math.max(100, innerHeight * 0.14)));
      sec.style.removeProperty('--card-h');
      var h = 0;
      items.forEach(function (it) { h = Math.max(h, it.offsetHeight); });
      sec.style.setProperty('--card-h', h + 'px');
      place();
    }
    measure();
    window.addEventListener('resize', function () { requestAnimationFrame(measure); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    runTimer();
  })();

  /* ---------- side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet);
  var sTitle = $('#sheet-title'), sCat = $('#sheet-cat'), sBody = $('#sheet-body'), sDocs = $('#sheet-docs'), sWa = $('#sheet-wa'), sBook = $('#sheet-book');
  var lastFocus = null, currentTx = null;
  function openSheet(tile) {
    lastFocus = document.activeElement;
    var t = $('.tile__t', tile).textContent;
    currentTx = tile;
    sTitle.textContent = t;
    sCat.textContent = $('.tile__cat', tile).textContent;
    var more = $('.tile__more', tile);
    sBody.innerHTML = '';
    $$('p:not(.tile__who), ul', more).forEach(function (n) { sBody.appendChild(n.cloneNode(true)); });
    var who = $('.tile__who', more);
    sDocs.textContent = who ? who.textContent : '';
    sDocs.hidden = !who;
    sWa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Mother Dental Hospital Edappally, I have a question about ' + t + '.');
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    panel.scrollTop = 0;
    setTimeout(function () { $('.sheet__close', sheet).focus(); }, 30);
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  tiles.forEach(function (tile) { $('.tile__btn', tile).addEventListener('click', function () { openSheet(tile); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); closeChat(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  var TX_VALUE = { orthodontic: 'Orthodontic treatment', aligners: 'Clear aligners', endodontic: 'Root canal treatment', fixed: 'Fixed restorative treatment', implants: 'Dental implants', fullmouth: 'Full mouth rehabilitation', perio: 'Periodontic treatment', surgery: 'Oral and maxillofacial surgery', cosmetic: 'Cosmetic treatment', smile: 'Smile designing', general: 'General dentistry', kids: "Children's dentistry", radiology: 'Oral medicine and radiology' };
  sBook.addEventListener('click', function () {
    var id = currentTx && currentTx.getAttribute('data-id');
    var inp = $('input[name="treatment"][value="' + (TX_VALUE[id] || '').replace(/"/g, '\\"') + '"]');
    if (inp) inp.checked = true;
    closeSheet();
    goStep(2);
    $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- booking widget (sends nothing) ---------- */
  var form = $('#booker');
  var steps = $$('.step', form), dots = $$('.booker__steps li', form);
  var cur = 1;
  function goStep(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    dots.forEach(function (d) { d.classList.toggle('is-on', +d.getAttribute('data-dot') <= n); });
    if (n === 3) buildLink();
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.min(3, cur + 1)); var l = $('.step.is-active legend', form); if (l) { l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true }); } }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.max(1, cur - 1)); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  // next 14 days; today only if there is still time before closing
  var daysBox = $('#days');
  (function buildDays() {
    var t = ist();
    var base = new Date(Date.UTC(t.y, t.mo, t.d));
    var start = t.mins < CLOSE_H * 60 - 60 ? 0 : 1;
    var html = '';
    for (var i = start; i < start + 14; i++) {
      var d = new Date(base.getTime() + i * 86400000);
      var name = DAYS[d.getUTCDay()];
      var label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : name.slice(0, 3);
      var value = name + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
      html += '<label class="day"><input type="radio" name="day" value="' + value + '"' + (i === start ? ' checked' : '') + '><span>' + label + '<b>' + d.getUTCDate() + '</b>' + MONTHS[d.getUTCMonth()] + '</span></label>';
    }
    daysBox.insertAdjacentHTML('beforeend', html);
  })();

  function val(name) { var i = $('input[name="' + name + '"]:checked', form); return i ? i.value : ''; }
  function buildLink() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var lines = ['Hello Mother Dental Hospital Edappally, I would like to book a visit.', 'Treatment: ' + val('treatment'), 'Day: ' + val('day'), 'Session: ' + val('session')];
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    $('#wa-go').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    $('#summary').innerHTML = '<strong>' + esc(val('treatment')) + '</strong><br>' + esc(val('day')) + ', ' + esc(val('session')) + (name ? '<br>For ' + esc(name) : '') + (phone ? ', ' + esc(phone) : '');
  }
  form.addEventListener('input', function () { if (cur === 3) buildLink(); });
  form.addEventListener('change', function () { if (cur === 3) buildLink(); });

  /* ---------- AI receptionist demo (scripted, no network) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), cin = $('#chat-in');
  var greeted = false;
  function add(text, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (who === 'bot') m.innerHTML = text; else m.textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function openChat() {
    cpanel.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (!greeted) { greeted = true; add('Hello! I can help with timings, location, treatments and doctors at Mother Dental Hospital, Edappally. What would you like to know?', 'bot'); }
    setTimeout(function () { cin.focus(); }, 50);
  }
  function closeChat() { if (cpanel.hidden) return; cpanel.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
  fab.addEventListener('click', function () { if (cpanel.hidden) openChat(); else closeChat(); });
  $('#chat-x').addEventListener('click', closeChat);

  var waLink = '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
  var telLink = '<a href="tel:' + TEL + '">' + TEL_SHOW + '</a>';
  var RULES = [
    { k: /(emergenc|severe|swell|bleeding a lot|accident|urgent)/, a: function () { return 'For anything urgent, please call the clinic directly on ' + telLink + '.'; } },
    { k: /(time|timing|hour|open|close|when.*(come|visit)|sunday|today)/, a: function () { var s = status(); return 'We are open every day, Monday to Sunday, 10 AM to 7 PM. Right now: ' + s.text.replace(' · ', ', ') + '.'; } },
    { k: /(where|address|location|locat|direction|map|lulu|reach)/, a: function () { return 'We are on the Ground Floor, RAK Tower, opposite Lulu Mall, Edappally, Ernakulam 682024. <a href="https://www.google.com/maps/search/?api=1&query=Mother%20Dental%20Hospital%20RAK%20Tower%20Opp%20Lulu%20Mall%20Edappally%20Kochi" target="_blank" rel="noopener">Open in Google Maps</a>.'; } },
    { k: /(book|appointment|slot|reserve)/, a: function () { return 'You can pick a treatment, day and session in the <a href="#book">booking section</a>; it prepares a WhatsApp message for you. Or message us directly on ' + waLink + '.'; } },
    { k: /(phone|call|number|contact|whatsapp|email|mail)/, a: function () { return 'Call or WhatsApp the Edappally branch on ' + telLink + '. Email: <a href="mailto:info@motherdentalhospital.in">info@motherdentalhospital.in</a>.'; } },
    { k: /(orthodont|brace|aligner|invisalign|spark|straight|crooked)/, a: function () { return 'We offer braces and retainers, and clear aligners including Invisalign and Spark Clear Aligners. Our orthodontists are Dr Vimal Mary Varghese and Dr Divya Chandrasekaran (BDS, MDS).'; } },
    { k: /(root canal|endodont|nerve|toothache|tooth pain)/, a: function () { return 'Root canal treatment is done by our endodontists, Dr Ganesh and Dr Silna (BDS, MDS). It is usually done in 1 or 2 visits. If you are in pain now, call ' + telLink + '.'; } },
    { k: /(gum|periodont|bleed|bad breath|cleaning|scaling)/, a: function () { return 'For gum care, Dr Sreelakshmi (BDS, MDS) is our periodontist. We also offer advanced teeth cleaning as part of general dentistry.'; } },
    { k: /(child|kid|baby|pedo|paedo|son|daughter)/, a: function () { return 'Dr Shemnidha Saleem (BDS, MDS) is our paedodontist, and sees children for check-ups, exams and treatment.'; } },
    { k: /(implant|missing tooth|missing teeth|replace)/, a: function () { return 'We offer dental implants from a single tooth to full mouth implants, starting with a full mouth check-up and digital scanning.'; } },
    { k: /(whiten|veneer|cosmetic|smile design|hollywood|yellow|stain)/, a: function () { return 'Cosmetic options include Philips Zoom teeth whitening, porcelain veneers and Digital Smile Design.'; } },
    { k: /(wisdom|extract|surgery|jaw)/, a: function () { return 'Our oral and maxillofacial surgery team handles wisdom tooth extraction, dental implants, corrective jaw surgery and facial trauma reconstruction.'; } },
    { k: /(crown|bridge|zirconia|filling|broken|chipped)/, a: function () { return 'We do fixed restorations such as crowns (including zirconia crowns) and bridges, matched to your natural teeth.'; } },
    { k: /(x-?ray|cbct|scan)/, a: function () { return 'We use digital scanning, digital X-rays and CBCT for diagnosis and planning.'; } },
    { k: /(doctor|dentist|specialist|team|who)/, a: function () { return 'Our specialists include orthodontists Dr Vimal Mary Varghese and Dr Divya Chandrasekaran, periodontist Dr Sreelakshmi, endodontists Dr Ganesh and Dr Silna, and paedodontist Dr Shemnidha Saleem. Please call to confirm who is consulting at Edappally on your day.'; } },
    { k: /(treatment|service|offer|do you do)/, a: function () { return 'Orthodontics and clear aligners, root canal treatment, crowns and bridges, dental implants, full mouth rehabilitation, gum care, oral surgery, cosmetic treatment, smile designing, general dentistry, children’s dentistry, and digital X-rays and CBCT. <a href="#treatments">See all treatments</a>.'; } },
    { k: /(cost|price|fee|charge|expens|emi|how much|rate)/, a: function () { return 'Before any treatment, our team gives you the complete plan with the cost and timeline. For a specific fee, I’ll pass this to the front desk, or tap ' + waLink + ' to ask them directly.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! Ask me about timings, location, treatments or doctors.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return 'I’ll pass this to the front desk, or tap ' + waLink + ' to ask them directly.';
  }
  function ask(q) {
    q = (q || '').trim(); if (!q) return;
    add(q, 'me');
    var typing = add('Typing…', 'bot'); typing.classList.add('msg--typing');
    setTimeout(function () { typing.classList.remove('msg--typing'); typing.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, reduced ? 50 : 650);
  }
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(cin.value); cin.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a) closeChat(); });

  // tuck the bubble away while the booking form is on screen on small screens
  if ('IntersectionObserver' in window) {
    var bio = new IntersectionObserver(function (en) {
      var small = window.innerWidth <= 760;
      chat.classList.toggle('is-tucked', small && en[0].isIntersecting && cpanel.hidden);
    }, { threshold: 0.25 });
    bio.observe($('.booker'));
  }
  // T-160 v3: on small screens the bubble fades out while the doctors ring's dots pass through its corner
  var awayRaf = 0;
  function away() {
    awayRaf = 0;
    var dts = $('.dring.is-live [data-dring-dots]'), on = false;
    if (dts && window.innerWidth <= 760 && cpanel.hidden) { var r = dts.getBoundingClientRect(); on = r.top < window.innerHeight - 60 && r.bottom > window.innerHeight - 150; }
    chat.classList.toggle('is-away', on);
  }
  window.addEventListener('scroll', function () { if (!awayRaf) awayRaf = requestAnimationFrame(away); }, { passive: true });
  window.addEventListener('resize', away);
})();
