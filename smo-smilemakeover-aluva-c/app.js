/* SMO Smile Makeover, concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Everything on the page is readable without this file. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var WA = '919526363246';          /* Mobile / WhatsApp: +91 95263 63246 (lead system; also printed on the clinic's own doctor banner) */
  var TEL = '+919526582636';        /* "Call Now" number on the clinic's website */

  /* Animate with WAAPI; fill 'backwards' means an element is only hidden while its own entry is pending.
     Safety net: anything still running 2.6 s after its planned end is forced to its final state. */
  function anim(el, frames, opts) {
    if (reduced || !el.animate) return null;
    var a = el.animate(frames, opts);
    var end = (opts.delay || 0) + (opts.duration || 0) + 2600;
    setTimeout(function () { try { if (a.playState === 'running' || a.playState === 'pending') a.finish(); } catch (e) { /* ignore */ } }, end);
    return a;
  }

  /* ---------- Banner height drives layout offsets ---------- */
  var banner = $('.preview-banner');
  function setBh() { document.documentElement.style.setProperty('--bh', banner.offsetHeight + 'px'); }
  setBh();
  if ('ResizeObserver' in window) new ResizeObserver(setBh).observe(banner); else window.addEventListener('resize', setBh);

  /* ---------- Header condense (IntersectionObserver, no scroll listener) ---------- */
  var header = $('.header');
  var sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:120px;pointer-events:none';
  sentinel.setAttribute('aria-hidden', 'true');
  document.body.prepend(sentinel);
  new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('.menu-btn'), nav = $('#nav');
  function setMenu(open) { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Hours (from the clinic's website: Monday to Saturday, 9:30 AM to 6 PM), Asia/Kolkata ---------- */
  var HOURS = { 0: null, 1: [570, 1080], 2: [570, 1080], 3: [570, 1080], 4: [570, 1080], 5: [570, 1080], 6: [570, 1080] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmt(min) { var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap; }
  function ist() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    return { y: +p.year, mo: +p.month, d: +p.day, wd: wd, min: (+p.hour % 24) * 60 + (+p.minute) };
  }
  function status() {
    var t = ist(), h = HOURS[t.wd];
    if (h && t.min >= h[0] && t.min < h[1]) return { open: true, text: 'Open now, until ' + fmt(h[1]) };
    if (h && t.min < h[0]) return { open: false, text: 'Closed, opens ' + fmt(h[0]) + ' today' };
    for (var i = 1; i <= 7; i++) {
      var d = (t.wd + i) % 7;
      if (HOURS[d]) return { open: false, text: 'Closed, opens ' + fmt(HOURS[d][0]) + ' ' + (i === 1 ? 'tomorrow' : DAYS[d]) };
    }
    return { open: false, text: 'Call to confirm timings' };
  }
  function paintStatus() {
    var s = status(), t = ist();
    $$('[data-status]').forEach(function (el) { el.textContent = s.text; el.classList.toggle('is-open', s.open); el.classList.toggle('is-closed', !s.open); });
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === t.wd); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Entry choreography ---------- */
  var heroTiles = $$('.bento > .tile');
  heroTiles.forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(22px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 85, easing: EASE, fill: 'backwards' });
  });

  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        anim(en.target, [{ opacity: 0, transform: 'translateY(26px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 900, delay: (n++) * 90, easing: EASE, fill: 'backwards' });
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    $$('.reveal, .sec-head > .eyebrow, .chips').forEach(function (el) { io.observe(el); });

    /* Treatment tiles: slow opener (STD-29DEC). One after another (~150 ms apart), each tile rises gently, then its
       3D picture is unveiled by a soft curtain (CSS, .is-opening), then the title and one-line explanation fade in.
       Runs once per tile, only for tiles still below the fold at load. Those tiles wait hidden (inline style, set
       here, so the page still shows everything with JS off) until they reach the viewport. */
    var OPEN = 'cubic-bezier(.22, 1, .36, 1)', STAGGER = 150, nextAt = 0;
    var openTile = function (el, delay) {
      el.style.removeProperty('opacity');
      el.style.setProperty('--tile-delay', (delay + 160) + 'ms');
      el.classList.add('is-opening');
      var opened = function () { el.classList.remove('is-opening'); }, img = $('.tx__media img', el);
      if (img) img.addEventListener('animationend', opened, { once: true });
      setTimeout(opened, delay + 160 + 1100 + 2600);
      anim(el, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: delay, easing: OPEN, fill: 'backwards' });
      $$('h3, .tx__short, .tx__tag, .tx__no', el).forEach(function (t, k) {
        anim(t, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: delay + 560 + k * 70, easing: OPEN, fill: 'backwards' });
      });
    };
    var txIo = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) { return a.target.compareDocumentPosition(b.target) & 2 ? 1 : -1; })
        .forEach(function (en) {
          txIo.unobserve(en.target);
          var now = performance.now(), start = Math.max(now, nextAt);
          nextAt = start + STAGGER;
          openTile(en.target, start - now);
        });
    }, { rootMargin: '0px 0px -2% 0px' });
    $$('.tx').forEach(function (el) {
      if (!el.animate || el.getBoundingClientRect().top < window.innerHeight) return;
      el.style.opacity = '0';
      txIo.observe(el);
    });
  }

  /* ---------- Treatment filter ---------- */
  var chips = $$('.chip'), tiles = $$('.tx');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      tiles.forEach(function (t, i) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        var was = !t.hidden;
        t.hidden = !show;
        if (show && !was) anim(t, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: (i % 6) * 40, easing: EASE, fill: 'backwards' });
      });
    });
  });

  /* ---------- Scroll-linked strip (STD-29DEC): the "From abroad" steps ----------
     With motion allowed, the rail pins and page scroll slides the track sideways (scrolling up slides it back), then
     releases. One passive, rAF-throttled scroll listener maps progress 0..1 across the pin to a translate3d on the
     track; the wheel is never intercepted. Drag or swipe sideways, the arrows and the arrow keys all move the page to
     the matching point, so they stay in sync. Reduced motion (or no JS): a plain swipeable snap row. */
  $$('[data-strip]').forEach(function (rail) {
    var pin = $('.rail__pin', rail), view = $('.rail__view', rail), track = $('.rail__track', rail);
    var cards = Array.prototype.slice.call(track.children), now = $('[data-strip-now]', rail), barEl = $('[data-strip-bar]', rail);
    var prevB = $('[data-strip-prev]', rail), nextB = $('[data-strip-next]', rail), head = $('.rail__head', rail);
    var pinned = !reduced && typeof requestAnimationFrame === 'function' && !!(window.CSS && CSS.supports && CSS.supports('position', 'sticky'));
    var travel = 0, curX = 0, pinTop = 0, raf = 0;
    var padL = function () { return cards[0].offsetLeft; };
    var posX = function () { return pinned ? curX : view.scrollLeft; };
    var maxX = function () { return pinned ? travel : view.scrollWidth - view.clientWidth; };
    // Pinned, the steps sit at even stops across the travel (a short strip can be shorter than one card's width).
    var cardX = function (i) { return pinned ? travel * i / (cards.length - 1) : Math.max(0, Math.min(maxX(), cards[i].offsetLeft - padL())); };
    var railY = function () { return window.pageYOffset + rail.getBoundingClientRect().top - pinTop; };
    function current() {
      if (pinned) return travel ? Math.round(curX / travel * (cards.length - 1)) : 0;
      if (posX() >= maxX() - 4) return cards.length - 1;
      var i = 0; cards.forEach(function (c, k) { if (cardX(k) <= posX() + 8) i = k; });
      return i;
    }
    function paintUi() {
      var seen = pinned ? (curX + view.clientWidth) / track.offsetWidth : (view.scrollLeft + view.clientWidth) / view.scrollWidth;
      now.textContent = ('0' + (current() + 1)).slice(-2);
      barEl.style.transform = 'scaleX(' + Math.min(1, seen).toFixed(4) + ')';
      prevB.disabled = posX() <= 4;
      nextB.disabled = posX() >= maxX() - 4;
    }
    function goCard(i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      if (pinned) window.scrollTo({ top: railY() + cardX(i), behavior: 'smooth' });
      else view.scrollTo({ left: cardX(i), behavior: reduced ? 'auto' : 'smooth' });
    }
    prevB.addEventListener('click', function () { goCard(current() - 1); });
    nextB.addEventListener('click', function () { goCard(current() + 1); });
    view.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goCard(current() + (e.key === 'ArrowRight' ? 1 : -1)); }
    });

    if (!pinned) {
      view.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintUi(); }); }, { passive: true });
      window.addEventListener('resize', paintUi);
      paintUi();
      return;
    }
    rail.classList.add('is-pinned');
    // Progress comes from the rail's live position, so a change in height above it never knocks the strip out of step.
    var paint = function () {
      var p = travel ? Math.min(1, Math.max(0, (pinTop - rail.getBoundingClientRect().top) / travel)) : 0;
      curX = p * travel;
      track.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px, 0, 0)';
      paintUi();
    };
    var bottomBar = $('.bottombar');
    var measure = function () {
      var bh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bh')) || 0;
      var top = Math.max(header.getBoundingClientRect().bottom, bh) + 16;
      var bar = bottomBar && getComputedStyle(bottomBar).display !== 'none' ? bottomBar.offsetHeight + 8 : 0;
      var room = window.innerHeight - bar - 12;
      // The heading rides in the pin when heading + strip fit on one screen; on short or narrow screens it sits above.
      if (head) {
        if (head.parentNode !== pin) pin.insertBefore(head, pin.firstChild);
        if (pin.offsetHeight > room - top) rail.parentNode.insertBefore(head, rail);
      }
      pinTop = Math.round(Math.max(top, (room - pin.offsetHeight) / 2));
      rail.style.setProperty('--pin-top', pinTop + 'px');
      travel = Math.max(0, track.offsetWidth - view.clientWidth);
      rail.style.height = (pin.offsetHeight + travel) + 'px';
      paint();
    };
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measure); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();

    // Drag with a mouse, or swipe sideways with a finger (touch-action: pan-y leaves vertical scrolling to the
    // browser): the page scrolls by the same distance inside the pin, so the strip follows the pointer.
    var drag = null, swallowClick = false;
    view.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y0: window.pageYOffset, moved: false };
    });
    view.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        drag.moved = true; view.classList.add('is-dragging');
        try { view.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      var top = railY();
      window.scrollTo({ top: Math.max(top, Math.min(top + travel, drag.y0 - dx)), behavior: 'instant' });
    });
    var endDrag = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      swallowClick = drag.moved; drag = null; view.classList.remove('is-dragging');
      if (swallowClick) setTimeout(function () { swallowClick = false; }, 0);
    };
    view.addEventListener('pointerup', endDrag);
    view.addEventListener('pointercancel', endDrag);
    view.addEventListener('click', function (e) { if (swallowClick) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  /* ---------- Side sheet ---------- */
  var sheet = $('#sheet'), backdrop = $('#sheet-backdrop'), closeBtn = $('.sheet__close', sheet);
  var sheetState = 'closed', opener = null, running = [], currentId = null;
  var mobileSheet = window.matchMedia('(max-width: 640px)');
  function txData(id) {
    var t = $('.tx[data-id="' + id + '"]');
    if (!t) return null;
    var slot = $('.tx__slot', t);
    return { id: id, title: $('.tx__open', t).textContent.trim(), text: $('.tx__more', t).textContent.trim(), slot: slot ? slot.textContent.trim() : '', tag: $('.tx__tag', t).textContent.trim() };
  }
  function stopRunning() { running.forEach(function (a) { try { a.cancel(); } catch (e) { /* ignore */ } }); running = []; }
  function openSheet(id, from) {
    var d = txData(id); if (!d) return;
    currentId = id; opener = from || document.activeElement;
    $('#sheet-tag').textContent = d.tag;
    $('#sheet-title').textContent = d.title;
    $('#sheet-text').textContent = d.text;
    var pic = $('.tx[data-id="' + id + '"] .tx__media img');
    if (pic) $('#sheet-pic').src = pic.currentSrc || pic.src;
    var slot = $('#sheet-slot'); slot.textContent = d.slot; slot.hidden = !d.slot;
    $('#sheet-wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello SMO Smile Makeover, I would like to know more about ' + d.title + '.');
    stopRunning();
    sheetState = 'open';
    backdrop.hidden = false; sheet.hidden = false;
    document.documentElement.classList.add('sheet-open');
    var from2 = mobileSheet.matches ? 'translateY(100%)' : 'translateX(100%)';
    var a1 = anim(backdrop, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.32,.72,0,1)' });
    var a2 = anim(sheet, [{ transform: from2 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.32,.72,0,1)' });
    running = [a1, a2].filter(Boolean);
    closeBtn.focus({ preventScroll: true });
  }
  function closeSheet(returnFocus) {
    if (sheetState !== 'open') return;
    sheetState = 'closing';
    stopRunning();
    var to = mobileSheet.matches ? 'translateY(100%)' : 'translateX(100%)';
    var a1 = anim(backdrop, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' });
    var a2 = anim(sheet, [{ transform: 'none' }, { transform: to }], { duration: 320, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' });
    running = [a1, a2].filter(Boolean);
    var done = function () {
      if (sheetState !== 'closing') return;
      sheetState = 'closed'; stopRunning();
      sheet.hidden = true; backdrop.hidden = true;
      document.documentElement.classList.remove('sheet-open');
    };
    if (a2) a2.finished.then(done, function () { /* cancelled by a re-open */ }); else done();
    if (returnFocus !== false && opener && opener.focus) opener.focus({ preventScroll: true });
  }
  $$('.tx').forEach(function (t) {
    $('.tx__open', t).addEventListener('click', function (e) { openSheet(t.getAttribute('data-id'), e.currentTarget); });
  });
  $$('[data-open]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openSheet(a.getAttribute('data-open'), a); });
  });
  closeBtn.addEventListener('click', function () { closeSheet(); });
  backdrop.addEventListener('click', function () { closeSheet(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (sheetState === 'open') { closeSheet(); return; }
      if (nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); return; }
      if (!chatPanel.hidden) setChat(false);
    }
    if (e.key === 'Tab' && sheetState === 'open') {
      var f = $$('button, a[href], input', sheet).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Booking: treatment -> day + session -> name/phone -> wa.me (nothing is sent from the page) ---------- */
  var form = $('#booker'), steps = $$('.step', form), bar = $$('.steps-bar li', form);
  var daysBox = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), go = $('#wa-go'), hint = $('#b-hint'), summary = $('#b-summary');
  var SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  (function buildDays() {
    var t = ist(), base = Date.UTC(t.y, t.mo - 1, t.d), html = '', firstSet = false;
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base + i * 864e5), wd = dt.getUTCDay();
      var closed = !HOURS[wd] || (i === 0 && t.min >= HOURS[wd][1] - 30);
      var label = DAYS[wd] + ' ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      var checked = !closed && !firstSet; if (checked) firstSet = true;
      html += '<label class="day"><input type="radio" name="day" value="' + label + '"' + (closed ? ' disabled' : '') + (checked ? ' checked' : '') +
        ' aria-label="' + (i === 0 ? 'Today, ' : '') + label + (closed ? ' (closed)' : '') + '"><span>' + (i === 0 ? 'Today' : SHORT[wd]) + '<b>' + dt.getUTCDate() + '</b>' + MONTHS[dt.getUTCMonth()].slice(0, 3) + '</span></label>';
    }
    daysBox.innerHTML = html;
  })();
  function val(name) { var x = form.querySelector('input[name="' + name + '"]:checked'); return x ? x.value : ''; }
  function goStep(n, focus) {
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    bar.forEach(function (b, i) { b.classList.toggle('is-on', i < n); });
    var active = steps[n - 1];
    anim(active, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE, fill: 'backwards' });
    if (focus !== false) { var first = active.querySelector('input:checked:not(:disabled), input:not(:disabled)'); if (first) first.focus({ preventScroll: true }); }
    update();
  }
  function update() {
    var name = nameIn.value.trim(), phone = phoneIn.value.trim(), digits = phone.replace(/\D/g, '');
    var msg = 'Hello SMO Smile Makeover, I would like to book a visit.\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Day: ' + val('day') + '\n' +
      'Session: ' + val('session') + '\n' +
      'Name: ' + name + '\n' +
      'Phone: ' + phone;
    go.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    var ok = name.length > 0 && digits.length >= 10;
    go.setAttribute('aria-disabled', String(!ok));
    if (ok) hint.hidden = true;
    summary.textContent = val('treatment') + ' · ' + val('day') + ' · ' + val('session');
  }
  form.addEventListener('click', function (e) {
    var nx = e.target.closest('[data-next]'), bk = e.target.closest('[data-back]');
    var cur = +form.querySelector('.step.is-active').getAttribute('data-step');
    if (nx) goStep(Math.min(3, cur + 1));
    if (bk) goStep(Math.max(1, cur - 1));
  });
  form.addEventListener('change', update);
  form.addEventListener('input', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  go.addEventListener('click', function (e) {
    if (go.getAttribute('aria-disabled') === 'true') { e.preventDefault(); hint.hidden = false; (nameIn.value.trim() ? phoneIn : nameIn).focus(); }
  });
  update();

  /* Sheet "Book this treatment" pre-fills step 1 and jumps to step 2 */
  $('#sheet-book').addEventListener('click', function () {
    var d = txData(currentId);
    if (d) { var r = form.querySelector('input[name="treatment"][value="' + d.title + '"]'); if (r) r.checked = true; }
    closeSheet(false);
    goStep(2, false);
    document.getElementById('book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- AI receptionist demo (scripted, answers only from the clinic's facts) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), chatIn = $('#chat-in'), greeted = false;
  var waLink = '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
  var FALLBACK = 'I\'ll pass this to the front desk, or tap ' + waLink + ' to ask them directly.';
  var tx = function (id) { var d = txData(id); return d.text + (d.slot ? ' ' + d.slot + '.' : '') + ' Want to <a href="#book" data-chat-book="' + id + '">book it</a>?'; };
  var INTENTS = [
    [/price|cost|fee|charge|rate|how much|rupee|₹/i, function () { return 'Prices are not listed here. ' + FALLBACK; }],
    [/sunday/i, function () { return 'The clinic\'s website lists Monday to Saturday, 9:30 AM to 6 PM. Sunday is not listed, so please call <a href="tel:' + TEL + '">+91 95265 82636</a> to confirm timings.'; }],
    [/time|timing|hour|open|close|when/i, function () { return 'Monday to Saturday, 9:30 AM to 6 PM (as listed on the clinic\'s website). Right now: <strong>' + status().text + '</strong>. Call <a href="tel:' + TEL + '">+91 95265 82636</a> to confirm timings.'; }],
    [/where|address|location|locat|direction|map|reach|federal|marampally/i, function () { return 'Marampally, opposite Federal Bank, Aluva, Kerala 683105. <a href="https://www.google.com/maps/search/?api=1&query=SMO%20Smile%20Makeover%2C%20Marampally%2C%20opposite%20Federal%20Bank%2C%20Aluva%2C%20Kerala%20683105" target="_blank" rel="noopener">Open in Google Maps</a>.'; }],
    [/whatsapp|phone|call|number|contact|mobile/i, function () { return 'Call <a href="tel:' + TEL + '">+91 95265 82636</a> or message on WhatsApp at <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">+91 95263 63246</a>.'; }],
    [/mail/i, function () { return 'Email: <a href="mailto:drdentallounge@gmail.com">drdentallounge@gmail.com</a>'; }],
    [/composite/i, function () { return tx('composite'); }],
    [/veneer/i, function () { return tx('veneers'); }],
    [/align|brace|straight|crooked|gap/i, function () { return tx('aligners'); }],
    [/implant|missing/i, function () { return tx('implants'); }],
    [/denture/i, function () { return tx('dentures'); }],
    [/root|canal|rct/i, function () { return tx('root-canal'); }],
    [/clean|prophy|scal/i, function () { return tx('cleaning'); }],
    [/whiten|white|bleach|stain/i, function () { return tx('whitening'); }],
    [/fill|cavity|cavities/i, function () { return tx('fillings'); }],
    [/x-?ray|xray|scan/i, function () { return tx('xray'); }],
    [/design|makeover|smile/i, function () { return tx('smile-design'); }],
    [/doctor|dentist|dr\b|who/i, function () { return 'The clinic\'s doctor is Dr. Neethu Lekshmi. <a href="#doctor" data-chat-go>See the doctor section</a>.'; }],
    [/abroad|international|nri|travel|foreign|overseas|gulf|uae|dubai/i, function () { return 'The clinic welcomes international and NRI patients and offers remote or virtual consultations before you travel. Message on ' + waLink + ' to plan a visit.'; }],
    [/book|appoint|slot|visit|reserve/i, function () { return 'Use the <a href="#book" data-chat-go>3-step booking</a>: pick a treatment, a day and a session, and WhatsApp opens with your details filled in.'; }],
    [/treatment|service|offer|do you do|procedure/i, function () { return 'Smile design consultation, veneers, composite veneers, clear aligners, teeth whitening, dental implants, dentures, root canal treatment, tooth-coloured fillings, teeth cleaning and dental X-ray. Ask me about any of them.'; }],
    [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i, function () { return 'Hello! Ask me about timings, location, treatments or booking.'; }]
  ];
  function answer(q) { for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i][0].test(q)) return INTENTS[i][1](); return FALLBACK; }
  function add(cls, html, isText) {
    var m = document.createElement('div'); m.className = 'msg ' + cls;
    var p = document.createElement('p'); if (isText) p.textContent = html; else p.innerHTML = html;
    m.appendChild(p); log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  function ask(q) {
    q = (q || '').trim(); if (!q) return;
    add('msg--me', q, true);
    var a = answer(q);
    if (reduced) { add('msg--bot', a); return; }
    var typing = add('msg--bot msg--typing', 'Typing…');
    setTimeout(function () { typing.remove(); add('msg--bot', a); }, 650);
  }
  function setChat(open) {
    chatPanel.hidden = !open; fab.setAttribute('aria-expanded', String(open)); chat.classList.toggle('is-open', open);
    if (open) {
      if (!greeted) { greeted = true; add('msg--bot', 'Hello! I can answer questions about SMO Smile Makeover: timings, location, treatments and booking. What would you like to know?'); }
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
      chatIn.focus({ preventScroll: true });
    } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { setChat(chatPanel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-chips button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) {
    var a = e.target.closest('[data-chat-go], [data-chat-book]');
    if (!a) return;
    var id = a.getAttribute('data-chat-book');
    if (id) {
      var d = txData(id), r = d && form.querySelector('input[name="treatment"][value="' + d.title + '"]');
      if (r) { r.checked = true; goStep(2, false); }
    }
    if (window.matchMedia('(max-width: 900px)').matches) setChat(false);
  });
  /* Tuck the bubble away while the booking form is on screen, so it never covers the form */
  new IntersectionObserver(function (e) { chat.classList.toggle('is-tucked', e[0].isIntersecting); }, { rootMargin: '-20% 0px -20% 0px' }).observe(form);
})();
