/* Dr. Rajkrishnan's Dental Clinic, Thrippunithura: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '919847440013';
  var PHONE_LABEL = '+91 98474 40013';
  var EMAIL = 'mail@rajkrishnan.com';
  var CLINIC = "Dr. Rajkrishnan's Dental Clinic";
  var ADDRESS = 'Vadakkekotta, SH15, Thrippunithura, Kochi, Kerala 682301';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CLINIC + ', ' + ADDRESS);
  var FB = 'https://facebook.com/dr.rajkrishnansdentalclinic';
  var HOURS_TEXT = 'Monday to Saturday, 9:30 AM to 6:30 PM. Sunday closed.';
  var DOCTOR = 'Dr. Rajkrishnan Chandrasekharan';
  var CREDS = 'BDS, MDS (Conservative Dentistry & Endodontics)';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Fixed banner offset ---------- */
  var top = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header condense (IntersectionObserver, no scroll listener) ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:60px;pointer-events:none';
  document.body.prepend(sentinel);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Time in Asia/Kolkata ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  var OPEN = 570, CLOSE = 1110; /* 9:30 AM to 6:30 PM, Monday to Saturday */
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
      $('.status__text', el).textContent = el.classList.contains('status--sm') ? s.short : s.text;
    });
    var today = istNow().day;
    $$('#week li').forEach(function (li) {
      var on = +li.getAttribute('data-day') === today;
      li.classList.toggle('is-today', on);
      if (on) li.setAttribute('aria-current', 'date'); else li.removeAttribute('aria-current');
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro (type rises out of its line mask) ---------- */
  var intro = [];
  $$('[data-line]').forEach(function (el, i) {
    intro.push(anim(el, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 1100, delay: 120 + i * 140, easing: EASE, fill: 'backwards' }));
  });
  $$('[data-intro]').forEach(function (el, i) {
    intro.push(anim(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: (i === 0 ? 40 : 520 + i * 120), easing: EASE, fill: 'backwards' }));
  });
  // Safety net: whatever happens, the hero is fully shown by 2.6 s.
  setTimeout(function () { intro.forEach(function (a) { if (a && a.playState !== 'finished') a.finish(); }); }, 2600);

  /* ---------- Scroll reveals (only for what is still below the fold) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(sib, 4) * 90, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });
  }

  /* ---------- Scroll-linked strips (STD-29DEC: treatments + clinic placeholders) ----------
     Base: Dr Vivek Amin's pinned clinic strip. With motion allowed, each [data-strip] pins under the header and page scroll
     slides its track sideways (translate3d, progress 0..1 across the pin); scrolling up slides it back. One passive,
     rAF-throttled scroll listener per strip; the wheel is never intercepted. Drag or swipe sideways moves the page by the
     same distance, and prev/next scroll the page to the right card, so all of them stay in step with the scroll position.
     With reduced motion (or no JS) the strip stays a plain swipeable snap row. */
  function initStrip(root) {
    var pin = $('.strip__pin', root), track = $('.strip__track', root), items = Array.prototype.slice.call(track.children);
    var nowEl = $('[data-strip-now]', root), barEl = $('[data-strip-bar]', root), prevB = $('[data-strip-prev]', root), nextB = $('[data-strip-next]', root);
    var pinned = !reduced && typeof requestAnimationFrame === 'function', travel = 0, curX = 0, stick = 0, raf = 0;
    var padL = function () { return items[0].offsetLeft; };
    var posX = function () { return pinned ? curX : track.scrollLeft; };
    var maxX = function () { return pinned ? travel : track.scrollWidth - track.clientWidth; };
    // The card whose resting position is nearest the strip's current offset (the last card once the end is reached).
    function current() {
      if (posX() >= maxX() - 4) return items.length - 1;
      var x = posX(), best = 0;
      items.forEach(function (it, k) { if (Math.abs(itemX(k) - x) < Math.abs(itemX(best) - x)) best = k; });
      return best;
    }
    function paintUi() {
      var seen = pinned ? (curX + pin.clientWidth) / track.offsetWidth : (track.scrollLeft + track.clientWidth) / track.scrollWidth;
      if (nowEl) nowEl.textContent = ('0' + (current() + 1)).slice(-2);
      if (barEl) barEl.style.transform = 'scaleX(' + Math.min(1, seen).toFixed(4) + ')';
      if (prevB) prevB.disabled = posX() <= 4;
      if (nextB) nextB.disabled = posX() >= maxX() - 4;
    }
    function itemX(i) { return Math.max(0, Math.min(maxX(), items[i].offsetLeft - padL())); }
    function rootTop() { return window.pageYOffset + root.getBoundingClientRect().top - stick; }
    function go(i, instant) {
      i = Math.max(0, Math.min(items.length - 1, i));
      if (pinned) window.scrollTo({ top: rootTop() + itemX(i), behavior: instant ? 'auto' : 'smooth' });
      else track.scrollTo({ left: items[i].offsetLeft - padL(), behavior: reduced ? 'auto' : 'smooth' });
    }
    // Prev/next step to the nearest card position that actually differs (near the end, several cards share the end stop).
    function step(dir) {
      var x = posX(), k = dir > 0 ? 0 : items.length - 1;
      for (; k >= 0 && k < items.length; k += dir) if (dir > 0 ? itemX(k) > x + 4 : itemX(k) < x - 4) return go(k);
    }
    if (prevB) prevB.addEventListener('click', function () { step(-1); });
    if (nextB) nextB.addEventListener('click', function () { step(1); });

    if (!pinned) {
      track.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintUi(); }); }, { passive: true });
      window.addEventListener('resize', paintUi);
      paintUi();
      return;
    }

    root.classList.add('is-pinned');
    // Progress comes from the strip's live position, so anything above changing height never knocks it out of step.
    function paint() {
      var p = travel ? Math.min(1, Math.max(0, (stick - root.getBoundingClientRect().top) / travel)) : 0;
      curX = p * travel;
      track.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px, 0, 0)';
      paintUi();
    }
    function measure() {
      stick = parseFloat(getComputedStyle(pin).top) || 0;
      travel = Math.max(0, Math.round(track.offsetWidth - pin.clientWidth));
      root.style.height = (pin.offsetHeight + travel) + 'px';
      paint();
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measure); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { requestAnimationFrame(measure); }); ro.observe(pin); ro.observe(track); }
    measure();

    // Drag (mouse) or sideways swipe (touch: the track is touch-action pan-y) scrolls the page by the same distance,
    // inside the strip's own range, so the track follows. A drag never also opens a card.
    var drag = null, swallow = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, top: window.pageYOffset, on: false };
    }, { passive: true });
    track.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        drag.on = true; track.classList.add('is-dragging');
        if (track.setPointerCapture) try { track.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
      }
      var lo = rootTop(), hi = lo + travel;
      window.scrollTo(0, Math.max(Math.min(drag.top, lo), Math.min(Math.max(drag.top, hi), drag.top - dx)));
    }, { passive: true });
    function endDrag() {
      if (!drag) return;
      if (drag.on) { swallow = true; setTimeout(function () { swallow = false; }, 60); }
      drag = null; track.classList.remove('is-dragging');
    }
    track.addEventListener('pointerup', endDrag, { passive: true });
    track.addEventListener('pointercancel', endDrag, { passive: true });
    track.addEventListener('click', function (e) { if (swallow) { e.preventDefault(); e.stopPropagation(); swallow = false; } }, true);

    // Keyboard: tabbing onto a card that sits off to the side scrolls the page to the point where it is in view.
    track.addEventListener('focusin', function (e) {
      var it = items.filter(function (x) { return x.contains(e.target); })[0]; if (!it) return;
      pin.scrollLeft = 0;
      var r = it.getBoundingClientRect();
      if (r.left < 0 || r.right > pin.clientWidth) go(items.indexOf(it), true);
    });
  }
  $$('[data-strip]').forEach(initStrip);

  /* ---------- Treatment tiles: slow opener (STD-29DEC; base: Elite's "Treatment tiles: slow opener") ----------
     Each tile still below the fold at load is drawn closed by the Web Animations API (paused at its first frame, so
     nothing is hidden in CSS and the page reads fine with JS off). When it comes into view it rises, its 3D picture is
     unveiled by a soft curtain, then the title and the one-line text fade in. Tiles entering together open about
     150 ms apart; each opening takes about 1 s. Once per tile. Reduced motion: none. */
  var OPEN_EASE = 'cubic-bezier(.22, 1, .36, 1)';
  var tiles = $$('#tx-grid .tile');
  if (!reduced && 'IntersectionObserver' in window && document.body.animate) {
    var closed = tiles.filter(function (t) { return t.getBoundingClientRect().top > window.innerHeight; });
    closed.forEach(function (t) {
      var media = $('.tile__media img', t), veil = $('.tile__veil', t), words = $$('.tile__kicker, .tile__title, .tile__text, .tile__more', t);
      var parts = [
        [t, [{ opacity: 0, transform: 'translateY(48px) scale(.97)' }, { opacity: 1, transform: 'none' }], 1000, 0],
        [veil, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 1000, 180],
        [media, [{ transform: 'scale(1.12) translateY(10px)', filter: 'blur(5px)' }, { transform: 'none', filter: 'none' }], 1100, 180]
      ];
      words.forEach(function (w, k) { parts.push([w, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 750, 520 + k * 70]); });
      t._open = parts.map(function (x) {
        var a = x[0].animate(x[1], { duration: x[2], delay: x[3], easing: OPEN_EASE, fill: 'backwards' });
        a.pause(); a.currentTime = 0; a._delay = x[3];
        return a;
      });
      t.setAttribute('data-open', 'closed');
    });
    var openTile = function (t, wait) {
      if (!t._open) return;
      t._open.forEach(function (a) { a.effect.updateTiming({ delay: a._delay + wait }); a.play(); });
      t._open = null;
      t.setAttribute('data-open', 'open');
      tileIo.unobserve(t);
    };
    // One shared queue: a tile never starts sooner than 150 ms after the one before it, even when they enter in separate
    // observer callbacks (a tile sliding in sideways), so they always open in order, one after another.
    var nextSlot = 0;
    var tileIo = new IntersectionObserver(function (entries) {
      entries.filter(function (en) { return en.isIntersecting; })
        .sort(function (a, b) { return tiles.indexOf(a.target) - tiles.indexOf(b.target); })
        .forEach(function (en) {
          var now = performance.now(), wait = Math.max(0, Math.round(nextSlot - now));
          nextSlot = now + wait + 150;
          openTile(en.target, wait);
        });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.18 });
    closed.forEach(function (t) { tileIo.observe(t); });
    // Safety: a tile already scrolled past (a jump link, a fast fling) or printed opens at once.
    var catchRaf = 0, catchUp = function () { catchRaf = 0; closed.forEach(function (t) { if (t._open && t.getBoundingClientRect().bottom < 0) openTile(t, 0); }); };
    window.addEventListener('scroll', function () { if (!catchRaf) catchRaf = requestAnimationFrame(catchUp); }, { passive: true });
    window.addEventListener('beforeprint', function () { closed.forEach(function (t) { if (t._open) { openTile(t, 0); t.getAnimations().forEach(function (a) { a.finish(); }); } }); });
  }

  /* ---------- Treatments ---------- */
  var TX = {
    endo: {
      name: 'Endodontics', kicker: 'Speciality', book: 'Endodontics',
      desc: 'Endodontics is the dental speciality that looks after the pulp, the soft tissue inside each tooth, and the canals that run through its roots. Its best-known treatment is root canal treatment.',
      note: 'This is a general description of the speciality. Please call the clinic to confirm which procedures are offered.'
    },
    cons: {
      name: 'Conservative dentistry', kicker: 'Speciality', book: 'Conservative dentistry',
      desc: 'Conservative dentistry is the speciality concerned with repairing teeth affected by decay, wear or cracks, while removing as little of the natural tooth as possible. Fillings are the most familiar example.',
      note: 'This is a general description of the speciality. Please call the clinic to confirm which procedures are offered.'
    },
    visit: {
      name: 'Not sure what you need?', kicker: 'First visit', book: 'A first visit (not sure yet)',
      desc: 'If you are not sure which treatment you need, start with a visit. Tell the clinic what you are noticing, and the doctor will examine your teeth and talk you through what is found.',
      note: 'For pain, swelling or anything urgent, call the clinic on ' + PHONE_LABEL + ' rather than waiting for a booking.'
    }
  };
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null, closing = false;
  function openSheet(id, trigger) {
    var t = TX[id]; if (!t) return;
    lastFocus = trigger || document.activeElement;
    closing = false;
    body.innerHTML =
      '<div class="sheet__hero"><p class="sheet__kicker">' + esc(t.kicker) + '</p><h2 class="sheet__title" id="sheet-title">' + esc(t.name) + '</h2></div>' +
      '<div class="sheet__content"><p class="sheet__desc">' + esc(t.desc) + '</p>' +
      '<p class="sheet__label">Who sees this</p>' +
      '<div class="sheet__doc"><span class="mono" aria-hidden="true">RC</span><div><strong>' + esc(DOCTOR) + '</strong><span>' + esc(CREDS) + '</span></div></div>' +
      '<p class="sheet__note">' + esc(t.note) + '</p>' +
      '<div class="sheet__ctas"><button class="btn btn--ruby" type="button" data-book="' + id + '">Book this</button>' +
      '<a class="btn btn--outline" href="' + wa('Hello ' + CLINIC + ', I have a question about ' + t.book.toLowerCase() + '.') + '" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div>';
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    anim(panel, [{ transform: mobile ? 'translateY(60px)' : 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, easing: EASE });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: EASE });
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden || closing) return;
    closing = true;
    // Stop any opening animation first, so Close works at any moment.
    if (panel.getAnimations) panel.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var sc = $('.sheet__scrim', sheet); if (sc.getAnimations) sc.getAnimations().forEach(function (x) { x.cancel(); });
    var done = function () { if (!closing) return; closing = false; sheet.hidden = true; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    var a = anim(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)' });
    if (a) { a.onfinish = done; setTimeout(done, 280); } else done();
  }
  $$('#tx-grid .tile').forEach(function (tile) { tile.addEventListener('click', function () { openSheet(tile.getAttribute('data-id'), tile); }); });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
    var b = e.target.closest('[data-book]');
    if (b) { var id = b.getAttribute('data-book'); closeSheet(); setTimeout(function () { bookTreatment(TX[id].book); }, 260); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), steps = $$('.step', form), inds = $$('.steps__item', form), cur = 1;
  var daysWrap = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go'), summary = $('#summary');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SESSION_END = [720, 900, CLOSE];

  function buildDays() {
    var t = istNow(), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = MONTHS[dt.getUTCMonth()];
      var closed = wd === 0 || (i === 0 && t.mins >= CLOSE);
      var label = DAY_NAMES[wd] + ', ' + dd + ' ' + mo + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '');
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-today="' + (i === 0) + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (wd === 0 ? ', closed' : '') + '">' +
        '<span><span class="day__w">' + (i === 0 ? 'Today' : WD[wd]) + '</span><span class="day__d">' + dd + '</span><span class="day__m">' + (wd === 0 ? 'Closed' : mo) + '</span></span></label>';
    }
    daysWrap.innerHTML = html;
  }
  buildDays();

  function sessionGuard() {
    var day = form.querySelector('input[name="day"]:checked'), t = istNow();
    var isToday = day && day.getAttribute('data-today') === 'true';
    $$('input[name="session"]', form).forEach(function (s, i) {
      s.disabled = !!(isToday && t.mins >= SESSION_END[i]);
      if (s.disabled && s.checked) s.checked = false;
    });
  }
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function phoneOk() { var d = phoneIn.value.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return /^[6-9]\d{9}$/.test(d); }
  function nameOk() { return nameIn.value.trim().length >= 2; }
  function updateNext() {
    $('[data-step="1"] [data-next]', form).disabled = !val('treatment');
    $('[data-step="2"] [data-next]', form).disabled = !(val('day') && val('session'));
  }
  function message() {
    return 'Hello ' + CLINIC + ', I would like to book an appointment.\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Preferred day: ' + val('day') + '\n' +
      'Preferred time: ' + val('session') + '\n' +
      'Name: ' + nameIn.value.trim() + '\n' +
      'Phone: ' + phoneIn.value.trim();
  }
  function updateFinal() {
    var ok = nameOk() && phoneOk();
    waGo.href = wa(message());
    waGo.setAttribute('aria-disabled', String(!ok));
    summary.innerHTML = '<dl><dt>Treatment</dt><dd>' + esc(val('treatment')) + '</dd><dt>Day</dt><dd>' + esc(val('day')) + '</dd><dt>Time</dt><dd>' + esc(val('session')) + '</dd>' +
      (nameIn.value.trim() ? '<dt>Name</dt><dd>' + esc(nameIn.value.trim()) + '</dd>' : '') +
      (phoneIn.value.trim() ? '<dt>Phone</dt><dd>' + esc(phoneIn.value.trim()) + '</dd>' : '') + '</dl>';
  }
  function go(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); });
    anim($('.step.is-active', form), [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: EASE });
    if (n === 3) updateFinal();
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'day') sessionGuard(); updateNext(); });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) go(Math.min(3, cur + 1));
    if (e.target.closest('[data-back]')) go(Math.max(1, cur - 1));
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  function validate(inp) {
    var ok = inp === nameIn ? nameOk() : phoneOk();
    var err = document.getElementById(inp.id + '-err');
    inp.setAttribute('aria-invalid', String(!ok));
    if (ok) inp.removeAttribute('aria-describedby'); else inp.setAttribute('aria-describedby', err.id);
    err.hidden = ok;
    return ok;
  }
  [nameIn, phoneIn].forEach(function (inp) {
    inp.addEventListener('input', function () { if (inp.getAttribute('aria-invalid') === 'true') validate(inp); updateFinal(); });
    inp.addEventListener('blur', function () { if (inp.value) validate(inp); });
  });
  waGo.addEventListener('click', function (e) {
    var a = validate(nameIn), b = validate(phoneIn);
    if (!(a && b)) { e.preventDefault(); (a ? phoneIn : nameIn).focus(); }
  });
  function bookTreatment(value) {
    var r = form.querySelector('input[name="treatment"][value="' + value + '"]');
    if (r) { r.checked = true; updateNext(); go(2); }
    document.getElementById('book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  go(1);
  updateNext();

  /* ---------- AI receptionist demo (scripted, offline, facts only) ---------- */
  var chatRoot = $('#chat'), chatFab = $('#chat-fab'), chatPanel = $('#chat-panel'), chatX = $('#chat-x'), log = $('#chat-log'), chatForm = $('#chat-form'), chatIn = $('#chat-in');
  var greeted = false;
  function setChat(open) {
    chatPanel.hidden = !open;
    chatFab.setAttribute('aria-expanded', String(open));
    if (open) {
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
      if (!greeted) { greeted = true; bot("Hello, I'm the assistant for " + esc(CLINIC) + '. Ask me about timings, the address, the doctor, treatments or how to book.', true); }
      setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 60);
    } else chatFab.focus({ preventScroll: true });
  }
  chatFab.addEventListener('click', function () { setChat(true); });
  chatX.addEventListener('click', function () { setChat(false); });
  // On phones, tuck the bubble away while the booking form is on screen, so it never covers the form buttons.
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { chatRoot.classList.toggle('is-tucked', e[0].isIntersecting); }, { rootMargin: '-15% 0px -15% 0px' }).observe(form);

  function add(cls, html) {
    var el = document.createElement('div');
    el.className = 'msg ' + cls;
    el.innerHTML = html;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    anim(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    return el;
  }
  function bot(html, instant) {
    if (instant || reduced) { add('msg--bot', html); return; }
    var typing = add('msg--bot msg--typing', '<i></i><i></i><i></i>');
    typing.setAttribute('aria-label', 'Typing');
    setTimeout(function () { typing.remove(); add('msg--bot', html); }, 650);
  }
  var tel = '<a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>';
  var waLink = function (t, label) { return '<a href="' + wa(t) + '" target="_blank" rel="noopener">' + (label || 'WhatsApp') + '</a>'; };
  var RULES = [
    { k: /\b(pain|ache|aching|swell|swelling|bleed|bleeding|emergenc|urgent|hurt|hurts|broken|injur)/, a: function () { return "I can't advise on symptoms here. Please call the clinic on " + tel + ' or ' + waLink('Hello ' + CLINIC + ', I need help with a dental problem.', 'message on WhatsApp') + ' so the front desk can help you.'; } },
    { k: /(price|cost|fee|fees|charge|rate|how much|insurance)/, a: function () { return "Fees aren't listed on this page. The front desk can help with that on " + tel + ', or ' + waLink('Hello ' + CLINIC + ', I have a question about treatment fees.', 'tap WhatsApp') + '.'; } },
    { k: /(root canal|rct|endodont|pulp|nerve)/, a: function () { return 'Endodontics, the speciality that treats the inside of the tooth (root canal treatment is its best-known procedure), is part of the doctor\'s MDS: <strong>' + esc(DOCTOR) + '</strong>, ' + esc(CREDS) + '. Please call ' + tel + ' to confirm the procedure you need.'; } },
    { k: /(filling|cavity|cavities|decay|restor|conservative|chipped|crack)/, a: function () { return 'Conservative dentistry, repairing decayed or damaged teeth while keeping as much natural tooth as possible, is the doctor\'s speciality: ' + esc(CREDS) + '. Please call ' + tel + ' to confirm the procedure you need.'; } },
    { k: /(time|timing|hour|open|close|closing|when|today|sunday|saturday|morning|evening|holiday)/, a: function () { var s = status(); return 'The clinic is open ' + HOURS_TEXT + '<br><strong>Right now:</strong> ' + s.text + ' (India time).'; } },
    { k: /(where|address|location|locate|direction|map|reach|find you|thrippunithura|tripunithura|vadakkekotta|kochi)/, a: function () { return 'The clinic is at ' + ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Get directions</a>'; } },
    { k: /(book|appointment|slot|visit|schedule|reserve)/, a: function () { return 'Use the <a href="#book" data-chat-book>three-step booking</a> on this page: pick a treatment, a day and a time, then continue on WhatsApp with your request written out. You can also call ' + tel + '.'; } },
    { k: /(phone|call|number|contact|email|mail|whatsapp)/, a: function () { return 'Phone and WhatsApp: ' + tel + '. Email: <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.'; } },
    { k: /(facebook|instagram|social|linkedin)/, a: function () { return 'The clinic has a <a href="' + FB + '" target="_blank" rel="noopener">Facebook page</a>.'; } },
    { k: /(doctor|dentist|who|specialist|qualif|experience|degree|mds|rajkrishnan)/, a: function () { return 'The doctor is <strong>' + esc(DOCTOR) + '</strong>, ' + esc(CREDS) + ', with 35 years\' experience as listed on the doctor\'s Practo profile.'; } },
    { k: /(treatment|service|offer|procedure|do you do|what do you|speciality|specialty)/, a: function () { return 'The clinic\'s focus follows the doctor\'s speciality:<ul><li>Endodontics (the inside of the tooth)</li><li>Conservative dentistry (repairing teeth)</li></ul>Not sure what you need? Book a first visit. For any other treatment, please call ' + tel + ' to ask.'; } },
    { k: /^(hi|hello|hey|namaste|namaskaram|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! How can I help? You can ask about timings, the address, the doctor or how to book.'; } },
    { k: /(thank|thanks)/, a: function () { return 'You are welcome. ' + waLink('Hello ' + CLINIC + ', I would like to book an appointment.', 'Tap here to WhatsApp the clinic') + ' whenever you are ready.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return "I'll pass this to the front desk, or tap " + waLink('Hello ' + CLINIC + ', ' + q) + ' to ask them directly.';
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add('msg--user', esc(q));
    bot(answer(q));
  }
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { if (e.target.closest('[data-chat-book]') && window.matchMedia('(max-width: 767px)').matches) setChat(false); });
})();
