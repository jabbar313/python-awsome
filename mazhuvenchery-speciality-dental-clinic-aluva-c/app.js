/* Mazhuvenchery Speciality Dental Clinic, concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Every block works on top of fully visible HTML. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  var WA = '919946180324';
  var MOBILE = '099461 80324';

  /* ---------- banner height + sticky header ---------- */
  var bar = $('.preview-bar');
  function setBar() { root.style.setProperty('--bar-h', Math.ceil(bar.getBoundingClientRect().height) + 'px'); }
  setBar();
  if ('ResizeObserver' in window) new ResizeObserver(setBar).observe(bar); else window.addEventListener('resize', setBar);
  var head = $('.site-head');
  function onScroll() { head.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- hours (Asia/Kolkata) ---------- */
  // Mon to Sat: 9:30 to 13:30 and 15:00 to 18:00. Sunday closed. (From the clinic's website.)
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var SLOTS = [[570, 810], [900, 1080]];
  var HOURS_TXT = '9:30 AM to 1:30 PM and 3:00 PM to 6:00 PM';
  function istNow() {
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', weekday: 'short' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
      return { y: +parts.year, m: +parts.month - 1, d: +parts.day, wd: wd, min: (+parts.hour % 24) * 60 + (+parts.minute) };
    } catch (e) {
      var n = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
      return { y: n.getFullYear(), m: n.getMonth(), d: n.getDate(), wd: n.getDay(), min: n.getHours() * 60 + n.getMinutes() };
    }
  }
  function status(t) {
    var open = t.wd !== 0;
    if (open && t.min >= SLOTS[0][0] && t.min < SLOTS[0][1]) return { open: true, txt: 'Open now · until 1:30 PM' };
    if (open && t.min >= SLOTS[1][0] && t.min < SLOTS[1][1]) return { open: true, txt: 'Open now · until 6:00 PM' };
    if (open && t.min >= SLOTS[0][1] && t.min < SLOTS[1][0]) return { open: false, txt: 'Lunch break · reopens 3:00 PM' };
    if (open && t.min < SLOTS[0][0]) return { open: false, txt: 'Closed · opens 9:30 AM today' };
    if (t.wd >= 1 && t.wd <= 5) return { open: false, txt: 'Closed · opens tomorrow 9:30 AM' };
    return { open: false, txt: 'Closed · opens Monday 9:30 AM' };
  }
  var now = istNow(), st = status(now);
  $$('[data-status]').forEach(function (el) {
    el.textContent = st.txt;
    el.classList.add(st.open ? 'is-open' : 'is-closed');
    el.hidden = false;
  });
  var tl = $('[data-today-label]'), th = $('[data-today-hours]');
  if (tl && th) {
    tl.textContent = 'Today, ' + DAYS[now.wd];
    th.textContent = now.wd === 0 ? 'Closed on Sundays. Opens Monday at 9:30 AM.' : HOURS_TXT + '.';
  }
  $$('.hours__table tr[data-day]').forEach(function (tr) { if (+tr.dataset.day === now.wd) tr.classList.add('is-today'); });

  /* ---------- reveal helpers (Web Animations; nothing hidden in CSS) ---------- */
  function rise(el, delay, dist, dur) {
    if (reduce || !el.animate) return;
    el.animate([{ opacity: 0, transform: 'translateY(' + (dist || 26) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: dur || 760, delay: delay || 0, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  }
  // hero entrance
  if (!reduce) {
    var hi = $('.hero__pic img');
    if (hi && hi.animate) hi.animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 2200, easing: 'cubic-bezier(.2,.8,.2,1)' });
    [$('.hero__eyebrow'), $('.hero h1'), $('.hero__lede'), $('.hero__ctas'), $('.vcard')].forEach(function (el, i) { if (el) rise(el, 120 + i * 110, 22, 900); });
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) { rise(e.target, i * 90); io.unobserve(e.target); });
    }, { threshold: 0 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  }

  /* ---------- treatments: slow opener (STD-29DEC) + filter ---------- */
  // Each tile rises, then the soft curtain over its 3D picture lifts (CSS, via .is-opening), then the number, title and
  // one-line explanation fade in. Tiles that enter together open one after another, 150 ms apart. Once per tile, only
  // for tiles still below the fold at load. Those tiles are held on their first frame by paused Web Animations (JS only,
  // nothing is hidden in CSS, so with JS off every tile shows) and play when they scroll in, so a tile is never seen at
  // full strength first and then blinks out. Using the filter chips or printing releases any tile still held.
  var grid = $('#tx-grid'), tiles = $$('.tx', grid), held = [];
  function release() { held.forEach(function (h) { h.anims.forEach(function (a) { a.cancel(); }); }); held = []; if (tio) tio.disconnect(); }
  if ('IntersectionObserver' in window && !reduce && grid.animate) {
    var OPEN = 'cubic-bezier(.22,1,.36,1)';
    var hold = function (t) {
      var anims = [t.animate([{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }],
        { duration: 900, easing: OPEN, fill: 'backwards' })];
      $$('.tx__num, .tx__title, .tx__line, .tx__go', t).forEach(function (el, k) {
        anims.push(el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
          { duration: 700, delay: 560 + k * 80, easing: OPEN, fill: 'backwards' }));
      });
      anims.forEach(function (a) { a.pause(); });
      held.push({ t: t, anims: anims });
    };
    var openTile = function (t, d) {
      var h = held.filter(function (x) { return x.t === t; })[0];
      tio.unobserve(t);
      if (!h) return;
      held.splice(held.indexOf(h), 1);
      t.style.setProperty('--tile-delay', (d + 160) + 'ms');
      t.classList.add('is-opening');
      h.anims.forEach(function (a) {
        if (a.effect && a.effect.updateTiming) a.effect.updateTiming({ delay: a.effect.getTiming().delay + d });
        a.play();
      });
    };
    var tio = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) { openTile(e.target, i * 150); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
    tiles.forEach(function (t) { if (t.getBoundingClientRect().top > innerHeight) { hold(t); tio.observe(t); } });
    window.addEventListener('beforeprint', release);
    // safety net: once scrolling settles, any tile still held while on screen opens anyway
    var netTimer = 0;
    window.addEventListener('scroll', function () {
      if (!held.length) return;
      clearTimeout(netTimer);
      netTimer = setTimeout(function () {
        var n = 0;
        held.slice().forEach(function (h) { var r = h.t.getBoundingClientRect(); if (!h.t.hidden && r.top < innerHeight && r.bottom > 0) openTile(h.t, n++ * 150); });
      }, 600);
    }, { passive: true });
  }
  var chips = $('.chips');
  if (chips) {
    chips.hidden = false;
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      release();
      var f = b.dataset.filter;
      $$('.chip', chips).forEach(function (c) { var on = c === b; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.dataset.cat === f;
        t.hidden = !show;
        if (show) rise(t, shown++ * 70, 16, 520);
      });
    });
  }

  /* ---------- scroll-linked strips (STD-29DEC): inside the clinic, the doctors ----------
     Motion allowed: the strip pins under the header and page scroll slides it sideways (scrolling up slides it back).
     One passive, rAF-throttled scroll listener maps the section's progress 0..1 to translate3d on the track; the wheel is
     never intercepted. A horizontal drag or swipe on the track, the prev/next buttons and the arrow keys all move the page
     scroll, so every input stays in step. If the pinned block would not fit the screen height (a landscape phone), the
     row stays a native scroller and page scroll drives its scrollLeft instead. Reduced motion or no JS: plain swipe row. */
  var stripRaf = 0, strips = [];
  function Strip(sec) {
    var pin = $('.strip__pin', sec), track = $('[data-strip-track]', sec), items = $$('.strip__item', track);
    var ctrl = $('[data-strip-ctrl]', sec), bar = $('[data-strip-bar]', sec);
    var prevB = $('[data-strip-prev]', sec), nextB = $('[data-strip-next]', sec);
    var mode = 'swipe', travel = 0, x = 0, offset = 0, selfScroll = false, drag = null;
    // T-152 doctors carousel (data-strip-focus): a rotating carousel. The card in focus is full size and its neighbours a
    // little smaller; the focus moves through all 13 cards with the strip's progress, so scrolling down rotates it forward
    // and scrolling up rotates it back. On a phone, where one card fills the row, the pinned track steps card by card:
    // each doctor holds in place for part of the scroll, then slides on to the next, and a swipe settles on a card.
    var focus = sec.hasAttribute('data-strip-focus') && !reduce, stepped = false, stops = [], lastF = null;
    var HOLD = 0.4;   // share of each card's scroll distance spent holding still (stepped mode)
    function ease(t) { t = Math.min(1, Math.max(0, (t - HOLD / 2) / (1 - HOLD))); return t * t * (3 - 2 * t); }
    function mapX(p) {   // progress 0..1 -> track position
      if (!stepped) return p * travel;
      var u = p * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(u));
      return stops[k] + (stops[k + 1] - stops[k]) * ease(u - k);
    }
    function focusAt() {  // fractional index of the card in focus
      var n = items.length;
      if (!stepped) { var m = maxX(); return m > 0 ? Math.min(1, posX() / m) * (n - 1) : 0; }
      var px = posX();
      for (var k = 0; k < stops.length - 1; k++) if (px <= stops[k + 1] + 0.5) return k + (stops[k + 1] > stops[k] ? Math.max(0, px - stops[k]) / (stops[k + 1] - stops[k]) : 0);
      return n - 1;
    }
    function rotate() {
      if (!focus) return;
      if (mode === 'swipe') { items.forEach(function (it) { it.style.transform = ''; it.classList.remove('is-focus'); }); lastF = null; return; }
      var f = focusAt();
      if (lastF !== null && Math.abs(f - lastF) < 0.002) return;
      lastF = f;
      var best = Math.round(f);
      items.forEach(function (it, i) {
        var d = Math.min(1, Math.abs(i - f));
        it.style.transform = d > 0.002 ? 'scale(' + (1 - 0.08 * d).toFixed(4) + ')' : '';
        it.classList.toggle('is-focus', i === best);
      });
    }
    var stick = function () { return parseFloat(getComputedStyle(pin).top) || 0; };
    var maxX = function () { return mode === 'pin' ? travel : Math.max(0, track.scrollWidth - track.clientWidth); };
    var posX = function () { return mode === 'pin' ? x : track.scrollLeft; };
    var itemX = function (i) { return Math.max(0, Math.min(maxX(), items[i].offsetLeft - items[0].offsetLeft)); };
    function paint() {
      var m = maxX(), p = m > 0 ? Math.min(1, posX() / m) : 1;
      bar.style.transform = 'scaleX(' + (0.12 + 0.88 * p).toFixed(4) + ')';
      rotate();
      prevB.disabled = posX() <= 4;
      nextB.disabled = posX() >= m - 4;
    }
    // progress of the section through its scroll range, 0..1
    function progress() {
      var r = sec.getBoundingClientRect();
      if (mode === 'pin') return travel ? Math.min(1, Math.max(0, (stick() - r.top) / travel)) : 0;
      var range = r.height + innerHeight * 0.4;
      return Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / range));
    }
    function update() {
      if (mode === 'pin') {
        x = mapX(progress());
        track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
      } else if (mode === 'link') {
        var want = Math.max(0, Math.min(maxX(), progress() * maxX() + offset));
        if (Math.abs(track.scrollLeft - want) > 0.5) { selfScroll = true; track.scrollLeft = want; }
      }
      paint();
    }
    function setMode(m) {
      mode = m;
      sec.classList.toggle('is-pinned', m === 'pin');
      if (m !== 'pin') { sec.style.height = ''; track.style.transform = ''; }
    }
    function measure() {
      lastF = null; stepped = false;
      if (reduce) { setMode('swipe'); paint(); return; }
      setMode('pin');
      var need = 0;
      Array.prototype.forEach.call(pin.children, function (c) { var cs = getComputedStyle(c); need += c.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom); });
      var pcs = getComputedStyle(pin);
      if (need + parseFloat(pcs.paddingTop) + parseFloat(pcs.paddingBottom) > pin.clientHeight + 1) { setMode('link'); update(); return; }
      travel = Math.max(0, track.offsetWidth - pin.clientWidth);
      sec.style.height = (pin.offsetHeight + travel) + 'px';
      // one card fills most of the row (a phone): step card by card
      stepped = focus && items[0].offsetWidth > pin.clientWidth * 0.55;
      stops = items.map(function (it, i) { return itemX(i); });
      update();
    }
    // the page position at which the track shows item i (pin mode)
    function pageYFor(px) { return pageYOffset + sec.getBoundingClientRect().top - stick() + px; }
    function goCard(k, smooth) {   // stepped mode: scroll to card k's hold point
      k = Math.max(0, Math.min(items.length - 1, k));
      window.scrollTo({ top: pageYFor(travel * k / (items.length - 1)), behavior: smooth ? 'smooth' : 'auto' });
    }
    function go(dir) {
      if (mode === 'pin' && stepped) { goCard(Math.round(progress() * (items.length - 1)) + dir, true); return; }
      var px = posX(), m = maxX(), target = dir > 0 ? m : 0;
      for (var i = 0; i < items.length; i++) {
        var ix = itemX(i);
        if (dir > 0 && ix > px + 8) { target = ix; break; }
        if (dir < 0 && ix < px - 8) target = ix;
      }
      if (mode === 'pin') window.scrollTo({ top: pageYFor(target), behavior: 'smooth' });
      else { if (mode === 'link') offset += target - px; track.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' }); }
    }
    prevB.addEventListener('click', function () { go(-1); });
    nextB.addEventListener('click', function () { go(1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); }
    });
    // native scroller (link / swipe): a finger swipe moves the row; remember it so page scroll carries on from there
    track.addEventListener('scroll', function () {
      if (mode === 'link' && !selfScroll) offset = track.scrollLeft - progress() * maxX();
      selfScroll = false;
      if (mode !== 'pin') paint();
    }, { passive: true });
    // pin mode: a horizontal drag or swipe on the track scrolls the page by the same distance
    track.addEventListener('pointerdown', function (e) {
      if (mode !== 'pin' || e.button > 0) return;
      drag = { id: e.pointerId, x: e.clientX, x0: e.clientX, u0: progress() * (items.length - 1), on: false };
    });
    track.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(dx) < 6) return;
        drag.on = true;
        try { track.setPointerCapture(e.pointerId); } catch (err) {}
        sec.classList.add('is-dragging');
        root.style.scrollBehavior = 'auto';
      }
      drag.x = e.clientX;
      window.scrollBy(0, -dx);
    });
    function endDrag() {
      if (drag && drag.on) {
        sec.classList.remove('is-dragging'); root.style.scrollBehavior = '';
        if (stepped) {   // settle on a card: the nearest one, or the next one in the swipe's direction
          var k = Math.round(progress() * (items.length - 1)), moved = drag.x - drag.x0;
          if (k === Math.round(drag.u0) && Math.abs(moved) > 30) k += moved < 0 ? 1 : -1;
          goCard(k, true);
        }
      }
      drag = null;
    }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // pictures that sit off to the side would only lazy-load as they slide in; start them once the section is near
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        $$('img', track).forEach(function (im) { im.loading = 'eager'; });
        near.disconnect();
      }, { rootMargin: '150% 0px' });
      near.observe(sec);
    }
    ctrl.hidden = false;
    return { measure: measure, update: update };
  }
  $$('[data-strip]').forEach(function (sec) { strips.push(Strip(sec)); });
  function measureStrips() { strips.forEach(function (s) { s.measure(); }); }
  measureStrips();
  if (strips.length) {
    window.addEventListener('scroll', function () {
      if (!stripRaf) stripRaf = requestAnimationFrame(function () { stripRaf = 0; strips.forEach(function (s) { s.update(); }); });
    }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measureStrips); });
    window.addEventListener('load', measureStrips);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measureStrips);
  }

  /* ---------- side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, hideTimer = 0, current = null;
  function openSheet(tile) {
    clearTimeout(hideTimer);
    current = tile;
    $('#sheet-kicker').textContent = 'Treatment ' + $('.tx__num', tile).textContent + ' of 12';
    $('#sheet-title').textContent = $('.tx__title', tile).textContent;
    $('#sheet-line').textContent = $('.tx__line', tile).textContent;
    $('#sheet-body').innerHTML = $('.tx__more', tile).innerHTML;
    lastFocus = doc.activeElement;
    sheet.hidden = false;
    panel.scrollTop = 0;
    void panel.offsetWidth;
    sheet.classList.add('is-open');
    root.style.overflow = 'hidden';
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet(keepFocus) {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    root.style.overflow = '';
    clearTimeout(hideTimer);
    if (reduce) sheet.hidden = true; else hideTimer = setTimeout(function () { sheet.hidden = true; }, 420);
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.tx__btn'); if (b) openSheet(b.closest('.tx'));
  });
  sheet.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chat.hidden) closeChat(); return; }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var name = current ? $('.tx__title', current).textContent : '';
    closeSheet(true);
    $$('input[name="treatment"]').forEach(function (r) { r.checked = r.value === name; });
    goStep(2);
    $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), steps = $$('.step', form), prog = $$('.booker__prog li', form);
  var daysBox = $('#days');
  (function buildDays() {
    var html = '', first = -1;
    var base = Date.UTC(now.y, now.m, now.d);
    for (var i = 0; i < 14; i++) {
      var d = new Date(base + i * 86400000);
      var wd = d.getUTCDay();
      var closed = wd === 0 || (i === 0 && now.min >= SLOTS[1][1] - 30);
      var val = DAYS[wd] + ' ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()];
      if (!closed && first < 0) first = i;
      html += '<label class="day"><input type="radio" name="day" value="' + val + '"' + (closed ? ' disabled' : '') + (i === first && !closed ? ' checked' : '') + '>' +
        '<span>' + (i === 0 ? 'Today' : DAYS[wd].slice(0, 3)) + '<b>' + d.getUTCDate() + '</b>' + MON[d.getUTCMonth()] + '</span></label>';
    }
    daysBox.innerHTML = html;
  })();
  function val(n) { var r = $('input[name="' + n + '"]:checked', form); return r ? r.value : ''; }
  function goStep(n) {
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.dataset.step === n); });
    prog.forEach(function (p) { p.classList.toggle('is-on', +p.dataset.prog <= n); p.classList.toggle('is-now', +p.dataset.prog === n); });
    if (n === 3) update();
  }
  function msg() {
    return 'Hello Mazhuvenchery Speciality Dental Clinic, I would like to book a visit.\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Clinic: ' + val('clinic') + '\n' +
      'Day: ' + (val('day') || 'Please suggest a day') + '\n' +
      'Session: ' + val('session') + '\n' +
      'Name: ' + $('#b-name').value.trim() + '\n' +
      'Phone: ' + $('#b-phone').value.trim();
  }
  function update() {
    $('#wa-go').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg());
    $('#b-summary').textContent = val('treatment') + ' · ' + val('clinic') + ' · ' + (val('day') || 'day to confirm') + ', ' + val('session');
    $('#b-err').textContent = '';
  }
  form.addEventListener('click', function (e) {
    var a = e.target.closest('.step.is-active [data-next], .step.is-active [data-back]'); if (!a) return;
    var n = +a.closest('.step').dataset.step;
    goStep(a.hasAttribute('data-next') ? n + 1 : n - 1);
    var lg = $('.step.is-active legend', form);
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (lg) { lg.setAttribute('tabindex', '-1'); lg.focus({ preventScroll: true }); }
  });
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('#wa-go').addEventListener('click', function (e) {
    var name = $('#b-name').value.trim(), digits = $('#b-phone').value.replace(/\D/g, '');
    if (!name || digits.length < 10) {
      e.preventDefault();
      $('#b-err').textContent = !name ? 'Please add your name.' : 'Please add a 10-digit phone number.';
      (!name ? $('#b-name') : $('#b-phone')).focus();
      return;
    }
    update();
  });
  update();

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var fab = $('#chat-fab'), chat = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');
  var FRONT = "I'll pass this to the front desk, or tap WhatsApp to ask them directly on " + MOBILE + '.';
  var A = [
    [/price|cost|fee|charge|how much|expens|insur|emi|discount/, "Costs depend on your examination and treatment plan, so I can't quote them here. " + FRONT],
    [/park/, 'Yes. The Aluva clinic is near Aluva Metro Station, with parking available.'],
    [/tim|hour|open|close|when|sunday|saturday|lunch|today/, 'Both clinics are open Monday to Saturday, 9:30 AM to 1:30 PM and 3:00 PM to 6:00 PM. Sunday closed.\nRight now: ' + st.txt + '.'],
    [/athani/, 'The Athani branch is at Airport Rd, Junction, Athani, Kerala 683585, near Kochi Airport. Phone 094004 37799 or 0484 2477799. Same hours as Aluva.'],
    [/metro|airport|train|flight|far/, 'The Aluva clinic is near Aluva Metro Station, about 10 minutes from Kochi Airport. The Athani branch is at Athani Junction, near the airport.'],
    [/where|locat|address|direction|map|reach|route/, 'Aluva: By pass junction, Bridge Rd, Periyar Nagar, Aluva, Kerala 683101.\nThere is also a branch at Airport Rd, Junction, Athani, near Kochi Airport.'],
    [/whats ?app/, 'You can WhatsApp the clinic on ' + MOBILE + '. The booking form on this page fills in the message for you.'],
    [/mail/, 'The clinic email is dr.jijopaul@gmail.com.'],
    [/phone|call|number|contact|landline/, 'Aluva: ' + MOBILE + ' or 0484 2623723.\nAthani: 094004 37799 or 0484 2477799.'],
    [/emergenc|urgent|swell|broke|accident|bleeding/, 'For urgent dental care, please call ' + MOBILE + ' or 0484 2623723 so the front desk can guide you.'],
    [/implant|missing|all.?on/, 'Yes. Dental implants are planned with 3D imaging (OPG, or CBCT where indicated) and overseen by Prof. Dr. Jijo Paul, M.D.S., Maxillo-Facial Prosthodontist & Implantologist. Single-tooth, multi-tooth and full-arch options are discussed after an in-person examination.'],
    [/root|canal|endo|toothache/, 'Root canal care is done with digital X-rays, rotary instruments and apex locators under local anaesthesia. Endodontist Dr. Joshil, M.D.S. is on the team. Visits depend on the tooth and are discussed first.'],
    [/brace|align|ortho|crooked|straight/, 'Yes, braces and aligners. Orthodontist Dr. Namrata Ramesh, M.D.S. leads, with two resident orthodontists.'],
    [/child|kid|pediatric|paediatric|son|daughter|baby/, 'Yes. Preventive dental care for children, with pediatric dentists Dr. Gishelle, M.D.S. and Dr. Anjali S., M.D.S.'],
    [/whit|bleach|stain|smile design|aesthetic|cosmetic/, 'Clinical whitening and aesthetic care are offered, with digital smile and aesthetic planning during the consultation.'],
    [/gum|cleaning|scaling|polish/, 'Scaling, polishing and gum treatment are offered, with resident periodontists on the team.'],
    [/wisdom|third molar|extract/, 'Wisdom tooth assessment and extraction are handled by Oral & Maxillofacial Surgeon Prof. Dr. Biju James, M.D.S.'],
    [/dentur/, 'Complete and removable dentures are offered, planned by the prosthodontic team led by Prof. Dr. Jijo Paul.'],
    [/crown|bridge|cap/, 'Crowns and bridges are part of the prosthodontic care led by Prof. Dr. Jijo Paul, M.D.S.'],
    [/fill|cavit|decay/, 'Tooth-coloured fillings are offered at both clinics.'],
    [/jaw|tmj|diagnos/, 'TMJ and oral diagnostic evaluation is offered, with an oral medicine and maxillofacial radiology resident on the team.'],
    [/x.?ray|cbct|scan|imaging|opg|digital/, 'The clinic has in-house CBCT and intraoral scanning, plus digital X-rays and 3D diagnostics where clinically indicated.'],
    [/nabh|accredit|steril|hygien|infection|autoclave|safety/, 'The Aluva centre is NABH accredited (3rd Edition), with Class-B autoclaves and documented infection-control protocols.'],
    [/wheel|access|elderly|disab|ramp/, 'The clinic is fully accessible, with a wheelchair ramp and calm lounges.'],
    [/jijo|founder|director|head|owner/, 'The clinic is led by Prof. Dr. Jijo Paul, M.D.S., Maxillo-Facial Prosthodontist & Implantologist, with over 25 years of clinical practice.'],
    [/doctor|dentist|specialist|team|staff/, 'There are 13+ specialist doctors: prosthodontics and implants, orthodontics, endodontics, periodontics, pediatric dentistry, oral surgery and oral medicine. See the Doctors section.'],
    [/since|year|establish|history|experience|old/, 'The clinic was established in 2001 and has over 25 years of clinical practice.'],
    [/book|appoint|consult|slot|visit/, 'Use the booking form on this page: pick a treatment, a day and a session, and it opens WhatsApp with your details filled in. Or call ' + MOBILE + '.'],
    [/^(hi|hello|hey|namaskar|good (morning|afternoon|evening))\b/, 'Hello! Ask me about timings, treatments, doctors or how to reach the clinic.'],
    [/thank/, 'You are welcome. See you at the clinic.']
  ];
  function add(text, who, wa) {
    var m = doc.createElement('div');
    m.className = 'msg msg--' + who;
    m.textContent = text;
    if (wa) {
      m.appendChild(doc.createTextNode('\n'));
      var a = doc.createElement('a');
      a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello, I have a question: ' + wa);
      a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Open WhatsApp';
      m.appendChild(a);
    }
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }
  function answer(q) {
    var t = q.toLowerCase().trim();
    for (var i = 0; i < A.length; i++) if (A[i][0].test(t)) return { text: A[i][1], wa: A[i][1].indexOf('front desk, or tap WhatsApp') > -1 };
    return { text: FRONT, wa: true };
  }
  function ask(q) {
    if (!q.trim()) return;
    add(q, 'me');
    var r = answer(q);
    setTimeout(function () { add(r.text, 'bot', r.wa ? q : null); }, reduce ? 0 : 450);
  }
  var greeted = false;
  function openChat() {
    chat.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (!greeted) { add('Hello, this is the front desk assistant for Mazhuvenchery Speciality Dental Clinic. Ask me about timings, treatments, doctors or directions.', 'bot'); greeted = true; }
    input.focus({ preventScroll: true });
  }
  function closeChat() { chat.hidden = true; fab.setAttribute('aria-expanded', 'false'); fabAway(); if (!fab.classList.contains('is-away')) fab.focus({ preventScroll: true }); }
  fab.hidden = false;
  // T-152: the button also steps aside while a pinned strip fills the screen, so it never sits on a card's text
  function inPin() { return $$('[data-strip].is-pinned').some(function (s) { var r = s.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.75; }); }
  function fabAway() { fab.classList.toggle('is-away', chat.hidden && (window.scrollY < innerHeight * 0.6 || inPin())); }
  fabAway();
  window.addEventListener('scroll', fabAway, { passive: true });
  fab.addEventListener('click', function () { if (chat.hidden) openChat(); else closeChat(); });
  $('#chat-x').addEventListener('click', closeChat);
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $('#chat-quick').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) ask(b.dataset.q); });
})();
