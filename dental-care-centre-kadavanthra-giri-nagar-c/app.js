/* Dental Care Centre, Kadavanthra: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '919847019785';
  var PHONE_LABEL = '+91 98470 19785';
  var LANDLINE_LABEL = '0484 296 5785';
  var ADDRESS = 'House no. 269, Giri Nagar Housing Colony, Giri Nagar, Kadavanthra, Kochi 682020';
  var HOURS_TEXT = 'Monday to Saturday, 9 AM to 8 PM. Sunday closed.';
  var OPEN_MIN = 9 * 60, CLOSE_MIN = 20 * 60;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }
  function pad2(n) { return ('0' + n).slice(-2); }

  document.documentElement.classList.add('js');

  /* ---------- Fixed top offset ---------- */
  var top = $('#site-top');
  function topH() { return top.offsetHeight; }
  function setTop() { document.documentElement.style.setProperty('--top-h', topH() + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header condense ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:60px;pointer-events:none';
  document.body.prepend(sentinel);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { header.classList.toggle('is-condensed', !en[0].isIntersecting); }).observe(sentinel);
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    if (open) $$('a', nav).forEach(function (a, i) { anim(a, [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 40, easing: EASE, fill: 'backwards' }); });
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Time in Asia/Kolkata: live status + today's row ---------- */
  function kolkataNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      return { day: day, min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }
  function statusText() {
    var n = kolkataNow();
    var openDay = n.day !== 0;
    if (openDay && n.min >= OPEN_MIN && n.min < CLOSE_MIN) return { open: true, t: 'Open now, until 8 PM' };
    if (openDay && n.min < OPEN_MIN) return { open: false, t: 'Closed now, opens 9 AM' };
    var nextIsMonday = n.day === 6 || n.day === 0;
    return { open: false, t: nextIsMonday ? 'Closed now, opens Monday 9 AM' : 'Closed now, opens 9 AM tomorrow' };
  }
  function paintStatus() {
    var s = statusText();
    var cut = s.t.indexOf(', ');
    var html = '<span class="status__t"><span class="nw">' + esc(s.t.slice(0, cut + 1)) + '</span> <span class="nw">' + esc(s.t.slice(cut + 2)) + '</span></span>';
    $$('[data-status]').forEach(function (el) {
      el.innerHTML = html;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
    var d = kolkataNow().day;
    $$('.hours-table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === d); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Hero entry (no opacity baked into CSS; 2.6 s safety net) ---------- */
  $$('[data-hero]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: 80 + i * 110, easing: EASE, fill: 'backwards' });
  });

  /* ---------- Scroll reveals (only below the fold) ---------- */
  if ('IntersectionObserver' in window && !reduced) {
    var revIO = new IntersectionObserver(function (en) {
      var batch = 0;
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        revIO.unobserve(e.target);
        anim(e.target, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: batch++ * 110, easing: EASE, fill: 'backwards' });
      });
    }, { rootMargin: '0px 0px 12% 0px' });
    $$('[data-reveal]').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) revIO.observe(el); });
  }
  setTimeout(function () {
    if (!document.getAnimations) return;
    document.getAnimations().forEach(function (a) { if (a.effect && a.effect.getComputedTiming && a.playState === 'running' && a.effect.getTiming().iterations !== Infinity) { try { a.finish(); } catch (e) {} } });
  }, 2600);

  /* ---------- Treatment data (text comes from the tiles, so it reads without JS too) ---------- */
  var TX = {};
  $$('.tile').forEach(function (t) {
    var k = t.getAttribute('data-tx');
    TX[k] = { title: $('.tile__title', t).textContent, line: $('.tile__line', t).textContent, more: $('.tile__more', t).innerHTML, alt: $('img', t).alt };
  });
  $$('.slide').forEach(function (s) { var k = s.getAttribute('data-tx'); if (TX[k]) TX[k].tag = $('.tag', s).textContent; });

  /* ---------- Treatments strip: page scroll moves it sideways (pinned), plus buttons, dots, drag, keys, slow autoplay ---------- */
  var strip = $('#treatments'), pin = $('.strip__pin', strip), vp = $('#strip-viewport'), track = $('#strip-track');
  var head = $('.strip__head', strip), foot = $('.strip__foot', strip);
  var slides = $$('.slide', track), dotsBox = $('#strip-dots'), now = $('#strip-now'), bar = $('#strip-bar');
  var prevB = $('[data-strip-prev]'), nextB = $('[data-strip-next]'), pauseB = $('[data-strip-pause]');
  var canPin = !reduced && typeof requestAnimationFrame === 'function';
  var pinned = false, travel = 0, curX = 0, K = 1, raf = 0, paused = false, lastInput = Date.now(), dragMoved = false;
  var stops = [], trans = [], want = -1, lastC = -1;
  track.style.position = 'relative';
  var padL = function () { return slides[0].offsetLeft; };
  var posX = function () { return pinned ? curX : vp.scrollLeft; };
  var maxX = function () { return pinned ? travel : vp.scrollWidth - vp.clientWidth; };
  // The current slide is the first card at least half on screen: slide i hands over to slide i + 1 (trans[i]) once
  // its centre passes the screen edge. On very wide screens the line moves into the side margin, so the card lined
  // up with the heading counts, not the one hanging in the margin. While pinned, the last cards can never be first
  // on screen, so their hand-overs are spread over the end of the travel at least ~150 px apart (more than one wheel
  // notch): the counter still reads 08, 09, 10. stops[i] is where Next, Prev, dots, keys and autoplay put slide i:
  // lined up with the heading, or the middle of its range at the end of the pin.
  function makeStops() {
    var m = maxX(), n = slides.length, w = slides[0].offsetWidth, L = padL();
    var step = n > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : w;
    var line = Math.max(0, L - step / 2), g = Math.min(step / 2, Math.max(150, step * 0.36), m / n);
    trans = [];
    for (var i = 0; i < n - 1; i++) {
      var t = slides[i].offsetLeft + w / 2 - line;
      trans.push(pinned ? Math.min(t, m - (n - 1.5 - i) * g) : t);
    }
    stops = slides.map(function (s, i) {
      var x = Math.max(0, Math.min(m, s.offsetLeft - L));
      if (!pinned) return x;
      var lo = i ? trans[i - 1] : -1, hi = i < n - 1 ? trans[i] : m;
      return x > lo && x <= hi ? x : (i === n - 1 ? m : Math.round((lo + hi) / 2));
    });
  }
  function currentSlide() {
    if (!stops.length) makeStops();
    var x = posX(), i = 0;
    // In the swipe row the last two cards share the end position on a wide screen. A slide asked for by Next, Prev,
    // a dot or a key stays current while the row sits on its stop, so Next reads 08, 09, 10 there too.
    if (!pinned && want >= 0 && Math.abs(x - stops[want]) <= 4) return want;
    while (i < trans.length && x > trans[i]) i++;
    return i;
  }
  var dots = slides.map(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Show ' + $('h3', s).textContent);
    b.addEventListener('click', function () { lastInput = Date.now(); go(i); });
    dotsBox.appendChild(b);
    return b;
  });
  function paintStrip() {
    var c = currentSlide(), m = maxX(), x = posX();
    if (c !== lastC) {
      lastC = c;
      now.textContent = pad2(c + 1);
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === c ? 'true' : 'false'); });
      slides.forEach(function (s, i) { s.classList.toggle('is-current', i === c); });
    }
    bar.style.transform = 'scaleX(' + (m > 0 ? Math.max(.06, x / m) : 1).toFixed(4) + ')';
    prevB.disabled = c === 0 && x <= 4;
    nextB.disabled = c === slides.length - 1 && x >= m - 4;
  }
  function slideX(i) { if (!stops.length) makeStops(); return stops[i]; }
  function go(i, instant) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (pinned) {
      var y = window.pageYOffset + strip.getBoundingClientRect().top - topH() + slideX(i) * K;
      window.scrollTo({ top: Math.round(y) + 1, behavior: (instant || reduced) ? 'auto' : 'smooth' });
    } else {
      want = i;
      vp.scrollTo({ left: slideX(i), behavior: reduced ? 'auto' : 'smooth' });
      paintStrip();
    }
  }
  prevB.addEventListener('click', function () { lastInput = Date.now(); go(currentSlide() - 1); });
  nextB.addEventListener('click', function () { lastInput = Date.now(); go(currentSlide() + 1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(currentSlide() + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(currentSlide() - 1); }
  });
  vp.addEventListener('scroll', function () { if (!pinned && !raf) raf = requestAnimationFrame(function () { raf = 0; paintStrip(); }); }, { passive: true });
  // A swipe, drag or wheel on the row itself hands the counter back to the scroll position.
  ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) { vp.addEventListener(ev, function () { want = -1; }, { passive: true }); });

  function paintPin() {
    var dist = travel * K;
    var p = dist ? Math.min(1, Math.max(0, (topH() - strip.getBoundingClientRect().top) / dist)) : 0;
    curX = p * travel;
    track.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px, 0, 0)';
    paintStrip();
  }
  function unpin() {
    pinned = false;
    strip.classList.remove('is-pinned');
    strip.style.height = '';
    strip.style.removeProperty('--pic-h');
    track.style.transform = '';
    vp.style.touchAction = '';
    curX = 0;
    pauseB.hidden = true;
    makeStops();
    paintStrip();
  }
  // The small viewport height (100svh), so a phone's sliding address bar never pushes cards under the bottom bar.
  var svhProbe = document.createElement('div');
  svhProbe.setAttribute('aria-hidden', 'true');
  svhProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
  document.body.appendChild(svhProbe);
  // Pin only when every card fits the screen whole: the picture takes the height left once the heading, card text,
  // dots and padding are placed (at least 140 px on desktop, 120 px on phones). Otherwise the strip stays a swipe row.
  function measure() {
    if (!canPin) return;
    strip.classList.add('is-pinned');
    strip.style.removeProperty('--pic-h');
    K = window.innerWidth < 720 ? 0.62 : 0.82;
    var img = $('img', slides[0]), cs = getComputedStyle(pin), last = foot.offsetHeight ? foot : vp;
    var content = last.getBoundingClientRect().bottom - head.getBoundingClientRect().top + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    var room = Math.min(window.innerHeight, svhProbe.offsetHeight || window.innerHeight) - topH() - (content - img.offsetHeight);
    var natural = Math.round(slides[0].offsetWidth * 533 / 800);
    if (room < (window.innerWidth < 720 ? 120 : 140)) { unpin(); return; }
    strip.style.setProperty('--pic-h', Math.min(natural, Math.floor(room)) + 'px');
    pinned = true;
    vp.style.touchAction = 'pan-y';
    vp.scrollLeft = 0;
    pauseB.hidden = false;
    travel = Math.max(0, track.offsetWidth - vp.clientWidth);
    strip.style.height = Math.round(pin.offsetHeight + travel * K) + 'px';
    makeStops();
    paintPin();
  }

  if (canPin) {
    window.addEventListener('scroll', function () { if (pinned && !raf) raf = requestAnimationFrame(function () { raf = 0; paintPin(); }); }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measure); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
    // Slides off to the side sit behind the pin's clip; load them once the section is near so none arrives empty.
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        $$('img', track).forEach(function (im) { im.loading = 'eager'; });
        near.disconnect();
      }, { rootMargin: '150% 0px' });
      near.observe(strip);
    }
    // Keyboard focus on an off-screen slide link scrolls the page to that slide.
    track.addEventListener('focusin', function (e) {
      if (!pinned) return;
      var li = e.target.closest('.slide'); if (!li) return;
      vp.scrollLeft = 0;
      var r = li.getBoundingClientRect();
      if (r.left < 0 || r.right > vp.clientWidth) go(slides.indexOf(li), true);
    });
    // Drag with a mouse, or swipe sideways with a finger: both turn into page scroll, so the strip stays in step.
    var sx = 0, sy = 0, lx = 0, mode = '';
    vp.addEventListener('pointerdown', function (e) {
      if (!pinned || e.pointerType === 'touch' || e.button !== 0) return;
      sx = lx = e.clientX; mode = 'mouse'; dragMoved = false; lastInput = Date.now();
    });
    window.addEventListener('pointermove', function (e) {
      if (mode !== 'mouse') return;
      var dx = e.clientX - lx; lx = e.clientX;
      if (Math.abs(e.clientX - sx) > 6) { dragMoved = true; vp.classList.add('is-drag'); }
      if (dragMoved) window.scrollBy(0, -dx * K);
    });
    window.addEventListener('pointerup', function () { if (mode === 'mouse') { mode = ''; vp.classList.remove('is-drag'); setTimeout(function () { dragMoved = false; }, 0); } });
    vp.addEventListener('touchstart', function (e) { if (!pinned) return; var t = e.touches[0]; sx = lx = t.clientX; sy = t.clientY; mode = 'touch?'; lastInput = Date.now(); }, { passive: true });
    vp.addEventListener('touchmove', function (e) {
      if (!pinned || mode.indexOf('touch') !== 0) return;
      var t = e.touches[0];
      if (mode === 'touch?') mode = Math.abs(t.clientX - sx) > Math.abs(t.clientY - sy) ? 'touchx' : 'touchy';
      if (mode === 'touchx') { window.scrollBy(0, -(t.clientX - lx) * K * 1.2); }
      lx = t.clientX;
    }, { passive: true });
    vp.addEventListener('touchend', function () { mode = ''; }, { passive: true });
    vp.addEventListener('click', function (e) { if (dragMoved) { e.preventDefault(); e.stopPropagation(); } }, true);

    // Slow autoplay: once the strip is pinned on screen and the visitor has been idle a few seconds, step to the next slide.
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, function () { lastInput = Date.now(); }, { passive: true }); });
    var hovering = false;
    strip.addEventListener('mouseenter', function () { hovering = true; });
    strip.addEventListener('mouseleave', function () { hovering = false; });
    setInterval(function () {
      if (!pinned || paused || hovering || !sheet.hidden || document.hidden) return;
      if (Date.now() - lastInput < 4200) return;
      var r = strip.getBoundingClientRect();
      var onPin = r.top <= topH() + 2 && r.bottom >= window.innerHeight - 2;
      if (!onPin) return;
      var c = currentSlide();
      if (c < slides.length - 1) { lastInput = Date.now() - 1200; go(c + 1); }
    }, 1000);
    pauseB.addEventListener('click', function () {
      paused = !paused;
      pauseB.setAttribute('aria-pressed', String(paused));
      pauseB.textContent = paused ? 'Play' : 'Pause';
    });
  } else {
    pauseB.hidden = true;
    window.addEventListener('resize', function () { makeStops(); paintStrip(); });
    makeStops();
    paintStrip();
  }

  /* ---------- Treatment tiles: slow opener (rise, curtain on the 3D picture, then text) ---------- */
  if ('IntersectionObserver' in window && !reduced) {
    var queue = 0, qTimer = 0;
    var tileIO = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        tileIO.unobserve(e.target);
        var d = queue++ * 150;
        clearTimeout(qTimer); qTimer = setTimeout(function () { queue = 0; }, 400);
        var btn = $('.tile__btn', e.target), pic = $('.tile__pic', e.target), txt = $('.tile__txt', e.target), plus = $('.tile__plus', e.target);
        anim(btn, [{ opacity: 0, transform: 'translateY(46px)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: d, easing: EASE, fill: 'backwards' });
        anim(pic, [{ clipPath: 'inset(100% 0 0 0 round 15px)' }, { clipPath: 'inset(0 0 0 0 round 15px)' }], { duration: 1050, delay: d + 180, easing: EASE, fill: 'backwards' });
        anim(txt, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay: d + 520, easing: EASE, fill: 'backwards' });
        anim(plus, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: d + 820, easing: EASE, fill: 'backwards' });
      });
    }, { threshold: 0.12 });
    $$('.tile').forEach(function (t) { if (t.getBoundingClientRect().top > window.innerHeight) tileIO.observe(t); });
  }

  /* ---------- Treatment side sheet (opens slowly; Close works at any moment) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), scrim = $('.sheet__scrim', sheet);
  var sheetKey = '', lastFocus = null, sheetAnims = [];
  function stopSheetAnims() { sheetAnims.forEach(function (a) { if (a) a.cancel(); }); sheetAnims = []; }
  function openSheet(k, from) {
    var t = TX[k]; if (!t) return;
    sheetKey = k; lastFocus = from || document.activeElement;
    $('#sheet-webp').srcset = 'assets/3d/' + k + '.webp';
    var im = $('#sheet-img'); im.src = 'assets/3d/' + k + '.jpg'; im.alt = t.alt;
    $('#sheet-tag').textContent = t.tag || 'Treatment';
    $('#sheet-title').textContent = t.title;
    $('#sheet-text').innerHTML = t.more;
    $('#sheet-wa').href = wa('Hello Dental Care Centre, I would like to ask about ' + t.title.toLowerCase() + '.');
    stopSheetAnims();
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    panel.scrollTop = 0;
    sheetAnims.push(anim(scrim, [{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }));
    sheetAnims.push(anim(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 560, easing: EASE }));
    sheetAnims.push(anim($('.sheet__body', panel), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 260, easing: EASE, fill: 'backwards' }));
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    stopSheetAnims();
    var done = function () { sheet.hidden = true; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    var a = anim(panel, [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 420, easing: 'cubic-bezier(.4, 0, .7, .2)', fill: 'forwards' });
    anim(scrim, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
    if (a) { sheetAnims.push(a); a.onfinish = function () { stopSheetAnims(); done(); }; } else done();
  }
  $$('[data-open]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openSheet(b.getAttribute('data-open'), b); });
  });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); closeAid(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('a[href], button:not([disabled])', panel);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function (e) {
    e.preventDefault();
    var t = TX[sheetKey];
    closeSheet();
    if (t) setTx(t.title);
    showStep(2);
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }, 60);
  });

  /* ---------- Booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), steps = $$('.booker__step', form), dotsS = $$('.booker__steps span', form);
  var daysBox = $('#days'), send = $('#booker-send'), summary = $('#booker-summary');
  function showStep(n) {
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    dotsS.forEach(function (d, i) { d.classList.toggle('is-on', i < n); });
    var act = steps[n - 1];
    anim(act, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
    build();
  }
  function setTx(title) {
    $$('input[name="tx"]', form).forEach(function (r) { r.checked = r.value.toLowerCase() === title.toLowerCase(); });
  }
  (function makeDays() {
    daysBox.innerHTML = '';
    var base = new Date(), first = -1;
    var n = kolkataNow();
    var startOffset = (n.min >= CLOSE_MIN - 60) ? 1 : 0;
    for (var i = 0; i < 14; i++) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i + startOffset);
      var sun = d.getDay() === 0;
      var label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      var lab = document.createElement('label'); lab.className = 'day';
      lab.innerHTML = '<input type="radio" name="day" value="' + esc(label) + '"' + (sun ? ' disabled' : '') + '><span>' + esc(d.toLocaleDateString('en-IN', { weekday: 'short' })) + '<b>' + d.getDate() + '</b>' + esc(d.toLocaleDateString('en-IN', { month: 'short' })) + '</span>';
      if (sun) lab.title = 'Sunday: closed';
      daysBox.appendChild(lab);
      if (!sun && first < 0) { first = i; lab.querySelector('input').checked = true; }
    }
  })();
  function val(name) { var r = $('input[name="' + name + '"]:checked', form); return r ? r.value : ''; }
  function build() {
    var name = $('input[name="name"]', form).value.trim();
    var phone = $('input[name="phone"]', form).value.trim();
    var lines = ['Hello Dental Care Centre, I would like to book a visit.', 'Treatment: ' + val('tx'), 'Day: ' + val('day'), 'Session: ' + val('session')];
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    send.href = wa(lines.join('\n'));
    summary.textContent = val('tx') + ', ' + val('day') + ', ' + val('session').toLowerCase() + (name ? ', for ' + name : '') + '.';
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { showStep(+b.closest('.booker__step').getAttribute('data-step') + 1); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { showStep(+b.closest('.booker__step').getAttribute('data-step') - 1); }); });
  form.addEventListener('input', build);
  form.addEventListener('change', build);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  showStep(1);

  /* ---------- AI receptionist demo (scripted, offline, answers only from the clinic's facts) ---------- */
  var aid = $('#aid'), fab = $('#aid-fab'), aidPanel = $('#aid-panel'), log = $('#aid-log'), aidForm = $('#aid-form'), aidIn = $('#aid-in');
  var greeted = false;
  function say(text, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + (who || 'bot');
    m.textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    anim(m, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE });
  }
  function answer(q) {
    var s = q.toLowerCase();
    var tx = function (k) { return TX[k].title + ': ' + $('.tile__more p', $('#tx-' + k)).textContent; };
    if (/(time|timing|hour|open|close|sunday|today)/.test(s)) return 'We are open ' + HOURS_TEXT + ' Right now: ' + statusText().t + '.';
    if (/(where|locat|address|direction|map|reach|route)/.test(s)) return 'Dental Care Centre is at ' + ADDRESS + '. The Visit section has a Google Maps button.';
    if (/(phone|call|number|contact|whatsapp|email)/.test(s)) return 'Call or WhatsApp ' + PHONE_LABEL + ', or call the clinic line ' + LANDLINE_LABEL + '. Email: jkumar269@yahoo.com.';
    if (/(pain|ache|emergenc|swell|broken|bleed|urgent)/.test(s)) return 'Sorry to hear that. Please call ' + PHONE_LABEL + ' or WhatsApp the clinic now and describe what happened; the team will tell you how soon to come in.';
    if (/(price|cost|fee|charge|rate|how much|expens)/.test(s)) return 'Costs depend on what the dentist finds at your check-up, so the front desk will guide you. You can WhatsApp them at ' + PHONE_LABEL + '.';
    if (/implant/.test(s)) return tx('implants');
    if (/(brace|align|invisal|straight|crooked)/.test(s)) return tx('aligners');
    if (/whit/.test(s)) return tx('whitening');
    if (/veneer/.test(s)) return tx('veneers');
    if (/(root canal|nerve)/.test(s)) return tx('emergency');
    if (/(crown|bridge|denture|filling|missing)/.test(s)) return tx('restorative');
    if (/(clean|prevent|hygien|gum)/.test(s)) return tx('prevention');
    if (/(cosmetic|smile)/.test(s)) return tx('cosmetic');
    if (/(child|kid|son|daughter|family|age)/.test(s)) return tx('general');
    if (/(doctor|dentist|who )/.test(s)) return 'The practice is led by Dr. Jayakumar, cosmetic dentist, with associates.';
    if (/(treatment|service|offer|do you do)/.test(s)) return 'The clinic offers: ' + Object.keys(TX).map(function (k) { return TX[k].title; }).join(', ') + '.';
    if (/(book|appoint|slot|visit)/.test(s)) return 'Use Book a visit on this page: pick a treatment, a day and a time, and your message opens in WhatsApp, ready to send.';
    if (/(hello|hi\b|hey|namaskar)/.test(s)) return 'Hello! Ask me about timings, location, treatments or booking.';
    return 'I am not sure about that one, so I will pass this to the front desk. You can WhatsApp them at ' + PHONE_LABEL + '.';
  }
  function ask(q) { if (!q) return; say(q, 'me'); setTimeout(function () { say(answer(q)); }, reduced ? 0 : 380); }
  function openAid() {
    aidPanel.hidden = false; fab.setAttribute('aria-expanded', 'true'); aid.classList.remove('is-tucked');
    anim(aidPanel, [{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
    if (!greeted) { greeted = true; say('Hello! I can help with timings, location, treatments and booking for Dental Care Centre.'); }
    aidIn.focus({ preventScroll: true });
  }
  function closeAid() { if (aidPanel.hidden) return; aidPanel.hidden = true; fab.setAttribute('aria-expanded', 'false'); paintFab(); }
  // The button tucks away while the hero (its own Book and WhatsApp buttons) or the treatments strip (dots, Next,
  // "How it works") fills the bottom of the screen, so it never sits on those controls. An open panel stays put.
  var hero = $('#top'), fabRaf = 0;
  function paintFab() {
    if (!aidPanel.hidden) { aid.classList.remove('is-tucked'); return; }
    var vh = window.innerHeight, zone = vh - 150, h = hero.getBoundingClientRect(), r = strip.getBoundingClientRect();
    aid.classList.toggle('is-tucked', h.bottom > zone || (r.top < vh && r.bottom > zone));
  }
  function queueFab() { if (!fabRaf) fabRaf = requestAnimationFrame(function () { fabRaf = 0; paintFab(); }); }
  window.addEventListener('scroll', queueFab, { passive: true });
  window.addEventListener('resize', queueFab);
  paintFab();
  fab.addEventListener('click', function () { if (aidPanel.hidden) openAid(); else closeAid(); });
  $('[data-aid-close]', aid).addEventListener('click', function () { closeAid(); fab.focus(); });
  $$('[data-q]', aid).forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  aidForm.addEventListener('submit', function (e) { e.preventDefault(); var q = aidIn.value.trim(); aidIn.value = ''; ask(q); });

  window.__dcc = { go: go, openSheet: openSheet, closeSheet: closeSheet, answer: answer, pause: function () { if (pinned && !paused) pauseB.click(); } };
})();
