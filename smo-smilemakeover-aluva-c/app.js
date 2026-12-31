/* SMO Smile Makeover, Aluva: concept preview by Tayhami Labs. Vanilla JS, no network calls, nothing is sent anywhere. */
(function () {
  'use strict';

  var WA = '919526363246';                 // mobile / WhatsApp (lead facts, also printed on the clinic's banner)
  var CALL = '+919526582636';              // "Call Now" number on their website
  var CALL_LABEL = '+91 95265 82636';
  var WA_LABEL = '+91 95263 63246';
  var ADDRESS = 'Marampally, opposite Federal Bank, Aluva, Kerala 683105';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('SMO Smile Makeover, ' + ADDRESS);
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Fixed top height ---------- */
  var top = $('#site-top');
  function topH() { return top.offsetHeight; }
  function setTop() { document.documentElement.style.setProperty('--top-h', topH() + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- In-page links: smooth scroll in JS (no CSS smooth scrolling, so programmatic scrolls stay instant) ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
    e.preventDefault();
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - topH() - 12, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- Header shadow + menu ---------- */
  var header = $('#header');
  window.addEventListener('scroll', function () { header.classList.toggle('is-condensed', window.scrollY > 10); }, { passive: true });
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Open now (India time). Mon to Sat 9:30 AM to 6 PM, Sunday not listed ---------- */
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    return { day: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday], mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  var OPEN = 570, CLOSE = 1080;
  function status() {
    var t = istNow(), d = t.day, m = t.mins;
    if (d !== 0 && m >= OPEN && m < CLOSE) return { open: true, text: 'Open now, until 6 PM today', short: 'Open now, until 6 PM' };
    if (d !== 0 && m < OPEN) return { open: false, text: 'Closed now, opens today at 9:30 AM', short: 'Opens 9:30 AM today' };
    if (d === 6) return { open: false, text: 'Closed now, opens Monday at 9:30 AM', short: 'Opens Monday 9:30 AM' };
    if (d === 0) return { open: false, text: 'Sunday hours are not listed, please call first', short: 'Sunday: please call' };
    return { open: false, text: 'Closed now, opens tomorrow at 9:30 AM', short: 'Opens 9:30 AM tomorrow' };
  }
  function renderStatus() {
    var s = status(), today = istNow().day;
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = el.classList.contains('status--sm') ? s.short : s.text;
    });
    $$('[data-status-text]').forEach(function (el) { el.textContent = s.open ? 'Open now' : s.short; el.classList.toggle('is-open', s.open); });
    $$('.hours__table tr').forEach(function (tr) {
      var on = +tr.getAttribute('data-day') === today;
      tr.classList.toggle('is-today', on);
      if (on) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro + reveals: Web Animations with fill backwards, nothing hidden in CSS ---------- */
  var intro = [];
  $$('[data-intro]').forEach(function (el, i) {
    intro.push(anim(el, [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 80 + i * 110, easing: EASE, fill: 'backwards' }));
  });
  var band = $('[data-band]');
  intro.push(anim(band, [{ opacity: 0, transform: 'translateY(40px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 1400, delay: 420, easing: EASE, fill: 'backwards' }));
  intro.push(anim($('.band__img', band), [{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 2400, delay: 420, easing: EASE, fill: 'backwards' }));
  $$('.pillar').forEach(function (p, i) { intro.push(anim(p, [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 1000 + i * 140, easing: EASE, fill: 'backwards' })); });
  setTimeout(function () { intro.forEach(function (a) { if (a && a.playState !== 'finished') try { a.finish(); } catch (e) {} }); }, 2600);

  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        anim(en.target, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: EASE, fill: 'backwards' });
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    $$('.reveal, .featured__head, .tiles__head, .strip-head, .book__grid > .card, .fact').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles: slow opener. The tile rises, its 3D picture is unveiled by a soft curtain, then the title and
    // line fade in. One after another, 160 ms apart, about 1 s each; once per tile, only for tiles below the fold.
    var tileIo = new IntersectionObserver(function (entries) {
      entries.filter(function (en) { return en.isIntersecting; }).forEach(function (en, i) {
        var el = en.target, d = i * 160;
        anim(el, [{ opacity: 0, transform: 'translateY(46px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: d, easing: EASE, fill: 'backwards' });
        anim($('.tile__pic', el), [{ clipPath: 'inset(0 0 100% 0 round 0)' }, { clipPath: 'inset(0 0 0% 0 round 0)' }], { duration: 950, delay: d + 220, easing: EASE, fill: 'backwards' });
        anim($('.tile__pic img', el), [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 1400, delay: d + 220, easing: EASE, fill: 'backwards' });
        anim($('.tile__txt', el), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: d + 650, easing: EASE, fill: 'backwards' });
        el.classList.add('is-opened');
        tileIo.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
    $$('.tile').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Treatment sheet (opens slowly, closes any time) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), scrim = $('.sheet__scrim', sheet), lastTrigger = null, closing = false;
  var phone = window.matchMedia('(max-width: 760px)');
  var BOOK_VALUE = { 'smile-design': 'A smile makeover consultation', veneers: 'Veneers', aligners: 'Clear aligners', implants: 'Dental implants', composite: 'Veneers', whitening: 'Teeth whitening', fillings: 'A filling', 'root-canal': 'Root canal treatment', cleaning: 'Teeth cleaning', dentures: 'Dentures', xray: 'A dental X-ray' };
  // Smile makeover work her own banner names her for ("the smile make over specialist"): planned with the doctor.
  // Edge colour of each 3D render (sampled from the JPG's left and right edges), so the picture box has no seam.
  var EDGE = { 'smile-design': '#F6F4F0', veneers: '#EEEFEA', aligners: '#F5F3F0', implants: '#F3F1EE', composite: '#EDECE8', whitening: '#EEEFEA', fillings: '#F2F1EC', 'root-canal': '#F3F1EE', cleaning: '#FAF6F2', dentures: '#F7F6F2', xray: '#F2F1ED' };
  var WHO = { 'smile-design': 1, veneers: 1, aligners: 1, composite: 1 };
  function openSheet(id, trigger) {
    var tile = $('.tile[data-id="' + id + '"]'); if (!tile) return;
    var title = $('.tile__title', tile).textContent;
    $('#sheet-title').textContent = title;
    $('#sheet-text').innerHTML = $('.tile__more', tile).innerHTML;
    var img = $('#sheet-img'); img.src = 'assets/3d/' + id + '.jpg'; img.alt = '3D illustration for ' + title;
    img.parentNode.style.background = EDGE[id] || '#F2F1ED';
    $('#sheet-wa').href = wa('Hello SMO Smile Makeover, I would like to ask about ' + title.toLowerCase() + '.');
    $('#sheet-book').setAttribute('data-value', BOOK_VALUE[id] || '');
    $('#sheet-who').hidden = !WHO[id];
    lastTrigger = trigger || null; closing = false;
    sheet.hidden = false;
    document.body.classList.add('is-locked');
    var from = phone.matches ? 'translateY(100%)' : 'translateX(100%)';
    anim(panel, [{ transform: from }, { transform: 'none' }], { duration: 560, easing: EASE });
    anim(scrim, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    anim($('.sheet__body', sheet), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 220, easing: EASE, fill: 'backwards' });
    $('.sheet__x', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden || closing) return;
    closing = true;
    var to = phone.matches ? 'translateY(100%)' : 'translateX(100%)';
    var a = anim(panel, [{ transform: 'none' }, { transform: to }], { duration: 380, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards' });
    anim(scrim, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' });
    var done = function () {
      sheet.hidden = true; closing = false;
      panel.getAnimations && panel.getAnimations().forEach(function (x) { x.cancel(); });
      scrim.getAnimations && scrim.getAnimations().forEach(function (x) { x.cancel(); });
      document.body.classList.remove('is-locked');
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    };
    if (a) a.onfinish = done; else done();
  }
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); setMenu(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('a[href], button:not([disabled])', panel), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $$('.tile__btn, .pillar').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open'), b); }); });
  $('#sheet-book').addEventListener('click', function () {
    var v = this.getAttribute('data-value');
    closeSheet();
    var r = $$('input[name="tx"]', form).filter(function (i) { return i.value === v; })[0];
    if (r) r.checked = true;
    go(1);
    setTimeout(function () { $('#booker').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 400);
  });

  /* ---------- Scroll-linked horizontal rows ----------
     The row's scrollLeft follows the page scroll (down = forward, up = back). A swipe, drag or button press is kept
     as an offset so manual moves are never fought, and dropped again once the row is off screen, so the next pass
     starts aligned. Rows with opts.pin get a sticky pin at every width (phones: a shorter runway) whenever the pinned
     block fits between the header and the phone bottom bar; the runway ends with a short hold, so the last card
     stays fully in view before the pin lets go. One passive, rAF-throttled scroll listener per row.
     Reduced motion: a plain swipeable snap row. */
  var phoneMq = window.matchMedia('(max-width: 760px)');
  function linkRow(sec, sc, bar, opts) {
    var inner = opts.inner || null, pinned = false, offset = 0, lastSet = -9, p = 0, max = 0, raf = 0, holdUntil = 0, travel = 1, hold = 0;
    function paintBar() { if (bar) bar.style.transform = 'scaleX(' + (max ? sc.scrollLeft / max : 0).toFixed(3) + ')'; }
    function progress() {
      var vh = window.innerHeight;
      if (pinned) return clamp((topH() - sec.getBoundingClientRect().top) / travel, 0, 1);
      // Not pinned: start as the row comes into view, finish when its top sits just under the header.
      var s = sc.getBoundingClientRect(), start = vh - 40, end = topH() + 16;
      return clamp((start - s.top) / Math.max(1, start - end), 0, 1);
    }
    function update() {
      raf = 0; p = progress();
      var r = sec.getBoundingClientRect();
      if ((r.bottom < 0 || r.top > window.innerHeight) && Date.now() > holdUntil) offset = 0;
      if (Date.now() > holdUntil) {
        var t = clamp(p * max + offset, 0, max);
        if (Math.abs(sc.scrollLeft - t) > 0.5) { lastSet = Math.round(t); sc.scrollLeft = t; }
      }
      paintBar();
      if (opts.onUpdate) opts.onUpdate();
    }
    function measure() {
      sec.style.height = '';
      max = Math.max(0, sc.scrollWidth - sc.clientWidth);
      pinned = !!(opts.pin && inner);
      sec.classList.toggle('is-pinned', pinned);
      // Pin only when the pinned block fits the screen (a phone held sideways falls back to the unpinned link).
      if (pinned && inner.offsetHeight > window.innerHeight - topH() + 2) { pinned = false; sec.classList.remove('is-pinned'); }
      if (pinned) {
        travel = Math.max(1, Math.round(max / (phoneMq.matches ? 1.25 : 1.2)));   // phones: runway 0.8 x travel
        hold = Math.round(Math.max(120, window.innerHeight * 0.22));
        sec.style.height = (inner.offsetHeight + travel + hold) + 'px';
      }
      offset = clamp(offset, -max, max);
      update();
    }
    sc.classList.add('is-linked');
    sc.addEventListener('scroll', function () {
      if (Math.abs(sc.scrollLeft - lastSet) > 2) offset = sc.scrollLeft - p * max;
      paintBar();
      if (opts.onUpdate) opts.onUpdate();
    }, { passive: true });
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
    return {
      moveTo: function (left) { holdUntil = Date.now() + 700; sc.scrollTo({ left: left, behavior: 'smooth' }); setTimeout(function () { offset = sc.scrollLeft - p * max; }, 720); },
      measure: measure
    };
  }

  $$('.strip-sec').forEach(function (sec) {
    var sc = $('.strip', sec), bar = $('.strip-bar span', sec);
    if (reduced) { sc.addEventListener('scroll', function () { var m = sc.scrollWidth - sc.clientWidth; bar.style.transform = 'scaleX(' + (m > 0 ? sc.scrollLeft / m : 0) + ')'; }, { passive: true }); return; }
    linkRow(sec, sc, bar, { pin: sec.getAttribute('data-strip') === 'pin', inner: $('.strip-sec__in', sec) });
  });

  /* ---------- Treatments carousel: scroll-linked, plus previous/next, dots, drag, keys, slow autoplay with Pause ---------- */
  (function () {
    var root = $('[data-carousel]'); if (!root) return;
    var track = $('.car-track', root), slides = $$('.slide', root), dots = $$('.car-dot', root);
    var controls = $('.car-controls', root), toggle = $('.car-toggle', root), toggleLabel = $('.car-toggle__label', root), live = $('.car-status', root);
    var index = 0, playing = !reduced, hovering = false, focused = false, inView = false, timer = 0;
    controls.hidden = false;
    var padStart = function () { return parseFloat(getComputedStyle(track).paddingLeft) || 0; };
    var leftFor = function (i) { return clamp(slides[i].offsetLeft - padStart(), 0, track.scrollWidth - track.clientWidth); };
    function nearest() {
      var x = track.scrollLeft, best = 0, bd = 1e9;
      slides.forEach(function (s, i) { var d = Math.abs(leftFor(i) - x); if (d < bd) { bd = d; best = i; } });
      if (x >= track.scrollWidth - track.clientWidth - 4) best = slides.length - 1;
      return best;
    }
    function paintDots(i) { dots.forEach(function (d, n) { if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); }
    function mark() { var b = nearest(); if (b !== index) { index = b; paintDots(b); } }
    var row = reduced ? null : linkRow(root, track, null, { pin: true, inner: $('.featured__in', root), onUpdate: mark });
    var lastPageScroll = 0;
    window.addEventListener('scroll', function () { lastPageScroll = Date.now(); }, { passive: true });
    if (reduced) track.addEventListener('scroll', mark, { passive: true });
    function goTo(i, byUser) {
      i = (i + slides.length) % slides.length;
      if (row) row.moveTo(leftFor(i)); else track.scrollTo({ left: leftFor(i), behavior: 'auto' });
      index = i; paintDots(i);
      live.textContent = 'Showing ' + slides[i].getAttribute('aria-label');
      if (byUser) restart();
    }
    // Autoplay waits while the visitor is scrolling the page, so it never fights the scroll link.
    function tick() { if (playing && !hovering && !focused && inView && sheet.hidden && !document.hidden && Date.now() - lastPageScroll > 1500) goTo(index + 1, false); }
    function restart() { clearInterval(timer); if (playing) timer = setInterval(tick, 6000); }
    function setPlaying(on) {
      playing = on;
      toggle.setAttribute('aria-pressed', String(!on));
      toggleLabel.textContent = on ? 'Pause' : 'Play';
      $('use', toggle).setAttribute('href', on ? '#i-pause' : '#i-play');
      restart();
    }
    if (reduced) toggle.hidden = true; else setPlaying(true);
    toggle.addEventListener('click', function () { setPlaying(!playing); });
    $('.car-prev', root).addEventListener('click', function () { goTo(index - 1, true); });
    $('.car-next', root).addEventListener('click', function () { goTo(index + 1, true); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { goTo(i, true); }); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1, true); }
    });
    root.addEventListener('mouseenter', function () { hovering = true; });
    root.addEventListener('mouseleave', function () { hovering = false; });
    root.addEventListener('focusin', function () { focused = true; });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) focused = false; });
    new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }, { threshold: 0.5 }).observe(track);
    // After a swipe or drag the row eases to a whole slide; more than ~12% of a slide counts as a step.
    function settle(from, dx) {
      var i = nearest(), w = slides[0].offsetWidth;
      if (i === from && Math.abs(dx) > w * 0.12) i = from + (dx < 0 ? 1 : -1);
      goTo(clamp(i, 0, slides.length - 1), true);
    }
    var touch = null, settleT = 0;
    track.addEventListener('touchstart', function (e) { clearTimeout(settleT); var t = e.touches[0]; touch = { x: t.clientX, y: t.clientY, from: nearest(), swiped: false, dx: 0 }; }, { passive: true });
    track.addEventListener('touchmove', function (e) { if (!touch) return; var t = e.touches[0]; touch.dx = t.clientX - touch.x; if (Math.abs(touch.dx) > 10 && Math.abs(touch.dx) > Math.abs(t.clientY - touch.y)) touch.swiped = true; }, { passive: true });
    track.addEventListener('touchend', function () {
      if (!touch || !touch.swiped) { touch = null; return; }
      var t = touch, last = track.scrollLeft; touch = null;
      (function wait() { settleT = setTimeout(function () { if (Math.abs(track.scrollLeft - last) > 1) { last = track.scrollLeft; wait(); } else settle(t.from, t.dx); }, 120); })();
    }, { passive: true });
    var drag = null, moved = false;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' || e.button !== 0) return; drag = { x: e.clientX, left: track.scrollLeft, from: nearest() }; moved = false; });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add('is-dragging'); }
      if (moved) track.scrollLeft = drag.left - dx;
    });
    window.addEventListener('pointerup', function (e) {
      if (!drag) return;
      var d = drag; drag = null;
      if (moved) { track.classList.remove('is-dragging'); settle(d.from, e.clientX - d.x); setTimeout(function () { moved = false; }, 60); }
    });
    slides.forEach(function (s) { s.addEventListener('click', function (e) { if (moved) { e.preventDefault(); return; } openSheet(s.getAttribute('data-open'), $('.link-more', s)); }); });
  })();

  /* ---------- Booking widget: three steps, sends nothing, ends in a wa.me link ---------- */
  var form = $('#booker'), steps = $$('.step', form), inds = $$('.steps__item', form), cur = 1;
  var daysWrap = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go'), summary = $('#summary'), err = $('#phone-err');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  (function buildDays() {
    var t = istNow(), base = new Date(Date.UTC(t.y, t.m - 1, t.d)), html = '', n = 0, k = 0;
    if (t.mins >= CLOSE - 60) k = 1;   // too late for today
    while (n < 6 && k < 14) {
      var dt = new Date(base.getTime() + k * 864e5), wd = dt.getUTCDay(); k++;
      if (wd === 0) continue;          // Sunday hours are not listed
      var label = (k === 1 ? 'Today' : (k === 2 ? 'Tomorrow' : WD[wd])), val = WD[wd] + ' ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      html += '<label class="pick"><input type="radio" name="day" value="' + val + '"' + (n === 0 ? ' checked' : '') + '><span>' + label + '<small>' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()] + '</small></span></label>';
      n++;
    }
    daysWrap.innerHTML = html;
  })();
  function val(name) { var el = $('input[name="' + name + '"]:checked', form); return el ? el.value : ''; }
  function digits() { var d = phoneIn.value.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; }
  function phoneOk() { return /^[6-9]\d{9}$/.test(digits()); }
  function message() {
    return 'Hello SMO Smile Makeover, I would like to book: ' + val('tx') + ', on ' + val('day') + ', ' + val('slot') + '. Name: ' + nameIn.value.trim() + '. Phone: ' + digits() + '.';
  }
  function updateFinal() {
    var ok = nameIn.value.trim().length >= 2 && phoneOk();
    summary.innerHTML = '<strong>' + esc(val('tx')) + '</strong><br>' + esc(val('day')) + ', ' + esc(val('slot')) + (nameIn.value.trim() ? '<br>' + esc(nameIn.value.trim()) : '');
    waGo.classList.toggle('is-disabled', !ok);
    waGo.setAttribute('aria-disabled', String(!ok));
    waGo.href = ok ? wa(message()) : 'https://wa.me/' + WA;
  }
  function go(n) {
    cur = n;
    steps.forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== n; });
    inds.forEach(function (s) { s.classList.toggle('is-on', +s.getAttribute('data-step') <= n); });
    var shown = steps[n - 1];
    anim(shown, [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
    if (n === 3) updateFinal();
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { go(cur + 1); var f = $('input', steps[cur - 1]); if (cur === 3 && f) f.focus({ preventScroll: true }); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { go(cur - 1); }); });
  nameIn.addEventListener('input', updateFinal);
  phoneIn.addEventListener('input', function () { err.hidden = true; updateFinal(); });
  phoneIn.addEventListener('blur', function () { err.hidden = !phoneIn.value.trim() || phoneOk(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---------- Phone bottom bar: waits until the hero's own buttons have scrolled away ---------- */
  var bbar = $('#bbar'), heroCtas = $('#hero-ctas');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { bbar.classList.toggle('is-on', !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }).observe(heroCtas);
  else bbar.classList.add('is-on');

  /* ---------- Demo receptionist: scripted, offline, answers only from the clinic's published facts ---------- */
  var log = $('#chat-log'), chatForm = $('#chat-form'), chatIn = $('#chat-in');
  function add(cls, html) {
    var p = document.createElement('p'); p.className = 'msg ' + cls; p.innerHTML = html; log.appendChild(p);
    anim(p, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    log.scrollTop = log.scrollHeight;
  }
  var waA = function (t, label) { return '<a href="' + wa(t) + '" target="_blank" rel="noopener">' + (label || 'WhatsApp ' + WA_LABEL) + '</a>'; };
  var TX = {
    aligner: 'Yes. Clear aligners are custom-made transparent trays that move teeth gradually, and you can take them out to eat and clean. ',
    veneer: 'Yes. The clinic does porcelain or composite veneers, thin shells over the front of the teeth for colour, gaps, chips and shape. ',
    composite: 'Composite veneers are tooth-coloured resin shaped directly on the teeth, usually with minimal enamel removal. ',
    implant: 'Yes. Dental implants are titanium posts that hold a crown or bridge, for one missing tooth or several. ',
    whiten: 'Yes, professional teeth whitening is done at the clinic. ',
    'root canal': 'Yes, root canal treatment is offered: it removes the infected pulp to clear the infection and pain. ',
    filling: 'Yes, tooth-coloured composite fillings that blend in with your teeth. ',
    clean: 'Yes, prophylaxis (a thorough preventive cleaning) is offered. ',
    denture: 'Dentures are among the services you can book at the clinic. ',
    'x-ray': 'Yes, dental X-rays can be booked at the clinic. ',
    xray: 'Yes, dental X-rays can be booked at the clinic. ',
    'smile design': 'A smile design consultation is where a makeover starts: the doctor walks you through how your new smile could look. ',
    makeover: 'A smile makeover combines treatments such as veneers, aligners, implants and composite veneers, chosen for your teeth and goals. It starts with a smile design consultation. '
  };
  function answer(q) {
    var s = q.toLowerCase();
    if (/price|cost|fee|charge|rate|how much/.test(s)) return 'Costs depend on your treatment plan, so the clinic shares them after a consultation. ' + waA('Hello, I would like to ask about the cost of a treatment.', 'Ask on WhatsApp');
    if (/open|time|hour|timing|today|sunday|close/.test(s)) { var st = status(); return st.text + '. The clinic lists Monday to Saturday, 9:30 AM to 6 PM. Sunday hours are not listed, so please call ' + CALL_LABEL + ' first.'; }
    if (/where|address|locat|map|reach|direction|federal/.test(s)) return 'SMO Smile Makeover is at ' + ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>.';
    if (/book|appoint|visit|slot|consult/.test(s) && !/makeover|smile design/.test(s)) return 'You can book on ' + waA('Hello SMO Smile Makeover, I would like to book an appointment.') + ', call <a href="tel:' + CALL + '">' + CALL_LABEL + '</a>, or use the three-step booking form on this page.';
    if (/doctor|dentist|neethu|who/.test(s)) return 'Your doctor is Dr. Neethu Lekshmi. The clinic lists 8 years of experience, 14 master certifications and a team of 12.';
    if (/abroad|nri|international|overseas|gulf|remote|online|video/.test(s)) return 'International patients can have a remote consultation before travelling, a clear plan with costs, help with travel and stay, flexible times for time zones and follow-up after going home. ' + waA('Hello, I live abroad and would like a remote consultation.', 'Ask on WhatsApp');
    if (/email|mail/.test(s)) return 'The clinic email is <a href="mailto:drdentallounge@gmail.com">drdentallounge@gmail.com</a>.';
    if (/phone|call|number|whatsapp|contact/.test(s)) return 'Call <a href="tel:' + CALL + '">' + CALL_LABEL + '</a> or message ' + waA('Hello SMO Smile Makeover.') + '.';
    for (var k in TX) if (s.indexOf(k) > -1) return TX[k] + waA('Hello, I would like to ask about ' + k + '.', 'Ask about it on WhatsApp');
    return 'I can only answer from the clinic\'s published details: treatments, timings, address and booking. For anything else, ' + waA('Hello SMO Smile Makeover, I have a question.', 'message the clinic on WhatsApp') + '.';
  }
  function ask(q) { q = q.trim(); if (!q) return; add('msg--user', esc(q)); setTimeout(function () { add('msg--bot', answer(q)); }, reduced ? 0 : 380); }
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
})();
