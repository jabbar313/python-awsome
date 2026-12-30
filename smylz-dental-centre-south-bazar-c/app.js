/* Smylz Dental Centre, concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Every piece of content is in the HTML; this file only adds behaviour.
   Animations use the Web Animations API with fill "backwards" plus a safety finish, so nothing can stay hidden. */
(function () {
  'use strict';

  var WA_NUMBER = '919895666042';
  var OPEN_DAYS = [1, 2, 3, 4, 5, 6]; // Monday to Saturday
  var OPEN_MIN = 10 * 60, CLOSE_MIN = 18 * 60; // 10 AM to 6 PM, Asia/Kolkata
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var wa = function (text) { return 'https://wa.me/' + WA_NUMBER + (text ? '?text=' + encodeURIComponent(text) : ''); };

  // Every entrance animation goes through here: from-state only applies while the animation runs,
  // and a timer finishes it regardless, so an element can never be left invisible.
  var running = [];
  function anim(el, frames, opts) {
    if (reduced || !el.animate) return null;
    var a = el.animate(frames, opts);
    running.push(a);
    setTimeout(function () { if (a.playState === 'running' || a.playState === 'paused') a.finish(); }, (opts.delay || 0) + opts.duration + 600);
    return a;
  }
  var rise = [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }];

  /* ---------- banner height + header state ---------- */
  var banner = $('#banner'), header = $('.header');
  function setBh() { document.documentElement.style.setProperty('--bh', banner.offsetHeight + 'px'); }
  setBh();
  window.addEventListener('resize', setBh);
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- live open / closed status (Asia/Kolkata) ---------- */
  function kolkataNow() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    var h = +o.hour % 24;
    return { day: wd, min: h * 60 + (+o.minute), y: +o.year, m: +o.month, d: +o.day };
  }
  function isOpenDay(d) { return OPEN_DAYS.indexOf(d) !== -1; }
  function statusInfo() {
    var n = kolkataNow();
    if (isOpenDay(n.day) && n.min >= OPEN_MIN && n.min < CLOSE_MIN) return { open: true, text: 'Open now · until 6 PM' };
    if (isOpenDay(n.day) && n.min < OPEN_MIN) return { open: false, text: 'Closed now · opens today at 10 AM' };
    for (var i = 1; i <= 7; i++) {
      var d = (n.day + i) % 7;
      if (isOpenDay(d)) return { open: false, text: 'Closed now · opens ' + (i === 1 ? 'tomorrow' : DAY_NAMES[d]) + ' at 10 AM' };
    }
    return { open: false, text: 'Closed now' };
  }
  function paintStatus() {
    var s = statusInfo(), today = kolkataNow().day;
    $$('[data-status]').forEach(function (el) {
      el.hidden = false;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = s.text;
    });
    $$('#hours tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === today); });
    $$('.week li').forEach(function (li) { li.classList.toggle('is-today', +li.getAttribute('data-day') === today); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- hero entrance + clinic card tilt ---------- */
  ['.hero__eyebrow', '.hero__title', '.hero__sub', '.hero__ctas', '.hero__facts'].forEach(function (s, i) {
    var el = $(s); if (el) anim(el, rise, { duration: 900, delay: 80 + i * 90, easing: EASE, fill: 'backwards' });
  });
  var card = $('.ccard');
  anim(card, [{ opacity: 0, transform: 'translateY(30px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: 260, easing: EASE, fill: 'backwards' });
  var hero = $('.hero');
  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
      x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y));
      card.style.transform = 'perspective(1400px) rotateY(' + (x * 4).toFixed(2) + 'deg) rotateX(' + (-y * 3).toFixed(2) + 'deg)';
    });
    hero.addEventListener('pointerleave', function () { card.style.transform = ''; });
  }

  /* ---------- scroll reveals (only for content that starts below the fold) ---------- */
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var sibs = $$('.reveal', en.target.parentElement);
        anim(en.target, rise, { duration: 900, delay: Math.max(0, sibs.indexOf(en.target)) * 90, easing: EASE, fill: 'backwards' });
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles: slow opener (STD-29DEC). As each tile comes into view it rises gently, then a soft curtain
    // lifts off its 3D picture, then the title and the one-line explanation fade in. Tiles that arrive together open
    // one after another, 150 ms apart. Once per tile, and only for tiles still below the fold when the page loads.
    var openTile = function (el, delay) {
      el.classList.remove('is-waiting');
      anim(el, [{ opacity: 0, transform: 'translateY(40px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: delay, easing: EASE, fill: 'backwards' });
      var veil = $('.tx__veil', el), img = $('.tx__media img', el);
      if (veil) anim(veil, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 1000, delay: delay + 220, easing: 'cubic-bezier(.65, 0, .15, 1)', fill: 'backwards' });
      if (img) anim(img, [{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 1100, delay: delay + 220, easing: EASE, fill: 'backwards' });
      $$('.tx__top, .tx__title, .tx__desc, .tx__more', el).forEach(function (t, k) {
        anim(t, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay: delay + 620 + k * 90, easing: EASE, fill: 'backwards' });
      });
    };
    var tileIo = new IntersectionObserver(function (entries) {
      entries.filter(function (en) { return en.isIntersecting; }).forEach(function (en, i) {
        tileIo.unobserve(en.target);
        openTile(en.target, i * 150);
      });
    }, { rootMargin: '0px 0px 4% 0px', threshold: 0 });
    $$('#tx-grid .tx').forEach(function (t) {
      if (t.getBoundingClientRect().top > window.innerHeight) { t.classList.add('is-waiting'); tileIo.observe(t); }
    });
  }
  // Safety net: whatever happens, every entrance animation is complete 2.6 s after it could have ended.
  setTimeout(function () { running.forEach(function (a) { if (a.playState === 'running') a.finish(); }); }, 2600);

  /* ---------- treatment filter ---------- */
  var tiles = $$('.tx');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      var shown = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show && t.classList.contains('is-waiting') && typeof tileIo !== 'undefined') { tileIo.unobserve(t); t.classList.remove('is-waiting'); }
        if (show) anim(t, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: shown++ * 50, easing: EASE, fill: 'backwards' });
      });
    });
  });

  /* ---------- treatment side sheet ---------- */
  var DOCS = {
    faizal: ['Dr Faizal CP, MDS', 'Specialist Pedodontist, Chief Dental Surgeon', 'FC'],
    ashel: ['Dr Ashel Mohandas, MDS', 'Consultant Orthodontist', 'AM'],
    kavya: ['Dr Kavya Maheesan, MDS', 'Consultant Endodontist', 'KM'],
    fadhil: ['Dr Fadhil Mohammed, MDS', 'Consultant Orthodontist', 'FM']
  };
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), backdrop = $('.sheet__backdrop', sheet);
  var lastFocus = null, closeTimer = 0;

  function openSheet(tile) {
    clearTimeout(closeTimer);
    [panel, backdrop].forEach(function (el) { if (el.getAnimations) el.getAnimations().forEach(function (x) { x.cancel(); }); });
    var id = tile.getAttribute('data-id');
    var title = $('.tx__open', tile).textContent.trim();
    var docs = (tile.getAttribute('data-docs') || '').split(',').filter(Boolean);
    body.innerHTML =
      ($('.tx__media img', tile) ? '<div class="sheet__pic"><img src="' + esc($('.tx__media img', tile).currentSrc || $('.tx__media img', tile).src) + '" alt="" width="800" height="533"></div>' : '') +
      '<p class="sheet__num" aria-hidden="true">' + esc($('.tx__num', tile).textContent) + '</p>' +
      '<p class="sheet__cat">' + esc($('.tx__cat', tile).textContent) + '</p>' +
      '<h2 class="sheet__title" id="sheet-title">' + esc(title) + '</h2>' +
      '<p class="sheet__desc">' + esc($('.tx__desc', tile).textContent) + '</p>' +
      '<p class="sheet__label">Who sees it</p>' +
      (docs.length
        ? '<div class="sheet__docs">' + docs.map(function (k) { var d = DOCS[k]; return '<div class="sheet__doc"><span class="sheet__mono" aria-hidden="true">' + d[2] + '</span><div><strong>' + esc(d[0]) + '</strong><span>' + esc(d[1]) + '</span></div></div>'; }).join('') + '</div>'
        : '<p class="sheet__nodoc">' + esc($('.tx__who', tile).textContent) + '</p>') +
      '<div class="sheet__ctas"><button class="btn btn--primary" type="button" data-book="' + esc(id) + '">Book this treatment</button>' +
      '<a class="btn btn--ghost" href="' + wa('Hello Smylz Dental Centre, I would like to ask about ' + title + '.') + '" target="_blank" rel="noopener">Ask on WhatsApp</a></div>';
    if (!sheet.hidden) { body.scrollTop = 0; return; }
    lastFocus = document.activeElement;
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    anim(backdrop, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', fill: 'backwards' });
    anim(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 520, easing: EASE, fill: 'backwards' });
    $$('.sheet__body > *', panel).forEach(function (el, i) { anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 140 + i * 45, easing: EASE, fill: 'backwards' }); });
    $('.sheet__close', panel).focus({ preventScroll: true });
  }
  function closeSheet(instant) {
    if (sheet.hidden) return;
    $$('*', sheet).concat([sheet]).forEach(function (el) { if (el.getAnimations) el.getAnimations().forEach(function (x) { x.cancel(); }); });
    var done = function () {
      sheet.hidden = true;
      document.documentElement.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (instant || reduced || !panel.animate) { done(); return; }
    panel.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' });
    backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-in', fill: 'forwards' });
    closeTimer = setTimeout(function () {
      done();
      [panel, backdrop].forEach(function (el) { el.getAnimations().forEach(function (x) { x.cancel(); }); });
    }, 250);
  }
  tiles.forEach(function (t) { $('.tx__open', t).addEventListener('click', function () { openSheet(t); }); });
  $$('[data-open]').forEach(function (a) {
    a.addEventListener('click', function (e) { var t = $('#tx-' + a.getAttribute('data-open')); if (t) { e.preventDefault(); openSheet(t); } });
  });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
    var b = e.target.closest('[data-book]');
    if (b) { var id = b.getAttribute('data-book'); closeSheet(true); bookTreatment(id); }
  });
  document.addEventListener('keydown', function (e) {
    if (sheet.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
    if (e.key === 'Tab') {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });


  /* ---------- team strip: moves sideways with the page scroll (STD-29DEC) ----------
     With motion allowed the section pins and the page scroll slides the track left (scrolling up slides it back), then
     releases. One passive, rAF-throttled scroll listener maps progress 0..1 to a translate3d; the wheel is never
     intercepted. Drag/swipe and the arrow buttons move the page by the same amount, so all three stay in step.
     With reduced motion (or no JS) it stays a plain swipeable snap row. */
  var teamSec = $('#team'), tView = $('#team-view'), tTrack = $('#team-track');
  if (teamSec && tView && tTrack) {
    var tPin = $('.team__pin', teamSec), tCards = $$('.doc', tTrack), tNow = $('#team-now'), tBar = $('.team__bar span', teamSec);
    var tPrev = $('[data-team-prev]', teamSec), tNext = $('[data-team-next]', teamSec);
    var tPinned = !reduced && typeof requestAnimationFrame === 'function';
    var tTravel = 0, tX = 0, tTop = 0, tRaf = 0;
    var tPad = function () { return tCards[0].offsetLeft; };
    var tPos = function () { return tPinned ? tX : tView.scrollLeft; };
    var tMax = function () { return tPinned ? tTravel : tView.scrollWidth - tView.clientWidth; };
    var tCardX = function (i) { return Math.max(0, Math.min(tMax(), tCards[i].offsetLeft - tPad())); };
    // Pinned, the travel is shorter than the row of cards, so the counter and the arrows follow progress along the
    // strip (01 at the start, 04 at the end); as a swipe row they follow the snap points.
    var tStep = function (i) { return i / (tCards.length - 1) * tMax(); };
    var tCurrent = function () {
      if (tPinned) return tMax() > 0 ? Math.round(tPos() / tMax() * (tCards.length - 1)) : 0;
      if (tPos() >= tMax() - 4) return tCards.length - 1;
      var i = 0; tCards.forEach(function (c, k) { if (tCardX(k) <= tPos() + 8) i = k; }); return i;
    };
    var tUi = function () {
      var m = tMax(), seen = m > 0 ? (tPos() + tView.clientWidth) / (m + tView.clientWidth) : 1;
      tNow.textContent = ('0' + (tCurrent() + 1)).slice(-2);
      tBar.style.transform = 'scaleX(' + Math.min(1, seen).toFixed(4) + ')';
      tPrev.disabled = tPos() <= 4;
      tNext.disabled = tPos() >= m - 4;
    };
    var tGo = function (i) {
      i = Math.max(0, Math.min(tCards.length - 1, i));
      if (tPinned) window.scrollTo({ top: window.pageYOffset + teamSec.getBoundingClientRect().top - tTop + tStep(i), behavior: 'smooth' });
      else tView.scrollTo({ left: tCardX(i), behavior: reduced ? 'auto' : 'smooth' });
    };
    tPrev.addEventListener('click', function () { tGo(tCurrent() - 1); });
    tNext.addEventListener('click', function () { tGo(tCurrent() + 1); });

    if (tPinned) {
      teamSec.classList.add('is-pinned');
      // Progress is read from the section's live position, so anything above changing height never knocks it out of step.
      var tPaint = function () {
        var p = tTravel ? Math.min(1, Math.max(0, (tTop - teamSec.getBoundingClientRect().top) / tTravel)) : 0;
        tX = p * tTravel;
        tTrack.style.transform = 'translate3d(' + (-tX).toFixed(1) + 'px, 0, 0)';
        tUi();
      };
      var tMeasure = function () {
        tTravel = Math.max(0, tTrack.offsetWidth - tView.clientWidth);
        // A pin taller than the screen (short phones) sticks by its lower part, so the strip itself stays in view.
        tTop = Math.min(0, window.innerHeight - tPin.offsetHeight);
        tPin.style.top = tTop + 'px';
        teamSec.style.height = (tPin.offsetHeight + tTravel) + 'px';
        tPaint();
      };
      window.addEventListener('scroll', function () { if (!tRaf) tRaf = requestAnimationFrame(function () { tRaf = 0; tPaint(); }); }, { passive: true });
      window.addEventListener('resize', function () { requestAnimationFrame(tMeasure); });
      window.addEventListener('load', tMeasure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(tMeasure);
      tMeasure();
      // Drag (mouse) or sideways swipe (touch; vertical pans stay native via touch-action: pan-y): 1 px along the strip
      // is 1 px of page scroll, so the strip follows the finger and stays in sync with the scroll position.
      // A touch pointer is already captured by the browser, so capture is only taken for the mouse, and the drag ends on
      // pointerup/pointercancel only: re-capturing a touch fires lostpointercapture, which used to end the swipe after 15 px.
      var drag = null, html = document.documentElement;
      var endDrag = function () { if (!drag) return; drag = null; tView.classList.remove('is-dragging'); html.style.scrollBehavior = ''; };
      tView.addEventListener('pointerdown', function (e) { if (e.button === 0) drag = { x: e.clientX, y: window.pageYOffset, id: e.pointerId, on: false }; });
      tView.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (e.pointerType === 'mouse' && !(e.buttons & 1)) { endDrag(); return; } // button released outside the window
        var dx = drag.x - e.clientX;
        if (!drag.on) {
          if (Math.abs(dx) < 6) return;
          drag.on = true; html.style.scrollBehavior = 'auto'; tView.classList.add('is-dragging');
          if (e.pointerType === 'mouse' && !tView.hasPointerCapture(e.pointerId)) {
            try { tView.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
          }
        }
        window.scrollTo(0, drag.y + dx);
      });
      ['pointerup', 'pointercancel'].forEach(function (t) { tView.addEventListener(t, endDrag); });
      // A sideways trackpad swipe over the strip moves it the same way.
      tView.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) window.scrollBy(0, e.deltaX * (e.deltaMode === 1 ? 16 : 1));
      }, { passive: true });
    } else {
      tView.addEventListener('scroll', function () { if (!tRaf) tRaf = requestAnimationFrame(function () { tRaf = 0; tUi(); }); }, { passive: true });
      window.addEventListener('resize', tUi);
      tUi();
    }
  }

  /* ---------- booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#bk'), steps = $$('.bk__step', form), daysBox = $('#bk-days'), goBtn = $('#wa-go');
  var step = 1;
  (function buildDays() {
    var n = kolkataNow();
    var base = new Date(Date.UTC(n.y, n.m - 1, n.d));
    var html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base.getTime() + i * 86400000);
      var wd = dt.getUTCDay();
      var closed = !isOpenDay(wd) || (i === 0 && n.min >= CLOSE_MIN - 60);
      var label = DAY_NAMES[wd] + ' ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      html += '<label class="day"><input type="radio" name="day" value="' + label + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (closed ? ', not available' : '') + '"><span><b>' + (i === 0 ? 'Today' : DAY_NAMES[wd].slice(0, 3)) + '</b><i>' + dt.getUTCDate() + '</i></span></label>';
    }
    daysBox.innerHTML = html;
  })();
  function val(name) { var c = $('input[name="' + name + '"]:checked', form); return c ? c.value : ''; }
  function digits(s) { return s.replace(/\D/g, ''); }
  function phoneOk(s) { var d = digits(s); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d.length === 10; }
  function details() {
    return { tx: val('treatment'), day: val('day'), sess: val('session'), name: $('#b-name').value.trim(), phone: $('#b-phone').value.trim() };
  }
  function message(d) {
    return 'Hello Smylz Dental Centre, I would like to request an appointment.\n' +
      'Treatment: ' + d.tx + '\n' + 'Day: ' + d.day + '\n' + 'Session: ' + d.sess + '\n' +
      'Name: ' + d.name + '\n' + 'Phone: ' + d.phone + '\n' + 'Please confirm a time. Thank you.';
  }
  function valid(d) { return d.tx && d.day && d.sess && d.name.length > 1 && phoneOk(d.phone); }
  function refresh() {
    var d = details();
    $('#bk-summary').innerHTML = (d.tx || d.day) ? '<dl><dt>Service</dt><dd>' + esc(d.tx || '-') + '</dd><dt>Day</dt><dd>' + esc(d.day || '-') + '</dd><dt>Session</dt><dd>' + esc(d.sess || '-') + '</dd></dl>' : '';
    var ok = valid(d);
    goBtn.href = ok ? wa(message(d)) : wa('Hello Smylz Dental Centre, I would like to book an appointment.');
    goBtn.classList.toggle('is-locked', !ok);
    goBtn.setAttribute('aria-disabled', String(!ok));
    if (ok) $('[data-err="3"]').hidden = true;
  }
  function go(n) {
    step = n;
    steps.forEach(function (s) {
      var on = +s.getAttribute('data-step') === n;
      s.classList.toggle('is-active', on);
      if (on) anim(s, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE, fill: 'backwards' });
    });
    $$('[data-dot]', form).forEach(function (d) { d.classList.toggle('is-on', +d.getAttribute('data-dot') <= n); });
    $$('.bk__err', form).forEach(function (e) { e.hidden = true; });
    refresh();
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('change', function () { $$('.bk__err', form).forEach(function (e) { e.hidden = true; }); refresh(); });
  form.addEventListener('input', refresh);
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-back]')) { go(Math.max(1, step - 1)); return; }
    if (e.target.closest('[data-next]')) {
      var d = details();
      if (step === 1 && !d.tx) { $('[data-err="1"]').hidden = false; return; }
      if (step === 2 && !(d.day && d.sess)) { $('[data-err="2"]').hidden = false; return; }
      go(step + 1);
    }
  });
  goBtn.addEventListener('click', function (e) {
    if (!valid(details())) { e.preventDefault(); $('[data-err="3"]').hidden = false; }
  });
  function bookTreatment(id) {
    var input = $('input[name="treatment"][data-id="' + id + '"]', form);
    if (input) input.checked = true;
    document.getElementById('book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    go(2);
  }
  refresh();

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var fab = $('#chat-fab'), chat = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');
  var FALLBACK = "I'll pass this to the front desk, or tap WhatsApp to ask the clinic directly.";
  var RULES = [
    [/(price|cost|fee|charge|how much|rate|expens)/, function () { return 'Fees are not listed on the clinic\'s website. ' + FALLBACK; }],
    [/(hour|timing|time|open|close|when|sunday|saturday|today|tomorrow)/, function () { return 'Smylz Dental Centre is open Monday to Saturday, 10 AM to 6 PM. Sunday closed.\nRight now: ' + statusInfo().text + '.'; }],
    [/(where|address|location|locat|direction|map|reach|find you|landmark)/, function () { return 'Union Complex, Opp Hotel Saffire, Talap, South Bazar, Kannur 670002.\nThe Visit section below has a Google Maps link.'; }],
    [/(book|appointment|slot|schedule|reserve)/, function () { return 'Use the booking form on this page: pick a service, a day and a session, and WhatsApp opens with your details filled in. You can also call 0497 2766288 or 0497 3580461.'; }],
    [/(emergenc|urgent|pain|swell|broken|injur|accident|bleed)/, function () { return 'The clinic offers dental emergency care. Please call the helpline on 98956 66042 so the team knows you are coming.'; }],
    [/(whatsapp|phone|call|number|contact|mobile|helpline|landline)/, function () { return 'For appointments: 0497 2766288 or 0497 3580461.\nHelpline and WhatsApp: 98956 66042.'; }],
    [/(e-?mail|mail id)/, function () { return 'You can email the clinic at drfaizalcp@gmail.com.'; }],
    [/(brace|orthodont|align|crooked|straight|clear tray|dentofacial|jaw growth)/, function () { return 'Orthodontics, Dental Aligners and Dentofacial Orthopedics are seen by the consultant orthodontists, Dr Ashel Mohandas, MDS, and Dr Fadhil Mohammed, MDS.'; }],
    [/(root canal|endodont|rct|nerve)/, function () { return 'Endodontics, including root canal treatment, is seen by Dr Kavya Maheesan, MDS, Consultant Endodontist.'; }],
    [/(child|kid|baby|infant|toddler|son|daughter|pedo|paedo)/, function () { return 'Infant oral healthcare is part of the clinic\'s services. Dr Faizal CP, MDS, is a Specialist Pedodontist and the Chief Dental Surgeon.'; }],
    [/(special.?needs|disab|autis)/, function () { return 'Yes, the clinic lists oral healthcare for special-needs patients among its services. Call 0497 2766288 to plan the visit.'; }],
    [/(anesthe|anaesthe|sedat|asleep)/, function () { return 'The clinic lists treatment of advanced, complex dental disease under general anesthesia. Ask the front desk whether it suits your situation.'; }],
    [/(clean|whiten|scal|stain)/, function () { return 'Tooth Cleaning and Whitening is one of the clinic\'s services. You can book it with the form on this page.'; }],
    [/(surgery|surgeon|extract|removal|wisdom|maxillofacial)/, function () { return 'Oral and maxillofacial surgery is one of the clinic\'s services. Call 0497 2766288 to ask which doctor you will see.'; }],
    [/(filling|cavit|decay|restor)/, function () { return 'Restorative dentistry, such as fillings for decayed or damaged teeth, is one of the clinic\'s services.'; }],
    [/(prevent|check.?up)/, function () { return 'Preventive Dentistry and check-ups are part of the clinic\'s services. Choose "Check-up" in the booking form.'; }],
    [/(doctor|dentist|team|specialist|who|dr\b)/, function () { return 'The team:\nDr Faizal CP, MDS, Specialist Pedodontist, Chief Dental Surgeon\nDr Ashel Mohandas, MDS, Consultant Orthodontist\nDr Kavya Maheesan, MDS, Consultant Endodontist\nDr Fadhil Mohammed, MDS, Consultant Orthodontist'; }],
    [/(treatment|service|offer|do you do|provide|speciali)/, function () { return 'The clinic\'s services: Infant oral healthcare, Preventive Dentistry, Endodontics, Oral healthcare for special-needs patients, Treatment under general anesthesia, Restorative dentistry, Dental emergency care, Orthodontics, Dental Aligners, Dentofacial Orthopedics, Oral and maxillofacial surgery, Tooth Cleaning and Whitening.'; }],
    [/^(hello|hi|hey|namaste|salaam|good (morning|afternoon|evening))\b/, function () { return 'Hello! Ask me about timings, the doctors, treatments or how to book.'; }]
  ];
  function reply(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(s)) return RULES[i][1]();
    return FALLBACK;
  }
  function addMsg(text, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    m.textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg(q, 'me');
    var t = addMsg('Typing...', 'bot');
    t.classList.add('msg--typing');
    setTimeout(function () { t.classList.remove('msg--typing'); t.textContent = reply(q); log.scrollTop = log.scrollHeight; }, 550);
  }
  var greeted = false;
  function openChat() {
    chat.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    if (!greeted) { greeted = true; addMsg('Hello, this is the Smylz Dental Centre front desk (demo). Ask about timings, doctors, treatments or booking.', 'bot'); }
    anim(chat, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE, fill: 'backwards' });
    input.focus({ preventScroll: true });
  }
  function closeChat() { chat.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.focus({ preventScroll: true }); }
  fab.addEventListener('click', openChat);
  $('#chat-x').addEventListener('click', closeChat);
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !chat.hidden && sheet.hidden) closeChat(); });

  // On phones (CSS only styles .is-tucked under 760 px), tuck the chat button away over the hero, where the
  // bottom bar already offers WhatsApp, and while the booking form is mid-screen, so it never covers text or a field.
  var bookerMid = false;
  function tuck() { fab.classList.toggle('is-tucked', bookerMid || window.scrollY < hero.offsetHeight * 0.55); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { bookerMid = en[0].isIntersecting; tuck(); }, { rootMargin: '-30% 0px -30% 0px' }).observe($('.booker'));
  }
  window.addEventListener('scroll', tuck, { passive: true });
  tuck();
})();
