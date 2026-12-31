/* Craft Dental Clinic, Pottammal: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '919387519226';
  var PHONE_LABEL = '+91 93875 19226';
  var LANDLINE = '914952743975';
  var LANDLINE_LABEL = '0495 274 3975';
  var EMAIL = 'craftdentalcliniciso@gmail.com';
  var ADDRESS = 'AP Building, Chembaka Colony, near Reliance Fresh, Pottammal, Kozhikode, Kerala 673016';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Craft Dental Clinic AP Building Chembaka Colony Pottammal Kozhikode 673016');
  var HOURS_TEXT = 'Monday to Saturday, 9:30 AM to 6:30 PM. Sunday closed.';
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
  document.addEventListener('click', function (e) { if (nav.classList.contains('is-open') && !e.target.closest('#nav, #menu-btn')) setMenu(false); });

  /* ---------- Time in Asia/Kolkata + open-now badge (Mon to Sat 9:30 AM to 6:30 PM, Sunday closed) ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  var OPEN = 570, CLOSE = 1110;
  function status() {
    var t = istNow(), d = t.day, m = t.mins;
    if (d !== 0 && m >= OPEN && m < CLOSE) return { open: true, text: 'Open now, until 6:30 PM', short: 'Open now, until 6:30 PM' };
    var when = 'tomorrow';
    if (d !== 0 && m < OPEN) when = 'today';
    else if (d === 6) when = 'Monday';
    return { open: false, text: 'Closed now, opens ' + when + ' at 9:30 AM', short: 'Closed, opens ' + when + ' 9:30 AM' };
  }
  function renderStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = el.hasAttribute('data-short') ? s.short : s.text;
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

  /* ---------- Hero intro (nothing hidden in CSS; WAAPI with fill:backwards; 2.6 s safety net finishes them) ---------- */
  var intro = [];
  $$('[data-intro]').forEach(function (el, i) {
    intro.push(anim(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 110, easing: EASE, fill: 'backwards' }));
  });
  // Stack cards deal in one by one; the `translate` property is used so the CSS tilt (transform) is untouched.
  $$('.scard').forEach(function (el, i) {
    intro.push(anim(el, [{ opacity: 0, translate: '0 60px', scale: '.94' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 1100, delay: 300 + i * 180, easing: EASE, fill: 'backwards' }));
  });
  setTimeout(function () { intro.forEach(function (a) { if (a && a.playState !== 'finished') a.finish(); }); }, 2600);

  /* ---------- Card stack parallax (desktop pointer, motion allowed) ---------- */
  // The media query is read live, so a window resized below 901 px drops the parallax. Scroll drift is capped (300 px of
  // scroll, 4%) so the cards never slide far enough to cover each other's chips or links.
  var stack = $('#stack'), parMq = window.matchMedia('(min-width: 901px) and (pointer: fine)');
  if (stack && !reduced) {
    var cards = $$('.scard', stack), mx = 0, my = 0, pRaf = 0;
    var paintPar = function () {
      pRaf = 0;
      var on = parMq.matches, sy = Math.min(window.pageYOffset, 300);
      cards.forEach(function (c) {
        var d = parseFloat(c.getAttribute('data-depth')) || 1;
        c.style.setProperty('--px', on ? (mx * d * 9).toFixed(1) + 'px' : '0px');
        c.style.setProperty('--py', on ? (my * d * 7 - sy * d * 0.04).toFixed(1) + 'px' : '0px');
      });
    };
    if (parMq.addEventListener) parMq.addEventListener('change', function () { requestAnimationFrame(paintPar); });
    var queuePar = function () { if (!pRaf) pRaf = requestAnimationFrame(paintPar); };
    $('.hero').addEventListener('pointermove', function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      queuePar();
    });
    $('.hero').addEventListener('pointerleave', function () { mx = 0; my = 0; queuePar(); });
    window.addEventListener('scroll', queuePar, { passive: true });
  }

  /* ---------- Scroll reveal + treatment tiles slow opener ---------- */
  var tileAnims = [];
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: Math.min(sib, 5) * 80, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles: slow opener. Each tile rises gently, a copper curtain lifts off its 3D picture, then the title
    // and line fade in; tiles open one after another (160 ms apart, about 1 s each). Once per tile, below the fold only.
    // The animations are created paused at load (JS only), so a tile is already at its start frame when it enters the
    // screen: no flash of the finished tile before the opener starts. JS off: nothing is hidden.
    var held = new Map();
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        var el = en.target, delay = i * 160, set = held.get(el);
        tileIo.unobserve(el);
        if (!set) return;
        el.style.setProperty('--tile-delay', (delay + 200) + 'ms');
        set[0].effect.updateTiming({ delay: delay });
        set[1].effect.updateTiming({ delay: delay + 650 });
        set.forEach(function (a) { a.play(); });
        el.classList.add('is-opening');
        setTimeout(function () { el.classList.remove('is-opening'); }, delay + 200 + 1500);
        held.delete(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    $$('.tx-card').forEach(function (el) {
      if (el.getBoundingClientRect().top <= window.innerHeight) return;
      var a = anim(el, [{ opacity: 0, transform: 'translateY(48px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1000, easing: EASE, fill: 'backwards' });
      var b = anim($('.tx-card__body', el), [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 800, easing: EASE, fill: 'backwards' });
      if (!a || !b) return;
      a.pause(); b.pause();
      held.set(el, [a, b]);
      tileAnims.push(a, b);
      tileIo.observe(el);
    });
    window.addEventListener('beforeprint', function () { tileAnims.forEach(function (x) { x.cancel(); }); });
  }

  /* ---------- Horizontal strip that moves with the page scroll ----------
     Motion allowed: the section pins (sticky) and page scroll slides the track sideways, 1 px of scroll = 1 px of travel;
     scrolling up slides it back. Buttons, dots, keys and drag move the page to the matching point, so the strip and the
     scroll position never disagree. One passive rAF-throttled scroll listener, transforms only.
     Reduced motion or no JS: a plain swipeable snap row. */
  var strips = {};
  var lastUser = 0;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (t) { window.addEventListener(t, function () { lastUser = Date.now(); }, { passive: true }); });
  var sheet = $('#sheet'), chatPanel = $('#chat-panel');

  function Strip(sec, opts) {
    var pin = $('.strip__pin', sec), view = $('.strip__view', sec), track = $('.strip__track', sec);
    // Slides are the items; the closing panel (data-end) is not a stop, a dot or a count.
    var items = Array.prototype.slice.call(track.children).filter(function (c) { return !c.hasAttribute('data-end'); });
    var end = $('[data-end]', track);
    var prevB = $('[data-prev]', sec), nextB = $('[data-next]', sec), dots = $$('.dot', sec);
    var nowEl = $('[data-now]', sec), bar = $('.strip__bar span', sec), live = $('[data-live]', sec);
    var pinned = !reduced && typeof requestAnimationFrame === 'function';
    var travel = 0, curX = 0, raf = 0, lastIdx = -1, gut = 0;
    track.style.position = 'relative';

    function maxX() { return pinned ? travel : Math.max(0, view.scrollWidth - view.clientWidth); }
    function posX() { return pinned ? curX : view.scrollLeft; }
    // A slide's stop is the distance that brings it to the left content edge (where slide 1 starts). In pinned mode the
    // track's right padding is sized in measure() so the travel reaches the last slide's stop: every slide, the last one
    // included, lands on the same edge and is fully in view.
    function itemX(i) { return items.length > 1 ? Math.min(items[i].offsetLeft - items[0].offsetLeft, maxX()) : 0; }
    function current() {
      var x = posX(), best = 0, bd = Infinity;
      for (var k = 0; k < items.length; k++) { var d = Math.abs(itemX(k) - x); if (d < bd) { bd = d; best = k; } }
      return best;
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
        track.style.paddingRight = '';
        if (end) { end.hidden = false; end.style.width = ''; }
        var last = items[items.length - 1], cs = getComputedStyle(track), gap = parseFloat(cs.columnGap) || 0;
        gut = items[0].offsetLeft;
        // The closing panel takes the room beside the last slide once it has reached the left edge (left gutter to right
        // gutter), so the end of the pin is not an empty band. Too narrow for it (tablets, phones): left out.
        var room = view.clientWidth - 2 * gut - last.offsetWidth - gap, extra = 0;
        if (end) { if (room >= 400) { end.style.width = room + 'px'; extra = gap + room; } else end.hidden = true; }
        // right padding = view width - slide width - left gutter (less the panel), so the last slide can travel to the left edge
        track.style.paddingRight = Math.max(parseFloat(cs.paddingRight) || 0, view.clientWidth - last.offsetWidth - gut - extra) + 'px';
        // the view fades out what slides past the left edge, so no clipped scrap of the previous slide shows there
        view.style.setProperty('--gut', gut + 'px');
        view.style.setProperty('--gap', gap + 'px');
        travel = Math.max(0, track.scrollWidth - view.clientWidth);
        sec.style.height = (pin.offsetHeight + travel) + 'px';
        paintPin();
      };
      window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintPin(); }); }, { passive: true });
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
        }, { rootMargin: '120% 0px' });
        near.observe(sec);
      }
      // Drag (mouse) and sideways swipe (touch) move the page, so the strip follows; vertical swipes scroll as usual.
      // On release the strip settles one slide on in the drag's direction (a 40 px flick is enough), never back.
      var drag = null, moved = false;
      track.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        drag = { x: e.clientX, y: e.clientY, s: window.pageYOffset, id: e.pointerId, on: false, start: current(), dx: 0 };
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
        drag.dx = dx;
        window.scrollTo({ top: drag.s - dx * 1.2, behavior: 'auto' });
      });
      var endDrag = function () {
        if (!drag) return;
        var d = drag; drag = null; track.classList.remove('is-dragging');
        if (!d.on) return;
        if (Math.abs(d.dx) > 40) go(d.start + (d.dx < 0 ? 1 : -1)); else go(d.start);
      };
      track.addEventListener('pointerup', endDrag);
      track.addEventListener('pointercancel', function () { drag = null; track.classList.remove('is-dragging'); });
      track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      track.addEventListener('dragstart', function (e) { e.preventDefault(); });
      // Keyboard: tabbing onto something off to the side brings it into view.
      track.addEventListener('focusin', function (e) {
        view.scrollLeft = 0; pin.scrollLeft = 0;
        var it = items.filter(function (x) { return x.contains(e.target); })[0];
        if (!it && end && end.contains(e.target)) { if (end.getBoundingClientRect().right > window.innerWidth) go(items.length - 1, true); return; }
        if (!it || e.target === track) return;
        var r = it.getBoundingClientRect();
        if (r.left < gut - 2 || r.right > window.innerWidth) go(items.indexOf(it), true);
      });
    } else {
      view.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
      window.addEventListener('resize', paint);
      paint();
    }

    // Slow autoplay with Pause. It steps one slide every 5 s while the strip is pinned on screen, nothing is open over
    // the page, and the visitor has not touched, scrolled or pressed anything for 5 s. Never runs with reduced motion.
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
        if (!sheet.hidden || !chatPanel.hidden || nav.classList.contains('is-open')) return;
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
  var panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null;
  var BOOK_VALUE = { unsure: 'Not sure what I need' };
  function openSheet(id, trigger) {
    var card = $('.tx-card[data-id="' + id + '"]'); if (!card) return;
    lastFocus = trigger || document.activeElement;
    var title = $('.tx-open', card).textContent, cat = $('.tx-card__cat', card).textContent;
    var media = $('.tx-card__media', card).cloneNode(true);
    media.className = 'sheet__media';
    $('img', media).setAttribute('loading', 'eager');
    var bookAs = BOOK_VALUE[id] || title;
    var ask = id === 'unsure' ? 'Hello Craft Dental Clinic, I am not sure which treatment I need. Can I come in for the dentist to have a look?' : 'Hello Craft Dental Clinic, I would like to ask about ' + title.charAt(0).toLowerCase() + title.slice(1) + '.';
    body.innerHTML = media.outerHTML +
      '<div class="sheet__inner"><p class="tx-card__cat">' + esc(cat) + '</p><h2 class="sheet__title" id="sheet-title">' + esc(title) + '</h2>' +
      '<div class="sheet__text">' + $('.tx-more', card).innerHTML + '</div>' +
      '<div class="sheet__ctas"><a class="btn btn--primary" href="' + wa(ask) + '" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg>Ask about this on WhatsApp</a>' +
      '<button class="btn btn--ghost" type="button" data-book="' + esc(bookAs) + '">Book this visit</button></div></div>';
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    anim(panel, [{ opacity: 0, transform: mobile ? 'translateY(56px)' : 'translateX(64px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: EASE });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: EASE });
    anim($('.sheet__media img', panel), [{ transform: 'scale(1.12)', filter: 'blur(5px)' }, { transform: 'none', filter: 'none' }], { duration: 1100, easing: EASE });
    $$('.sheet__inner > *', panel).forEach(function (el, i) { anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 200 + i * 80, easing: EASE, fill: 'backwards' }); });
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
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); else if (nav.classList.contains('is-open')) setMenu(false); }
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
  var SESSION_END = [750, 930, 1110];
  function buildDays() {
    var t = istNow(), html = '<p class="small">Monday to Saturday. Sunday closed.</p>', n = 0;
    for (var i = 0; n < 12 && i < 16; i++) {
      var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = MONTHS[dt.getUTCMonth()];
      if (wd === 0) continue;
      n++;
      var closed = i === 0 && t.mins >= CLOSE - 30;
      var label = DAY_NAMES[wd] + ', ' + dd + ' ' + mo + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '');
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-wd="' + wd + '" data-today="' + (i === 0) + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (closed ? ', closed for today' : '') + '">' +
        '<span><span class="day__w">' + (i === 0 ? 'Today' : WD[wd]) + '</span><span class="day__d">' + dd + '</span><span class="day__m">' + mo + '</span></span></label>';
    }
    daysWrap.innerHTML = html;
  }
  buildDays();
  function sessionGuard() {
    var day = form.querySelector('input[name="day"]:checked'), t = istNow();
    var isToday = day && day.getAttribute('data-today') === 'true';
    $$('input[name="session"]', form).forEach(function (s, i) {
      s.disabled = !!(isToday && t.mins >= SESSION_END[i] - 30);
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
    return 'Hello Craft Dental Clinic, I would like to book an appointment.\n' +
      'Reason: ' + val('treatment') + '\n' +
      'Preferred day: ' + val('day') + '\n' +
      'Time: ' + val('session') + '\n' +
      'Name: ' + nameIn.value.trim() + '\n' +
      'Phone: ' + phoneIn.value.trim();
  }
  function updateFinal() {
    waGo.href = wa(message());
    waGo.setAttribute('aria-disabled', String(!(nameOk() && phoneOk())));
    summary.innerHTML = '<dl><dt>Reason</dt><dd>' + esc(val('treatment')) + '</dd><dt>Day</dt><dd>' + esc(val('day')) + '</dd><dt>Time</dt><dd>' + esc(val('session')) + '</dd>' +
      (nameIn.value.trim() ? '<dt>Name</dt><dd>' + esc(nameIn.value.trim()) + '</dd>' : '') +
      (phoneIn.value.trim() ? '<dt>Phone</dt><dd>' + esc(phoneIn.value.trim()) + '</dd>' : '') + '</dl>';
  }
  function goStep(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); });
    anim($('.step.is-active', form), [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: EASE });
    if (n === 3) updateFinal();
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'day') sessionGuard(); updateNext(); });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) goStep(Math.min(3, cur + 1));
    if (e.target.closest('[data-back]')) goStep(Math.max(1, cur - 1));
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
    if (r) { r.checked = true; updateNext(); goStep(2); }
    document.getElementById('book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  goStep(1);
  updateNext();

  /* ---------- In-page links: smooth in JS (no CSS smooth scroll, so strip probes and clicks stay exact) ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    var id = a.getAttribute('href').slice(1), el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    var y = id === 'top' ? 0 : window.pageYOffset + el.getBoundingClientRect().top - topH() - 8;
    window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: reduced ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  });

  /* ---------- AI receptionist demo (scripted, offline, facts only) ---------- */
  var chatFab = $('#chat-fab'), chatX = $('#chat-x'), log = $('#chat-log'), chatForm = $('#chat-form'), chatIn = $('#chat-in');
  var greeted = false;
  function setChat(open) {
    chatPanel.hidden = !open;
    chatFab.setAttribute('aria-expanded', String(open));
    if (open) {
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(14px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 440, easing: EASE });
      if (!greeted) { greeted = true; bot('Hello, welcome to Craft Dental Clinic, Pottammal. Ask me about timings, the address, implants or how to book.', true); }
      setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 60);
    } else chatFab.focus({ preventScroll: true });
    setTuck();
  }
  chatFab.addEventListener('click', function () { setChat(chatPanel.hidden); });
  chatX.addEventListener('click', function () { setChat(false); });
  var chatRoot = $('#chat');
  // Tuck the chat bubble away while the booking form or the pinned strip is on screen, and while it would sit on the
  // hero's buttons, status, card stack or facts row (laptops and narrow phones), so it never covers content. It slides
  // back in once clear.
  var tuckOn = new Set(), clash = false, clashRaf = 0, settleT = 0;
  var keepClear = $$('.hero__ctas .btn, .hero .status, .scard, .facts li, .doc-card__ctas .btn, .howto__ctas .btn, .visit__ctas .btn, .footer__base, .sheet__ctas');
  // The hero cards drift with the parallax (up to 15.6 px from scroll, 11.7 px from the pointer) and glide home over
  // 0.9 s, so a card can be measured mid-glide. Its box is grown by DRIFT on every side: a card still on its way back
  // cannot un-tuck the bubble and then settle on top of it.
  var DRIFT = 28;
  function setTuck() { chatRoot.classList.toggle('is-tucked', chatPanel.hidden && (tuckOn.size > 0 || clash)); }
  function checkClash() {
    clashRaf = 0;
    var fab = chatFab, drift = !reduced && parMq.matches ? DRIFT : 0;
    var L = chatRoot.offsetLeft + fab.offsetLeft - 8, T = chatRoot.offsetTop + fab.offsetTop - 8, R = L + fab.offsetWidth + 16, B = T + fab.offsetHeight + 16;
    var hit = keepClear.some(function (el) {
      var r = el.getBoundingClientRect(), g = el.classList.contains('scard') ? drift : 0;
      return r.width && r.right + g > L && r.left - g < R && r.bottom + g > T && r.top - g < B;
    });
    if (hit !== clash) { clash = hit; setTuck(); }
  }
  function queueClash() { if (!clashRaf) clashRaf = requestAnimationFrame(checkClash); }
  // Check on every scroll frame, and once more after the cards have finished gliding (0.9 s) when scrolling stops.
  window.addEventListener('scroll', function () { queueClash(); clearTimeout(settleT); settleT = setTimeout(queueClash, 950); }, { passive: true });
  window.addEventListener('resize', queueClash);
  // A card that comes to rest (deal-in done, parallax or hover glide done) is measured where it actually stopped.
  $$('.scard').forEach(function (c) { c.addEventListener('transitionend', function (e) { if (e.target === c && e.propertyName === 'transform') queueClash(); }); });
  intro.forEach(function (a) { if (a) a.finished.then(queueClash, function () {}); });
  checkClash();
  setTimeout(checkClash, 1500);
  setTimeout(checkClash, 2650);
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
  var waLink = function (t, label) { return '<a href="' + wa(t) + '" target="_blank" rel="noopener">' + (label || 'WhatsApp the clinic') + '</a>'; };
  var tel = '<a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>';
  var tel2 = '<a href="tel:+' + LANDLINE + '">' + LANDLINE_LABEL + '</a>';
  // Order matters: prices and symptoms are answered before any treatment word, so "how much do implants cost" gets the fee answer.
  var RULES = [
    { k: /(price|cost|fee|fees|charge|rate|how much|insurance|afford|discount|offer)/, a: function () { return "Fees aren't listed on this page. The clinic can help on " + tel + ', or ' + waLink('Hello Craft Dental Clinic, I have a question about treatment fees.', 'ask on WhatsApp') + '.'; } },
    { k: /\b(pain|ache|aching|swell|swelling|bleed|bleeding|emergenc|urgent|hurt|hurts|injur)/, a: function () { return "I can't advise on symptoms here. Please call the clinic on " + tel + ' or ' + tel2 + ' so they can help you. Hours: ' + HOURS_TEXT; } },
    { k: /(implant|missing tooth|missing teeth|gap)/, a: function () { return 'Implants are part of the clinic\'s own name: Craft Dental Clinic and Implant Centre. Whether an implant suits you is decided after the dentist examines you. ' + waLink('Hello Craft Dental Clinic, I would like to ask about dental implants.', 'Ask on WhatsApp') + '.'; } },
    { k: /(brace|aligner|whiten|veneer|root canal|rct|crown|bridge|denture|filling|clean|scaling|extract|wisdom|kid|child|children)/, a: function () { return "This page doesn't list that treatment, so I won't guess. " + waLink('Hello Craft Dental Clinic, could you tell me which treatments you offer?', 'Ask the clinic on WhatsApp') + ' or call ' + tel + '.'; } },
    { k: /(time|timing|hour|open|close|closing|when|today|sunday|saturday|morning|evening)/, a: function () { return 'The clinic is open ' + HOURS_TEXT + '<br><strong>Right now:</strong> ' + status().text + ' (India time).'; } },
    { k: /(where|address|location|locate|direction|map|reach|find you|pottammal|reliance|chembaka)/, a: function () { return ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>.'; } },
    { k: /(book|appointment|slot|visit|schedule|reserve)/, a: function () { return 'Use the <a href="#book" data-chat-book>three-step booking</a> on this page: pick a reason, a day and a time, then continue on WhatsApp with your request written out. Or call ' + tel + '.'; } },
    { k: /(phone|call|number|contact|email|mail|whatsapp|landline)/, a: function () { return 'Mobile and WhatsApp: ' + tel + '. Clinic line: ' + tel2 + '. Email: <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.'; } },
    { k: /(doctor|dentist|who|staff|antony|thomas)/, a: function () { return 'The dentist is <strong>Dr. Antony Thomas</strong>. For the doctor\'s qualifications, please ask the clinic on ' + tel + '.'; } },
    { k: /(treatment|service|procedure|do you do|what do you)/, a: function () { return 'The clinic is a dental and implant centre. On this page you can ask about implants, a check-up, tooth pain, gums, a chipped tooth, or anything you are unsure of. ' + waLink('Hello Craft Dental Clinic, could you tell me which treatments you offer?', 'Ask the clinic for the full list') + '.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! How can I help? You can ask about timings, the address, implants or booking.'; } },
    { k: /(thank|thanks)/, a: function () { return 'You are welcome. ' + waLink('Hello Craft Dental Clinic, I would like to book an appointment.', 'Tap here to WhatsApp the clinic') + ' whenever you are ready.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return "I can't answer that from this page. Tap " + waLink('Hello Craft Dental Clinic, ' + q, 'WhatsApp') + ' to ask the clinic directly.';
  }
  function ask(q) { q = q.trim(); if (!q) return; add('msg--user', esc(q)); bot(answer(q)); }
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { if (e.target.closest('[data-chat-book]') && window.matchMedia('(max-width: 767px)').matches) setChat(false); });
})();
