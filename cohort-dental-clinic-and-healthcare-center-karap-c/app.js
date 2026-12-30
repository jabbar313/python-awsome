/* Cohort Dental Clinic and Healthcare Center: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '918714563997';
  var PHONE_LABEL = '+91 87145 63997';
  var EMAIL = 'cohortngo@gmail.com';
  var ADDRESS = 'First Floor, Lesley Building, Balusseri Road, near Karaparamba Post Office, Karaparamba, Kozhikode, Kerala 673010';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Cohort Dental Clinic and Healthcare Center, Lesley Building, Balusseri Road, Karaparamba, Kozhikode 673010');
  var HOURS_TEXT = 'Monday to Saturday, 9:30 AM to 6:30 PM. Sunday closed.';
  var OPEN = 570, CLOSE = 1110; /* 9:30 AM and 6:30 PM, minutes after midnight (IST) */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el.animate) return null; return el.animate(frames, opts); }
  var running = [];
  function track(a) { if (a) running.push(a); return a; }

  /* ---------- Fixed top offset ---------- */
  var top = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header shadow once the page moves (IntersectionObserver, no scroll listener) ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:60px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) $$('a', nav).forEach(function (a, i) { anim(a, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 50, easing: EASE, fill: 'backwards' }); });
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Time in Asia/Kolkata ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  function status() {
    var t = istNow(), d = t.day, m = t.mins;
    if (d !== 0 && m >= OPEN && m < CLOSE) return { open: true, text: 'Open now, until 6:30 PM', short: 'Open until 6:30 PM' };
    if (d !== 0 && m < OPEN) return { open: false, text: 'Closed now, opens today at 9:30 AM', short: 'Opens 9:30 AM' };
    if (d === 6 || d === 0) return { open: false, text: 'Closed now, opens Monday at 9:30 AM', short: 'Opens Mon 9:30 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 9:30 AM', short: 'Opens 9:30 AM' };
  }
  function renderStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = el.classList.contains('status--sm') || el.classList.contains('status--card') ? s.short : s.text;
    });
    var today = istNow().day;
    $$('.hours__table tr').forEach(function (tr) {
      var on = +tr.getAttribute('data-day') === today;
      tr.classList.toggle('is-today', on);
      if (on) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro + scroll reveal (nothing hidden in CSS; WAAPI 'backwards' fill only) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    track(anim(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 80 + i * 110, easing: EASE, fill: 'backwards' }));
  });
  var rings = $('.hero__rings');
  if (rings) track(anim(rings, [{ opacity: 0, transform: 'translateY(-50%) scale(.9)' }, { opacity: 1, transform: 'translateY(-50%) scale(1)' }], { duration: 1600, easing: EASE, fill: 'backwards' }));

  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var sibs = $$('.reveal', en.target.parentElement);
        var idx = Math.max(0, sibs.indexOf(en.target));
        track(anim(en.target, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(idx, 4) * 90, easing: EASE, fill: 'backwards' }));
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });

    /* Treatment tiles: slow opener (STD-29DEC, after Elite's). Each tile rises gently, a soft tint curtain lifts off
       its 3D picture, then the title and the one-line explanation fade in. Tiles open one after another (150 ms
       apart) as they come into view, sideways too, once each, and only tiles still below the fold at load. */
    var OPEN_EASE = 'cubic-bezier(.22, 1, .36, 1)';
    var tileIo = new IntersectionObserver(function (entries) {
      entries.filter(function (en) { return en.isIntersecting; }).forEach(function (en, i) {
        var t = en.target, d = i * 150;
        tileIo.unobserve(t);
        t.setAttribute('data-opener', 'open');
        anim(t, [{ opacity: 0, transform: 'translateY(56px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: d, easing: OPEN_EASE, fill: 'backwards' });
        anim($('.tile__curtain', t), [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 1000, delay: d + 250, easing: 'cubic-bezier(.65, 0, .15, 1)', fill: 'backwards' });
        anim($('.tile__art img', t), [{ transform: 'scale(1.14) translateY(12px)', filter: 'blur(6px)' }, { transform: 'none', filter: 'none' }], { duration: 1100, delay: d + 250, easing: OPEN_EASE, fill: 'backwards' });
        [$('.tile__title', t), $('.tile__sum', t), $('.tile__more', t)].forEach(function (el, k) {
          anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay: d + 650 + k * 110, easing: OPEN_EASE, fill: 'backwards' });
        });
        /* Safety net: an opening that never got going is shown in full */
        setTimeout(function () { t.getAnimations({ subtree: true }).forEach(function (a) { if (a.playState !== 'finished' && (a.currentTime || 0) < 100) a.finish(); }); }, d + 2600);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
    $$('.tile').forEach(function (t) { if (t.getBoundingClientRect().top > window.innerHeight) { t.setAttribute('data-opener', 'pending'); tileIo.observe(t); } });
  }
  /* Safety net: whatever is still mid-animation after 2.6 s is shown in full */
  setTimeout(function () { running.forEach(function (a) { if (a.playState === 'running' && a.currentTime < 200) a.finish(); }); }, 2600);

  /* ---------- Scroll-linked strips (STD-29DEC): treatments + clinic tour, after Dr Vivek's clinic strip ----------
     With motion allowed, each strip's section pins under the header and the page scroll slides the row sideways
     (scrolling up slides it back), then releases. One passive, rAF-throttled scroll listener maps the section's
     progress 0..1 to a translate3d on the row; the wheel is never intercepted. A sideways drag, swipe or trackpad
     swipe on the row scrolls the page by the matching amount, so the row, the count and the buttons always agree.
     Reduced motion, no JS, or a screen too short for the pin: the plain swipeable snap row. */
  var root = document.documentElement;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return ('0' + n).slice(-2); }
  function jumpTo(y, smooth) {
    if (smooth && !reduced) { window.scrollTo({ top: y, behavior: 'smooth' }); return; }
    root.style.scrollBehavior = 'auto'; window.scrollTo(0, y); root.style.scrollBehavior = '';
  }
  var strips = $$('[data-strip]').map(function (sec) {
    var pin = $('[data-strip-pin]', sec), row = $('[data-strip-track]', sec), items = $$(':scope > *', row);
    var now = $('[data-strip-now]', sec), bar = $('[data-strip-bar]', sec), hint = $('[data-strip-hint]', sec);
    var prev = $('[data-strip-prev]', sec), next = $('[data-strip-next]', sec);
    var S = { pinned: false, travel: 0, dist: 0, x: 0, p: 0, stick: 0 };
    var hintText = hint ? hint.textContent : '';
    var edge = function () { return items[0].offsetLeft; };
    var posX = function () { return S.pinned ? S.x : row.scrollLeft; };
    var maxX = function () { return S.pinned ? S.travel : Math.max(0, row.scrollWidth - row.clientWidth); };
    var itemX = function (i) { return clamp(items[i].offsetLeft - edge(), 0, maxX()); };
    /* The count names the tile nearest the left edge, so prev/next always step one tile at a time */
    function current() {
      var x = posX(), k = 0, best = Infinity;
      items.forEach(function (it, j) { var d = Math.abs(it.offsetLeft - edge() - x); if (d < best) { best = d; k = j; } });
      return k;
    }
    function setPinned(on) {
      if (S.pinned === on) return;
      S.pinned = on;
      sec.classList.toggle('is-pinned', on);
      row.style.transform = '';
      row.scrollLeft = 0;
      if (hint) hint.textContent = on ? 'Scroll or swipe' : hintText;
    }
    S.read = function () { if (S.pinned) S.p = S.dist ? clamp((S.stick - sec.getBoundingClientRect().top) / S.dist, 0, 1) : 0; };
    S.write = function () {
      if (S.pinned) { S.x = S.p * S.travel; row.style.transform = 'translate3d(' + (-S.x).toFixed(1) + 'px, 0, 0)'; }
      var max = maxX(), pos = posX();
      if (now) now.textContent = pad2(current() + 1);
      if (bar) bar.style.transform = 'scaleX(' + (max ? (0.34 + 0.66 * pos / max) : 1).toFixed(4) + ')';
      if (prev) prev.disabled = pos <= 4;
      if (next) next.disabled = pos >= max - 4;
    };
    /* The pin is as tall as its content and sticks in the middle of the room left between the header and the
       phone bottom bar, so the page runs straight into it and out of it without empty bands */
    S.measure = function () {
      setPinned(!reduced);
      if (S.pinned) {
        var topH = top.offsetHeight, bb = $('.bottombar');
        var room = window.innerHeight - topH - (bb && getComputedStyle(bb).display !== 'none' ? bb.offsetHeight : 0);
        S.travel = Math.max(0, row.offsetWidth - pin.clientWidth);
        if (S.travel < 40 || pin.offsetHeight > room + 2) setPinned(false);
        else S.stick = Math.round(topH + Math.max(0, (room - pin.offsetHeight) / 2));
      }
      S.dist = S.pinned ? Math.round(S.travel * (window.innerWidth < 768 ? 0.75 : 1)) : 0;
      sec.style.height = S.pinned ? (pin.offsetHeight + S.dist) + 'px' : '';
      pin.style.top = S.pinned ? S.stick + 'px' : '';
      sec.style.scrollMarginTop = S.pinned ? S.stick + 'px' : '';
      S.read(); S.write();
    };
    function go(i, instant) {
      i = clamp(i, 0, items.length - 1);
      if (S.pinned) jumpTo(Math.round(window.pageYOffset + sec.getBoundingClientRect().top - S.stick + (S.travel ? itemX(i) / S.travel : 0) * S.dist), !instant);
      else row.scrollTo({ left: itemX(i), behavior: reduced || instant ? 'auto' : 'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { go(current() - 1); });
    if (next) next.addEventListener('click', function () { go(current() + 1); });
    row.addEventListener('scroll', function () { if (!S.pinned) requestFrame(); }, { passive: true });

    /* Pinned: a sideways drag (finger or mouse) or a trackpad swipe moves the page, which moves the row */
    var drag = null, dragged = false;
    row.addEventListener('pointerdown', function (e) {
      if (!S.pinned || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sy: window.pageYOffset, on: false, mouse: e.pointerType === 'mouse' };
      dragged = false;
    }, { passive: true });
    row.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        if (Math.abs(dx) < 8) return;
        drag.on = dragged = true;
        sec.classList.add('is-dragging');
        if (drag.mouse && row.setPointerCapture) row.setPointerCapture(e.pointerId);
      }
      jumpTo(drag.sy - dx * (S.travel ? S.dist / S.travel : 1));
    }, { passive: true });
    var endDrag = function () { drag = null; sec.classList.remove('is-dragging'); };
    row.addEventListener('pointerup', endDrag, { passive: true });
    row.addEventListener('pointercancel', endDrag, { passive: true });
    row.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    row.addEventListener('wheel', function (e) {
      if (S.pinned && Math.abs(e.deltaX) > Math.abs(e.deltaY)) jumpTo(window.pageYOffset + e.deltaX * (S.travel ? S.dist / S.travel : 1));
    }, { passive: true });
    /* Keyboard: tabbing onto a tile that sits off to the side scrolls the page to where it is in view
       (one frame later, so it wins over the browser's own focus scroll) */
    row.addEventListener('focusin', function (e) {
      if (!S.pinned) return;
      var it = items.filter(function (n) { return n.contains(e.target); })[0];
      if (!it) return;
      requestAnimationFrame(function () {
        pin.scrollLeft = 0;
        var r = it.getBoundingClientRect();
        if (r.left < 0 || r.right > window.innerWidth || r.top < top.offsetHeight || r.bottom > window.innerHeight) go(items.indexOf(it), true);
      });
    });
    /* Off-screen pictures sit behind the pin's clip, where lazy loading would fetch them only as they slide in */
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        $$('img', row).forEach(function (im) { im.loading = 'eager'; });
        near.disconnect();
      }, { rootMargin: '150% 0px' });
      near.observe(sec);
    }
    return S;
  });

  /* Ticker: keeps its slow drift and also runs with the page scroll (down moves it on, up moves it back) */
  var tick = null, tickTrack = $('.ticker__track');
  if (tickTrack && !reduced && typeof requestAnimationFrame === 'function') {
    tick = { list: $('.ticker__list', tickTrack), w: 0, drift: 0, last: 0, hover: false, on: true, loop: 0 };
    tickTrack.classList.add('is-linked');
    tick.fill = function () {
      tick.w = tick.list.offsetWidth;
      var lists = $$('.ticker__list', tickTrack);
      while (tick.w && lists.length * tick.w < tick.w + tickTrack.parentElement.clientWidth + 2) {
        var c = tick.list.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tickTrack.appendChild(c); lists.push(c);
      }
    };
    tick.paint = function () {
      var sx = window.pageYOffset * 0.4, x = tick.w ? (tick.drift + sx) % tick.w : 0;
      tickTrack.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px, 0, 0)';
      tickTrack.setAttribute('data-scroll-x', Math.round(sx));
    };
    var tickStep = function (t) {
      tick.loop = 0;
      if (!tick.on) { tick.last = 0; return; }
      var dt = tick.last ? Math.min(64, t - tick.last) : 0;
      tick.last = t;
      if (!tick.hover) tick.drift += dt * tick.w / 42000;
      tick.paint();
      tick.loop = requestAnimationFrame(tickStep);
    };
    var ticker = $('.ticker');
    ticker.addEventListener('mouseenter', function () { tick.hover = true; });
    ticker.addEventListener('mouseleave', function () { tick.hover = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
      tick.on = e[0].isIntersecting;
      if (tick.on && !tick.loop) tick.loop = requestAnimationFrame(tickStep);
    }).observe(ticker);
    tick.fill();
    tick.loop = requestAnimationFrame(tickStep);
  }

  /* One passive scroll listener, one frame: read every strip's position first, then write */
  var frame = 0;
  function requestFrame() {
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      strips.forEach(function (S) { S.read(); });
      strips.forEach(function (S) { S.write(); });
    });
  }
  function measureAll() { strips.forEach(function (S) { S.measure(); }); if (tick) tick.fill(); }
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', function () { requestAnimationFrame(measureAll); }, { passive: true });
  window.addEventListener('load', measureAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureAll);
  measureAll();

  /* ---------- Treatment side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), backdrop = $('.sheet__backdrop', sheet);
  var TX = {
    aligners: { title: 'Clear aligners', book: 'Clear aligners', ask: 'Hello Cohort Dental Clinic, I have a question about clear aligners.' },
    implants: { title: 'Dental implants', book: 'Dental implants', ask: 'Hello Cohort Dental Clinic, I have a question about dental implants.' },
    ask: { title: 'Something else on your mind?', book: 'Consultation or another question', ask: 'Hello Cohort Dental Clinic, I have a question.' }
  };
  var lastFocus = null, sheetAnims = [], currentTx = null;
  function openSheet(id, opener) {
    var t = TX[id], tile = $('.tile[data-id="' + id + '"]');
    if (!t || !tile) return;
    currentTx = id;
    lastFocus = opener || document.activeElement;
    $('#sheet-title').textContent = t.title;
    $('#sheet-art').innerHTML = $('.tile__art picture', tile).outerHTML.replace(' loading="lazy"', '');
    $('#sheet-body').innerHTML = $('.tile__detail', tile).innerHTML;
    $('#sheet-wa').href = wa(t.ask);
    $('#sheet-book').textContent = id === 'ask' ? 'Book a consultation' : 'Book this treatment';
    sheetAnims.forEach(function (a) { a.cancel(); });
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    sheetAnims = [anim(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 560, easing: EASE }),
      anim(backdrop, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' })].filter(Boolean);
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet(restore) {
    if (sheet.hidden) return;
    sheetAnims.forEach(function (a) { a.cancel(); });
    var done = function () { sheet.hidden = true; document.documentElement.style.overflow = ''; };
    var out = anim(panel, [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 260, easing: 'cubic-bezier(.4, 0, 1, 1)' });
    anim(backdrop, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in' });
    if (out) { sheetAnims = [out]; out.onfinish = done; setTimeout(done, 320); } else done();
    if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open'), b); }); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!sheet.hidden) { e.preventDefault(); closeSheet(); return; }
      if (chatOpen) { setChat(false); return; }
      if (nav.classList.contains('is-open')) setMenu(false);
    }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var t = TX[currentTx];
    closeSheet(false);
    var input = $('input[name="treatment"][value="' + t.book + '"]');
    if (input) input.checked = true;
    goStep(2);
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 60);
  });

  /* ---------- Booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), daysBox = $('#days'), waGo = $('#wa-go');
  (function buildDays() {
    var t = istNow(), html = '';
    var base = Date.UTC(t.y, t.m - 1, t.d);
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base + i * 86400000), wd = dt.getUTCDay();
      var closed = wd === 0 || (i === 0 && t.mins >= CLOSE - 30);
      var value = DAY_NAMES[wd] + ', ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      var label = i === 0 ? 'Today' : DAY_NAMES[wd].slice(0, 3);
      html += '<label class="day"><input type="radio" name="day" value="' + esc(value) + '"' + (closed ? ' disabled' : '') + '>' +
        '<span><small>' + label + '</small><b>' + dt.getUTCDate() + '</b></span><span class="sr-only">' + esc(value) + (closed ? ', closed' : '') + '</span></label>';
    }
    daysBox.innerHTML = html;
    $$('.day > span.sr-only', daysBox).forEach(function (s) { s.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'; });
  })();

  var step = 1;
  function goStep(n) {
    step = n;
    $$('.step', form).forEach(function (s) {
      var on = +s.getAttribute('data-step') === n;
      s.classList.toggle('is-active', on);
      if (on) anim(s, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE, fill: 'backwards' });
    });
    $$('.steps__item', form).forEach(function (li) {
      var k = +li.getAttribute('data-step-ind');
      li.classList.toggle('is-current', k === n);
      li.classList.toggle('is-done', k < n);
      if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $$('.step__err', form).forEach(function (e) { e.textContent = ''; });
  }
  function val(name) { var i = $('input[name="' + name + '"]:checked', form); return i ? i.value : ''; }
  function digits(s) { return String(s).replace(/\D/g, ''); }
  function phoneOk(p) { var d = digits(p); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d.length === 10; }
  function message() {
    return ['Hello Cohort Dental Clinic, I would like to book a visit.',
      'Treatment: ' + (val('treatment') || '-'),
      'Day: ' + (val('day') || '-'),
      'Session: ' + (val('session') || '-'),
      'Name: ' + ($('#b-name').value.trim() || '-'),
      'Phone: ' + ($('#b-phone').value.trim() || '-')].join('\n');
  }
  function updateLink() { waGo.href = wa(message()); }
  function check(n) {
    if (n === 1 && !val('treatment')) return 'Please choose a treatment, or "Consultation or another question".';
    if (n === 2 && !val('day')) return 'Please pick a day. Sundays are closed.';
    if (n === 2 && !val('session')) return 'Please pick a morning, afternoon or evening session.';
    if (n === 3 && !$('#b-name').value.trim()) return 'Please add your name.';
    if (n === 3 && !phoneOk($('#b-phone').value)) return 'Please add a 10 digit phone number.';
    return '';
  }
  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      var err = check(step);
      if (err) { $('#err-' + step).textContent = err; return; }
      goStep(step + 1);
    });
  });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.max(1, step - 1)); }); });
  form.addEventListener('change', updateLink);
  form.addEventListener('input', updateLink);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  waGo.addEventListener('click', function (e) {
    updateLink();
    var err = check(3);
    if (err) { e.preventDefault(); $('#err-3').textContent = err; }
  });
  updateLink();

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), chatIn = $('#chat-in');
  var chatOpen = false, greeted = false;
  function say(html, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    m.innerHTML = html;
    log.appendChild(m);
    anim(m, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE, fill: 'backwards' });
    log.scrollTop = log.scrollHeight;
  }
  var waLink = function (label) { return '<a href="' + wa('Hello Cohort Dental Clinic, I have a question.') + '" target="_blank" rel="noopener">' + (label || 'WhatsApp') + '</a>'; };
  var RULES = [
    [/\b(cost|costs|price|prices|pricing|fee|fees|charge|charges|rate|rates|rating|ratings|review|reviews|discount|discounts)\b/, function () { return null; }],
    [/\b(time|timing|timings|hour|hours|open|opening|close|closing|closed|when|today|sunday|saturday)\b/, function () { return 'Cohort is open ' + HOURS_TEXT + ' Right now: ' + status().text.toLowerCase() + '. For a late visit, please call to confirm timings.'; }],
    [/\b(where|address|location|located|direction|directions|map|maps|reach|route|karaparamba|landmark)\b/, function () { return 'The clinic is at ' + ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>'; }],
    [/\b(aligner|aligners|invisible|straighten|straight|crooked)\b/, function () { return 'Yes, Cohort posts about clear aligner treatment. The doctor checks at a visit whether aligners suit you. You can book in the form on this page or on ' + waLink() + '.'; }],
    [/\b(implant|implants|missing)\b/, function () { return 'Yes, Cohort posts about dental implant treatment. Whether an implant suits you is decided after the doctor examines you. You can book in the form on this page or on ' + waLink() + '.'; }],
    [/\b(treatment|treatments|service|services|procedure|procedures|dental work)\b/, function () { return 'Cohort posts about clear aligners and dental implants. For anything else, ask the front desk on ' + waLink() + ' or call ' + PHONE_LABEL + '.'; }],
    [/\b(doctor|doctors|dentist|dr|who)\b/, function () { return 'The doctor at Cohort is Dr. Ranju Muralidharan.'; }],
    [/\b(book|booking|appointment|appoint|visit|slot|consult|consultation)\b/, function () { return 'Bookings are made on WhatsApp. Use the three step form on this page, or message ' + waLink(PHONE_LABEL) + ' directly.'; }],
    [/\b(phone|call|number|contact|mobile|whatsapp)\b/, function () { return 'Call or WhatsApp ' + PHONE_LABEL + '. <a href="tel:+' + PHONE + '">Tap to call</a>'; }],
    [/\b(email|mail|gmail)\b/, function () { return 'The clinic email is <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.'; }],
    [/\b(instagram|insta|facebook|social)\b/, function () { return 'Cohort is on Instagram as <a href="https://www.instagram.com/cohorthealthcare" target="_blank" rel="noopener">@cohorthealthcare</a>.'; }],
    [/\b(since|established|new|opened|old|year)\b/, function () { return 'Cohort opened in 2023.'; }],
    [/^(hi|hello|hey|namaste|good morning|good afternoon|good evening)\b/, function () { return 'Hello! I can help with timings, the address, the treatments Cohort posts about, and booking.'; }]
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(s)) { var a = RULES[i][1](); if (a) return a; break; }
    }
    return "I'll pass this to the front desk, or tap " + waLink() + ' to ask them directly.';
  }
  function ask(q) {
    q = q.trim();
    if (!q) return;
    say(esc(q), 'user');
    setTimeout(function () { say(answer(q), 'bot'); }, reduced ? 50 : 420);
  }
  function setChat(open) {
    chatOpen = open;
    chat.classList.toggle('is-open', open);
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!greeted) { greeted = true; say('Hello, I am the demo assistant for Cohort Dental Clinic. Ask me about timings, location or booking.', 'bot'); }
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE, fill: 'backwards' });
      chatIn.focus({ preventScroll: true });
    } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { setChat(true); });
  $('#chat-x').addEventListener('click', function () { setChat(false); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });

  /* On phones, tuck the bubble away while the booking form is on screen */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      chat.classList.toggle('is-tucked', e[0].isIntersecting && !chatOpen);
    }, { threshold: 0.2 }).observe(form);
  }
})();
