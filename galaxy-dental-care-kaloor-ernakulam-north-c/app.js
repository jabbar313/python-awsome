/* Galaxy Dental Care, Kaloor: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '918123996838';
  var PHONE_LABEL = '+91 81239 96838';
  var PHONE2 = '919947414999';
  var PHONE2_LABEL = '+91 99474 14999';
  var ADDRESS = 'Amina building, SRM Road, opposite State Bank of India, Ernakulam North, North Kaloor, Kaloor, Kochi, Kerala 682018';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Galaxy Dental Care Kaloor SRM Road opp State Bank of India Ernakulam North Kochi 682018');
  var HOURS_TEXT = 'Monday to Saturday, 10:00 AM to 7:00 PM. Sunday, 10:00 AM to 2:00 PM.';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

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
  new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) $$('a', nav).forEach(function (a, i) { anim(a, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 45, easing: EASE, fill: 'backwards' }); });
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Time in Asia/Kolkata + open-now badge ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  var OPEN = 600;
  function closeAt(day) { return day === 0 ? 840 : 1140; }
  function closeLabel(day) { return day === 0 ? '2:00 PM' : '7:00 PM'; }
  function status() {
    var t = istNow(), d = t.day, m = t.mins;
    if (m >= OPEN && m < closeAt(d)) return { open: true, text: 'Open now, until ' + closeLabel(d) };
    if (m < OPEN) return { open: false, text: 'Closed now, opens today at 10:00 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 10:00 AM' };
  }
  function renderStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = s.text;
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

  /* ---------- Hero intro + scroll reveal (nothing hidden in CSS; WAAPI with fill:backwards) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 110, easing: EASE, fill: 'backwards' });
  });
  anim($('.hero-photo'), [{ opacity: 0, transform: 'translateY(26px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1200, delay: 220, easing: EASE, fill: 'backwards' });
  $$('.hero-card').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 900 + i * 200, easing: EASE, fill: 'backwards' });
  });

  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: Math.min(sib, 5) * 70, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles: slow opener. Each tile rises gently, a blue curtain lifts off its 3D picture, then the title
    // and line fade in; tiles open one after another (180 ms apart, about 1 s each). Once per tile, below the fold only.
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        var el = en.target, delay = i * 180;
        el.style.setProperty('--tile-delay', (delay + 200) + 'ms');
        anim(el, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: delay, easing: EASE, fill: 'backwards' });
        var body = $('.tx-card__body', el) || el;
        anim(body, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: delay + 600, easing: EASE, fill: 'backwards' });
        if ($('.tx-card__media', el)) {
          el.classList.add('is-opening');
          setTimeout(function () { el.classList.remove('is-opening'); }, delay + 200 + 1600);
        }
        tileIo.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.tx-card').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Horizontal strips that move with the page scroll ----------
     Motion allowed: the section pins (sticky) and page scroll slides the track sideways, 1 px of scroll = 1 px of travel;
     scrolling up slides it back. Buttons, dots, keys and drag move the page to the matching point, so the strip and the
     scroll position never disagree. One passive rAF-throttled scroll listener, transforms only.
     Reduced motion or no JS: a plain swipeable snap row. */
  var strips = {};
  var lastUser = 0;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (t) { window.addEventListener(t, function () { lastUser = Date.now(); }, { passive: true }); });

  function Strip(sec, opts) {
    var pin = $('.strip__pin', sec), view = $('.strip__view', sec), track = $('.strip__track', sec);
    var items = Array.prototype.slice.call(track.children);
    var prevB = $('[data-prev]', sec), nextB = $('[data-next]', sec), dots = $$('.dot', sec);
    var nowEl = $('[data-now]', sec), bar = $('.strip__bar span', sec), live = $('[data-live]', sec);
    var pinned = !reduced && typeof requestAnimationFrame === 'function';
    var travel = 0, curX = 0, raf = 0, lastIdx = -1;
    track.style.position = 'relative';

    function maxX() { return pinned ? travel : Math.max(0, view.scrollWidth - view.clientWidth); }
    function posX() { return pinned ? curX : view.scrollLeft; }
    // Stops are spread evenly across the travel, so on wide screens (where the last cards share the final position)
    // every slide still has its own stop, dot and counter value, and the last card ends fully in view.
    function itemX(i) { return items.length > 1 ? maxX() * i / (items.length - 1) : 0; }
    function current() {
      var mx = maxX();
      return mx > 0 ? clamp(Math.round(posX() / mx * (items.length - 1)), 0, items.length - 1) : 0;
    }
    function paint() {
      var mx = maxX(), i = current();
      if (nowEl) nowEl.textContent = ('0' + (i + 1)).slice(-2);
      if (bar) bar.style.transform = 'scaleX(' + (mx > 0 ? clamp(posX() / mx, 0, 1) : 1).toFixed(4) + ')';
      if (prevB) prevB.disabled = posX() <= 4;
      if (nextB) nextB.disabled = posX() >= mx - 4;
      dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      if (i !== lastIdx) { lastIdx = i; if (live) live.textContent = 'Slide ' + (i + 1) + ' of ' + items.length + ': ' + ($('h3', items[i]) || {}).textContent; }
    }
    function go(i, instant) {
      i = clamp(i, 0, items.length - 1);
      if (pinned) {
        var y = window.pageYOffset + sec.getBoundingClientRect().top - topH() + itemX(i);
        window.scrollTo({ top: Math.round(y), behavior: instant ? 'auto' : 'smooth' });
      } else view.scrollTo({ left: itemX(i), behavior: reduced || instant ? 'auto' : 'smooth' });
    }
    if (prevB) prevB.addEventListener('click', function () { go(current() - 1); });
    if (nextB) nextB.addEventListener('click', function () { go(current() + 1); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    track.addEventListener('keydown', function (e) {
      if (e.target !== track) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(items.length - 1); }
    });

    if (pinned) {
      sec.classList.add('is-pinned');
      var paintPin = function () {
        curX = clamp(topH() - sec.getBoundingClientRect().top, 0, travel);
        track.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px,0,0)';
        paint();
      };
      var measure = function () {
        track.style.transform = '';
        travel = Math.max(0, track.scrollWidth - view.clientWidth);
        sec.style.height = (pin.offsetHeight + travel) + 'px';
        paintPin();
      };
      window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintPin(); }); }, { passive: true });
      window.addEventListener('resize', function () { requestAnimationFrame(measure); });
      window.addEventListener('load', measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      measure();
      // Frames off to the side sit behind the pin's clip; load them once the section is near so none arrives empty.
      if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          $$('img', track).forEach(function (im) { im.loading = 'eager'; });
          near.disconnect();
        }, { rootMargin: '120% 0px' });
        near.observe(sec);
      }
      // Drag (mouse) and sideways swipe (touch): moves the page, so the strip follows; vertical swipes scroll as usual.
      var drag = null, moved = false;
      track.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        drag = { x: e.clientX, y: e.clientY, s: window.pageYOffset, id: e.pointerId, on: false };
        moved = false;
      });
      track.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.on) {
          if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
          drag.on = true; moved = true; track.classList.add('is-dragging');
          try { track.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
        }
        window.scrollTo(0, drag.s - dx * 1.2);
      });
      var endDrag = function () {
        if (!drag) return;
        var was = drag.on; drag = null; track.classList.remove('is-dragging');
        if (was) go(current());
      };
      track.addEventListener('pointerup', endDrag);
      track.addEventListener('pointercancel', function () { drag = null; track.classList.remove('is-dragging'); });
      track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      track.addEventListener('dragstart', function (e) { e.preventDefault(); });
      // Keyboard: tabbing onto something off to the side brings it into view.
      track.addEventListener('focusin', function (e) {
        view.scrollLeft = 0; pin.scrollLeft = 0;
        var it = items.filter(function (x) { return x.contains(e.target); })[0];
        if (!it || e.target === track) return;
        var r = it.getBoundingClientRect();
        if (r.left < 0 || r.right > window.innerWidth) go(items.indexOf(it), true);
      });
    } else {
      view.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
      window.addEventListener('resize', paint);
      paint();
    }

    // Slow autoplay with Pause (carousel only). It steps one slide every 5 s while the strip is pinned on screen and
    // the visitor has not touched, scrolled or pressed anything for 5 s. Never runs with reduced motion.
    var toggle = $('[data-toggle]', sec);
    if (opts.autoplay && pinned && toggle) {
      var playing = true;
      toggle.hidden = false;
      var setPlay = function (on) {
        playing = on;
        $('.car__toggle-label', toggle).textContent = on ? 'Pause' : 'Play';
        $('use', toggle).setAttribute('href', on ? '#i-pause' : '#i-play');
        toggle.setAttribute('aria-label', on ? 'Pause automatic slides' : 'Play automatic slides');
      };
      setPlay(true);
      toggle.addEventListener('click', function () { setPlay(!playing); });
      setInterval(function () {
        if (!playing || document.hidden || Date.now() - lastUser < 5000) return;
        var r = sec.getBoundingClientRect();
        if (r.top > topH() + 2 || r.bottom < window.innerHeight - 2) return;
        if (current() < items.length - 1) go(current() + 1);
      }, 5000);
    }
    return { go: go, current: current, pinned: pinned, paint: paint };
  }
  $$('[data-strip]').forEach(function (sec) { strips[sec.getAttribute('data-strip')] = Strip(sec, { autoplay: sec.getAttribute('data-strip') === 'car' }); });
  window.__strips = strips;

  /* ---------- Treatment sheet (opens slowly, closes any time) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null;
  function openSheet(id, trigger) {
    var card = $('.tx-card[data-id="' + id + '"]'); if (!card) return;
    lastFocus = trigger || document.activeElement;
    var title = $('.tx-open', card).textContent, cat = $('.tx-card__cat', card).textContent;
    var media = $('.tx-card__media', card).cloneNode(true);
    media.className = 'sheet__media';
    $('img', media).setAttribute('loading', 'eager');
    body.innerHTML = media.outerHTML +
      '<div class="sheet__inner"><p class="tx-card__cat">' + esc(cat) + '</p><h2 class="sheet__title" id="sheet-title">' + esc(title) + '</h2>' +
      '<div class="sheet__text">' + $('.tx-more', card).innerHTML + '</div>' +
      '<div class="sheet__ctas"><a class="btn btn--primary" href="' + wa('Hello Galaxy Dental Care, I would like to ask about ' + title.toLowerCase() + '.') + '" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg>Ask about this on WhatsApp</a>' +
      '<button class="btn btn--ghost" type="button" data-book="' + esc(title) + '">Book this treatment</button></div></div>';
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    anim(panel, [{ opacity: 0, transform: mobile ? 'translateY(48px)' : 'translateX(56px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: EASE });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: EASE });
    anim($('.sheet__media img', panel), [{ transform: 'scale(1.12)', filter: 'blur(5px)' }, { transform: 'none', filter: 'none' }], { duration: 1100, easing: EASE });
    $$('.sheet__inner > *', panel).forEach(function (el, i) { anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 200 + i * 70, easing: EASE, fill: 'backwards' }); });
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    if (panel.getAnimations) panel.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var closed = false;
    var done = function () { if (closed) return; closed = true; sheet.hidden = true; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    var a = anim(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px)' }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)' });
    if (a) { a.onfinish = done; setTimeout(done, 280); } else done();
  }
  $$('.tx-card[data-id]').forEach(function (card) { $('.tx-open', card).addEventListener('click', function (e) { openSheet(card.getAttribute('data-id'), e.currentTarget); }); });
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open'), b); }); });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeSheet();
    var b = e.target.closest('[data-book]');
    if (b) { var v = b.getAttribute('data-book'); closeSheet(); setTimeout(function () { bookTreatment(v); }, 260); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Booking widget (sends nothing) ---------- */
  var form = $('#booker'), steps = $$('.step', form), inds = $$('.steps__item', form), cur = 1;
  var daysWrap = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go'), summary = $('#summary');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SESSION_END = [780, 960, 1140];
  function buildDays() {
    var t = istNow(), html = '<p class="small">Any day of the week. Sunday: mornings only (10:00 AM to 2:00 PM).</p>';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = MONTHS[dt.getUTCMonth()];
      var closed = i === 0 && t.mins >= closeAt(wd) - 30;
      var label = DAY_NAMES[wd] + ', ' + dd + ' ' + mo + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '');
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-wd="' + wd + '" data-today="' + (i === 0) + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (closed ? ', closed for today' : '') + '">' +
        '<span><span class="day__w">' + (i === 0 ? 'Today' : WD[wd]) + '</span><span class="day__d">' + dd + '</span><span class="day__m">' + mo + '</span></span></label>';
    }
    daysWrap.innerHTML = html;
  }
  buildDays();
  function sessionGuard() {
    var day = form.querySelector('input[name="day"]:checked'), t = istNow();
    var isToday = day && day.getAttribute('data-today') === 'true', isSun = day && day.getAttribute('data-wd') === '0';
    $$('input[name="session"]', form).forEach(function (s, i) {
      s.disabled = !!((isSun && i > 0) || (isToday && t.mins >= SESSION_END[i] - 30));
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
    return 'Hello Galaxy Dental Care, I would like to book an appointment at the Kaloor clinic.\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Preferred day: ' + val('day') + '\n' +
      'Time: ' + val('session') + '\n' +
      'Name: ' + nameIn.value.trim() + '\n' +
      'Phone: ' + phoneIn.value.trim();
  }
  function updateFinal() {
    waGo.href = wa(message());
    waGo.setAttribute('aria-disabled', String(!(nameOk() && phoneOk())));
    summary.innerHTML = '<dl><dt>Treatment</dt><dd>' + esc(val('treatment')) + '</dd><dt>Day</dt><dd>' + esc(val('day')) + '</dd><dt>Time</dt><dd>' + esc(val('session')) + '</dd>' +
      (nameIn.value.trim() ? '<dt>Name</dt><dd>' + esc(nameIn.value.trim()) + '</dd>' : '') +
      (phoneIn.value.trim() ? '<dt>Phone</dt><dd>' + esc(phoneIn.value.trim()) + '</dd>' : '') + '</dl>';
  }
  function go(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); });
    anim($('.step.is-active', form), [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: EASE });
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
  var chatFab = $('#chat-fab'), chatPanel = $('#chat-panel'), chatX = $('#chat-x'), log = $('#chat-log'), chatForm = $('#chat-form'), chatIn = $('#chat-in');
  var greeted = false;
  function setChat(open) {
    chatPanel.hidden = !open;
    chatFab.setAttribute('aria-expanded', String(open));
    if (open) {
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(14px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 440, easing: EASE });
      if (!greeted) { greeted = true; bot('Hello, welcome to Galaxy Dental Care, Kaloor. Ask me about timings, the address, treatments, which dentist to see, or how to book.', true); }
      setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 60);
    } else chatFab.focus({ preventScroll: true });
    setTuck();
  }
  chatFab.addEventListener('click', function () { setChat(chatPanel.hidden); });
  chatX.addEventListener('click', function () { setChat(false); });
  var chatRoot = $('#chat');
  // Tuck the chat bubble away while the booking form or a pinned strip is on screen, and while it would sit on the
  // hero's buttons or open/closed badge (narrow phones), so it never covers controls. It slides back in once clear.
  var tuckOn = new Set(), clash = false, clashRaf = 0;
  var keepClear = $$('.hero__ctas .btn, .hero .status');
  function setTuck() { chatRoot.classList.toggle('is-tucked', chatPanel.hidden && (tuckOn.size > 0 || clash)); }
  function checkClash() {
    clashRaf = 0;
    // offsetLeft/Top ignore the tuck transform, so this is where the bubble sits when shown (plus 8 px of air)
    var L = chatRoot.offsetLeft - 8, T = chatRoot.offsetTop - 8, R = L + chatRoot.offsetWidth + 16, B = T + chatRoot.offsetHeight + 16;
    var hit = keepClear.some(function (el) { var r = el.getBoundingClientRect(); return r.right > L && r.left < R && r.bottom > T && r.top < B; });
    if (hit !== clash) { clash = hit; setTuck(); }
  }
  function queueClash() { if (!clashRaf) clashRaf = requestAnimationFrame(checkClash); }
  window.addEventListener('scroll', queueClash, { passive: true });
  window.addEventListener('resize', queueClash);
  checkClash();
  setTimeout(checkClash, 1500); // after the hero intro has settled
  var tuckIo = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) tuckOn.add(e.target); else tuckOn.delete(e.target); });
    setTuck();
  }, { rootMargin: '-15% 0px -15% 0px' });
  [form].concat($$('[data-strip]')).forEach(function (el) { tuckIo.observe(el); });
  function add(cls, html) {
    var el = document.createElement('div');
    el.className = 'msg ' + cls;
    el.innerHTML = html;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    anim(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE });
    return el;
  }
  function bot(html, instant) {
    if (instant || reduced) { add('msg--bot', html); return; }
    var typing = add('msg--bot msg--typing', 'Typing...');
    setTimeout(function () { typing.remove(); add('msg--bot', html); }, 600);
  }
  var waLink = function (t, label) { return '<a href="' + wa(t) + '" target="_blank" rel="noopener">' + (label || 'WhatsApp the front desk') + '</a>'; };
  var tel = '<a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>';
  var RULES = [
    { k: /\b(pain|ache|aching|swell|swelling|bleed|bleeding|emergenc|urgent|hurt|hurts|broken|injur)/, a: function () { return "I can't advise on symptoms here. The Kaloor clinic offers emergency dental care: please call <a href=\"tel:+" + PHONE2 + '">' + PHONE2_LABEL + '</a> or ' + tel + ' so the front desk can help you quickly.'; } },
    { k: /(price|cost|fee|fees|charge|rate|how much|insurance|afford)/, a: function () { return "Fees aren't listed on this page. The front desk can help on " + tel + ', or ' + waLink('Hello Galaxy Dental Care, I have a question about treatment fees.', 'ask on WhatsApp') + '.'; } },
    { k: /(brace|aligner|invisalign|straight|crooked|orthodont|bite)/, a: function () { return 'Yes. Clear aligners (including Invisalign) and braces are looked after by <strong>Dr. Bibin Paily</strong>, Orthodontist, BDS, MDS (Invisalign and orthodontic treatments).'; } },
    { k: /(implant|missing tooth|missing teeth)/, a: function () { return 'Dental implants are looked after by <strong>Dr. Faiz</strong>, Implantologist, BDS, MDS.'; } },
    { k: /(denture|bridge|crown|cap)/, a: function () { return 'The clinic offers crowns, bridges and dentures. ' + waLink('Hello Galaxy Dental Care, I have a question about crowns, bridges or dentures.', 'Ask the front desk on WhatsApp') + ' to plan a visit.'; } },
    { k: /(kid|child|children|baby|son|daughter|paediatric|pediatric|pedodont|toddler)/, a: function () { return "Children's dentistry is looked after by <strong>Dr. Gayathri</strong>, Pedodontist, BDS, MDS (Child specialist)."; } },
    { k: /(root canal|rct|endodont)/, a: function () { return 'Root canal treatment is looked after by <strong>Dr. Maria Xavior</strong>, Chief Dental Surgeon, BDS, MDS (Endodontics).'; } },
    { k: /(gum|periodont|clean|scaling|laser)/, a: function () { return 'Gum care is looked after by <strong>Dr. Reshma</strong>, Periodontist, BDS, MDS. Dr. Reshma also handles laser treatments. Dental cleaning is offered at the Kaloor clinic.'; } },
    { k: /(extract|wisdom|surgery|surgical|remove a tooth|jaw|impact)/, a: function () { return 'Wisdom teeth and oral surgery are looked after by <strong>Dr. Basil</strong>, Dental Surgeon, BDS, MDS (Oral Maxillofacial Surgery).'; } },
    { k: /(veneer|smile|whiten|aesthetic|cosmetic|makeover)/, a: function () { return 'The clinic offers teeth whitening, veneers and smile makeovers. ' + waLink('Hello Galaxy Dental Care, I would like to ask about whitening or veneers.', 'Ask on WhatsApp') + ' and the front desk will suggest a time.'; } },
    { k: /\b(x-?rays?|xrays?|scan)/, a: function () { return 'Yes, the clinic takes digital X-rays, which help the dentist find problems such as decay or gum disease that cannot be seen by eye.'; } },
    { k: /(mouthguard|mouth guard|night guard|grind|bruxism|\bsports?\b)/, a: function () { return 'Yes, the clinic makes custom mouthguards, for sport or for teeth grinding. ' + waLink('Hello Galaxy Dental Care, I would like to ask about a custom mouthguard.', 'Ask on WhatsApp') + ' to plan a visit.'; } },
    { k: /(filling|cavity|decay|composite)/, a: function () { return 'Yes, the clinic does fillings, including tooth-coloured composite fillings for broken teeth.'; } },
    { k: /(time|timing|hour|open|close|closing|when|today|sunday|saturday|morning|evening)/, a: function () { return 'The Kaloor clinic is open ' + HOURS_TEXT + '<br><strong>Right now:</strong> ' + status().text + ' (India time).'; } },
    { k: /(where|address|location|locate|direction|map|reach|find you|kaloor|srm|branch|kakkanad|padamugal)/, a: function () { return 'Kaloor clinic: ' + ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Get directions</a>. There is also a Galaxy clinic at Padamugal Junction, Kakkanad.'; } },
    { k: /(book|appointment|slot|visit|schedule|reserve)/, a: function () { return 'Use the <a href="#book" data-chat-book>three-step booking</a> on this page: pick a treatment, a day and a time, then continue on WhatsApp with your request written out. Or call ' + tel + '.'; } },
    { k: /(phone|call|number|contact|email|mail|whatsapp)/, a: function () { return 'Phone and WhatsApp: ' + tel + '. Kaloor clinic: <a href="tel:+' + PHONE2 + '">' + PHONE2_LABEL + '</a>. Email: <a href="mailto:galaxydentalcare23@gmail.com">galaxydentalcare23@gmail.com</a>.'; } },
    { k: /(treatment|service|offer|procedure|do you do|what do you)/, a: function () { return 'Galaxy Dental Care offers:<ul><li>Clear aligners and braces</li><li>Root canal treatment</li><li>Dental implants</li><li>Kids dentistry</li><li>Teeth whitening, veneers and smile makeovers</li><li>Fillings</li><li>Wisdom teeth and oral surgery</li><li>Crowns, bridges and dentures</li><li>Gum care and cleaning</li><li>Digital X-rays and custom mouthguards</li><li>Emergency dental care</li></ul>'; } },
    { k: /(doctor|dentist|team|who|specialist|staff)/, a: function () { return 'The chief dental surgeons are <strong>Dr. Ashmy M Varghese</strong> and <strong>Dr. Maria Xavior</strong>, with specialists for orthodontics, oral surgery, children, gums and implants. Ask me about a treatment and I will tell you who looks after it.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! How can I help? You can ask about timings, the address, treatments or which dentist to see.'; } },
    { k: /(thank|thanks)/, a: function () { return 'You are welcome. ' + waLink('Hello Galaxy Dental Care, I would like to book an appointment.', 'Tap here to WhatsApp the clinic') + ' whenever you are ready.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return "I'll pass this to the front desk, or tap " + waLink('Hello Galaxy Dental Care, ' + q, 'WhatsApp') + ' to ask them directly.';
  }
  function ask(q) { q = q.trim(); if (!q) return; add('msg--user', esc(q)); bot(answer(q)); }
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { if (e.target.closest('[data-chat-book]') && window.matchMedia('(max-width: 767px)').matches) setChat(false); });
})();
