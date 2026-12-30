/* Dr. Paul Memorial Speciality Dental Clinic: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Everything on the page is readable without this file. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var WA = '919847333554';
  var CLINIC = 'Dr. Paul Memorial Speciality Dental Clinic';

  /* WAAPI helper: fill "backwards" means nothing is hidden before or after the animation runs.
     Safety net: every animation is force-finished 2.6 s after it should have ended. */
  function anim(el, frames, opts) {
    if (!el || reduced || !el.animate) return null;
    var a = el.animate(frames, opts);
    setTimeout(function () { try { a.finish(); } catch (e) { /* already done */ } }, (opts.delay || 0) + (opts.duration || 0) + 2600);
    return a;
  }

  /* ---------- Banner height -> header offset ---------- */
  var banner = $('.preview-banner');
  function setBanner() { document.documentElement.style.setProperty('--bh', banner.offsetHeight + 'px'); }
  setBanner();
  window.addEventListener('resize', setBanner);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setBanner);

  /* ---------- Header shadow + mobile menu ---------- */
  var header = $('#header');
  var onScrollHeader = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  var menuBtn = $('.menu-btn'), nav = $('#nav');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }); });

  /* ---------- Live open / closed badge (Asia/Kolkata). Hours: Mon to Sat 9:30 AM to 6:00 PM, Sunday closed. ---------- */
  var OPEN = 9 * 60 + 30, CLOSE = 18 * 60;
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', weekday: 'short' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    return { y: +parts.year, m: +parts.month, d: +parts.day, wd: wd, min: (+parts.hour % 24) * 60 + (+parts.minute) };
  }
  function statusInfo() {
    var n = istNow();
    var openDay = n.wd >= 1 && n.wd <= 6;
    if (openDay && n.min >= OPEN && n.min < CLOSE) return { open: true, text: 'Open now, until 6:00 PM' };
    if (openDay && n.min < OPEN) return { open: false, text: 'Closed, opens today at 9:30 AM' };
    if (n.wd === 6 || n.wd === 0) return { open: false, text: 'Closed, opens Monday at 9:30 AM' };
    return { open: false, text: 'Closed, opens tomorrow at 9:30 AM' };
  }
  function renderStatus() {
    var s = statusInfo();
    $$('[data-status]').forEach(function (el) {
      el.textContent = s.text;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
    var wd = istNow().wd;
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.dataset.day === wd); });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 60 + i * 100, easing: EASE, fill: 'backwards' });
  });
  var cards = $$('.stack .card');
  cards.forEach(function (c, i) {
    anim(c, [{ opacity: 0, translate: '0 60px', rotate: '0deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }], { duration: 1100, delay: 250 + i * 160, easing: EASE, fill: 'backwards' });
  });

  /* ---------- Card stack: gentle parallax on desktop (scroll + pointer), off for touch and reduced motion ---------- */
  var stack = $('#stack');
  if (!reduced && stack && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 981px)').matches) {
    var px = 0, py = 0, sy = 0, raf = 0;
    var paint = function () {
      raf = 0;
      cards.forEach(function (c) {
        var d = parseFloat(c.dataset.depth) || 0.5;
        var x = px * 16 * d, y = py * 12 * d - sy * 0.14 * d;
        c.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (parseFloat(c.dataset.rot) + px * 1.2 * d).toFixed(2) + 'deg)';
      });
    };
    var queue = function () { if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener('scroll', function () { sy = Math.min(window.scrollY, 900); queue(); }, { passive: true });
    var hero = $('.hero');
    hero.addEventListener('pointermove', function (e) {
      var r = stack.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width));
      py = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height));
      queue();
    });
    hero.addEventListener('pointerleave', function () { px = py = 0; queue(); });
  }

  /* ---------- Scroll reveals (only for what is still below the fold, so nothing on screen blinks) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: Math.min(sib, 5) * 80, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    /* STD-29DEC slow opener: each treatment tile rises gently, then a soft curtain lifts off its 3D picture, then the
       title and the one-line explanation fade in. Tiles open one after another (150 ms stagger), once each, and only
       tiles still below the fold at load. Nothing is hidden by CSS: a tile is "armed" (a paused WAAPI animation at its
       first frame) just before it scrolls in, so even a fast flick never shows it before it opens, and it plays as it
       enters. If it is never reached it is simply never armed; once played, the usual 2.6 s safety net finishes it. */
    var SOFT = 'cubic-bezier(.22,1,.36,1)';
    var OPEN_STEPS = [
      { sel: null, at: 0, frames: [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 0, offset: 0.12 }, { opacity: 1, transform: 'none' }], duration: 1000 },
      // Opacity only: a transform on the title would become the containing block of the button's full-card click area.
      { sel: '.tx-card__name', at: 560, frames: [{ opacity: 0 }, { opacity: 1 }], duration: 750 },
      { sel: '.tx-card__sum', at: 700, frames: [{ opacity: 0 }, { opacity: 1 }], duration: 750 }
    ];
    function armTile(el) {
      if (el._opener || !el.animate) return;
      el._opener = OPEN_STEPS.map(function (st) {
        var a = (st.sel ? $(st.sel, el) : el).animate(st.frames, { duration: st.duration, easing: SOFT, fill: 'backwards' });
        a.pause();
        return a;
      });
    }
    function openTile(el, d) {
      armTile(el);
      if (!el._opener || el._opened) return;
      el._opened = true;
      el.style.setProperty('--tile-delay', (d + 160) + 'ms');
      el.classList.add('is-opening');
      setTimeout(function () { el.classList.remove('is-opening'); }, d + 160 + 1100 + 2600);
      el._opener.forEach(function (a, j) {
        var st = OPEN_STEPS[j];
        a.effect.updateTiming({ delay: d + st.at });
        a.currentTime = 0;
        a.play();
        setTimeout(function () { try { a.finish(); } catch (e) { /* already done */ } }, d + st.at + st.duration + 2600);
      });
    }
    var armIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { armTile(en.target); armIo.unobserve(en.target); } });
    }, { rootMargin: '0px 0px 40% 0px', threshold: 0 });
    var tileIo = new IntersectionObserver(function (entries) {
      entries.filter(function (en) { return en.isIntersecting; }).forEach(function (en, i) {
        openTile(en.target, Math.min(i, 6) * 150);
        tileIo.unobserve(en.target);
        armIo.unobserve(en.target);
      });
    }, { rootMargin: '0px', threshold: 0 });
    $$('.tx-card').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { armIo.observe(el); tileIo.observe(el); }
    });
  }

  /* ---------- Treatment filter ---------- */
  var chips = $$('.chip'), tiles = $$('.tx-card');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      tiles.forEach(function (t) { t.hidden = !(f === 'all' || t.dataset.cat === f); });
      tiles.filter(function (t) { return !t.hidden; }).forEach(function (t, i) {
        anim(t, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 50, easing: EASE, fill: 'backwards' });
      });
    });
  });

  /* ---------- Side sheet ---------- */
  var BOOK_VALUE = {
    'rct': 'Root Canal Treatment (RCT)', 'crowns': 'Crowns', 'bridges': 'Bridges',
    'tc-front': 'Tooth coloured restorations, front teeth', 'tc-back': 'Tooth coloured restorations, back teeth',
    'sensitive': 'Treatment of sensitive teeth', 'diastema': 'Diastema closure', 'veneers': 'Veneers & smile designing',
    'whitening': 'Tooth whitening', 'scaling': 'Scaling & polishing', 'perio': 'Periodontal treatment',
    'jewellery': 'Tooth jewellery', 'implants': 'Dental implants', 'snapon': 'Snap-On Smile'
  };
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, currentTx = null;
  function openSheet(card) {
    currentTx = card.dataset.id;
    lastFocus = document.activeElement;
    $('#sheet-title').textContent = $('.tx-card__open', card).textContent;
    $('#sheet-tag').textContent = $('.tx-card__tag', card).textContent;
    $('#sheet-body').innerHTML = $('.tx-card__body', card).innerHTML;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    panel.scrollTop = 0;
    anim(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 520, easing: EASE });
    anim($('.sheet__backdrop', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    setTimeout(function () { $('.sheet__close', sheet).focus(); }, 30);
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  tiles.forEach(function (card) {
    $('.tx-card__open', card).addEventListener('click', function () { openSheet(card); });
  });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); closeChat(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], [tabindex]:not([tabindex="-1"])', panel);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var v = BOOK_VALUE[currentTx];
    closeSheet();
    var radio = $$('input[name="treatment"]').filter(function (r) { return r.value === v; })[0];
    if (radio) { radio.checked = true; refreshStep1(); goStep(2); }
    $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- Booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), steps = $$('.step', form), prog = $$('.booker__prog li', form);
  var step = 1;
  function goStep(n) {
    step = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.dataset.step === n); });
    prog.forEach(function (li, i) { li.classList.toggle('is-on', i === n - 1); li.classList.toggle('is-done', i < n - 1); });
    var cur = steps[n - 1];
    anim(cur, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE, fill: 'backwards' });
    if (n === 3) buildLink();
  }
  function val(name) { var r = $('input[name="' + name + '"]:checked', form); return r ? r.value : ''; }
  function refreshStep1() { $('[data-step="1"] [data-next]', form).disabled = !val('treatment'); }
  function refreshStep2() { $('[data-step="2"] [data-next]', form).disabled = !(val('day') && val('session')); }

  // Next 14 days in India time; Sundays closed; today is closed once 6:00 PM has passed.
  (function buildDays() {
    var n = istNow(), base = Date.UTC(n.y, n.m - 1, n.d), box = $('#days'), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base + i * 86400000), wd = dt.getUTCDay();
      var label = DAYS[wd] + ', ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      var closed = wd === 0 || (i === 0 && n.min >= CLOSE);
      html += '<label class="day"><input type="radio" name="day" value="' + label + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (closed ? ', closed' : '') + '">' +
        '<span>' + (i === 0 ? 'Today' : DAYS[wd].slice(0, 3)) + '<b>' + dt.getUTCDate() + '</b>' + MONTHS[dt.getUTCMonth()].slice(0, 3) + '</span></label>';
    }
    box.innerHTML = html;
  })();

  form.addEventListener('change', function () { refreshStep1(); refreshStep2(); if (step === 3) buildLink(); });
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { if (!b.disabled) goStep(step + 1); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(step - 1); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  var nameIn = $('#b-name'), phoneIn = $('#b-phone'), go = $('#wa-go');
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function buildLink() {
    var name = nameIn.value.trim(), phone = phoneIn.value.trim();
    var ok = name.length >= 2 && phone.replace(/\D/g, '').length >= 10;
    var lines = ['Hello ' + CLINIC + ', I would like to book an appointment.',
      'Treatment: ' + val('treatment'), 'Day: ' + val('day'), 'Session: ' + val('session'),
      'Name: ' + name, 'Phone: ' + phone];
    go.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    go.classList.toggle('is-disabled', !ok);
    go.setAttribute('aria-disabled', ok ? 'false' : 'true');
    $('#summary').innerHTML = '<b>' + esc(val('treatment')) + '</b><br>' + esc(val('day')) + ', ' + esc(val('session')) +
      (ok ? '' : '<br>Add your name and a 10 digit phone number to continue.');
  }
  nameIn.addEventListener('input', buildLink);
  phoneIn.addEventListener('input', buildLink);
  go.addEventListener('click', function (e) { if (go.classList.contains('is-disabled')) { e.preventDefault(); (nameIn.value.trim().length < 2 ? nameIn : phoneIn).focus(); } });
  refreshStep1(); refreshStep2();

  /* ---------- STD-29DEC horizontal strips (clinic tour, sterilisation steps) ----------
     With motion allowed, each strip pins and page scroll slides it sideways: scrolling down moves it forward, up moves it
     back. Progress 0..1 is read from the strip's live position and mapped to a translate3d on the track; one passive,
     rAF-throttled scroll listener, transforms only, the wheel is never intercepted. Drag/swipe sideways and the prev/next
     buttons move the page scroll, so everything stays in step. Reduced motion (or no JS): a plain swipeable snap row. */
  var mbar = $('.mbar');
  $$('[data-hstrip]').forEach(function (root) {
    var pin = $('.hstrip__pin', root), view = $('.hstrip__view', root), track = $('.hstrip__track', root);
    var items = Array.prototype.slice.call(track.children);
    var prevB = $('[data-prev]', root), nextB = $('[data-next]', root), nowEl = $('[data-now]', root), barEl = $('.hstrip__bar span', root);
    var pinned = !reduced && typeof requestAnimationFrame === 'function';
    var travel = 0, k = 1, pinTop = 0, curX = 0, raf = 0;
    var headWrap = root.previousElementSibling, head = headWrap && $('.sec-head', headWrap), pinWrap = $('.wrap', pin);

    var maxX = function () { return pinned ? travel : view.scrollWidth - view.clientWidth; };
    var posX = function () { return pinned ? curX : view.scrollLeft; };
    var itemX = function (i) { return Math.max(0, Math.min(maxX(), items[i].offsetLeft - items[0].offsetLeft)); };
    function current() {
      if (posX() >= maxX() - 4) return items.length - 1;
      var x = posX() + view.clientWidth * 0.35, n = 0;
      items.forEach(function (it, j) { if (it.offsetLeft - items[0].offsetLeft <= x) n = j; });
      return n;
    }
    function paintUi() {
      var m = maxX(), p = m > 0 ? Math.min(1, posX() / m) : 1;
      nowEl.textContent = ('0' + (current() + 1)).slice(-2);
      barEl.style.transform = 'scaleX(' + (0.12 + 0.88 * p).toFixed(4) + ')';
      prevB.disabled = posX() <= 4;
      nextB.disabled = posX() >= m - 4;
      if (pinned) root.style.setProperty('--p', p.toFixed(4));
    }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      if (pinned) window.scrollTo({ top: window.pageYOffset + root.getBoundingClientRect().top - pinTop + itemX(i) * k, behavior: 'smooth' });
      else view.scrollTo({ left: itemX(i), behavior: reduced ? 'auto' : 'smooth' });
    }
    prevB.addEventListener('click', function () { go(current() - 1); });
    nextB.addEventListener('click', function () { go(current() + 1); });

    if (!pinned) {
      view.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintUi(); }); }, { passive: true });
      window.addEventListener('resize', paintUi);
      paintUi();
      return;
    }

    root.classList.add('is-pinned');
    function paint() {
      var span = travel * k, r = root.getBoundingClientRect();
      var p = span > 0 ? Math.min(1, Math.max(0, (pinTop - r.top) / span)) : 0;
      curX = p * travel;
      track.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px,0,0)';
      paintUi();
    }
    function measure() {
      track.style.transform = 'none';
      k = window.innerWidth <= 720 ? 0.8 : 1;
      var top = banner.offsetHeight + header.offsetHeight;
      var avail = window.innerHeight - top - (mbar && getComputedStyle(mbar).display !== 'none' ? mbar.offsetHeight : 0);
      // The section heading rides inside the pin when everything fits on screen; otherwise it scrolls past above it.
      if (head) {
        if (head.parentNode !== pinWrap) pinWrap.insertBefore(head, pinWrap.firstChild);
        if (pin.offsetHeight > avail - 24) headWrap.appendChild(head);
      }
      travel = Math.max(0, track.scrollWidth - view.clientWidth);
      var ph = pin.offsetHeight;
      pinTop = Math.round(top + Math.max(12, (avail - ph) / 2));
      root.style.setProperty('--pin-top', pinTop + 'px');
      root.style.height = Math.round(ph + travel * k) + 'px';
      paint();
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measure); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();

    // Frames off to the side sit outside the viewport, where native lazy-loading would fetch them only as they slide in.
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        $$('img', track).forEach(function (im) { im.loading = 'eager'; });
        near.disconnect();
      }, { rootMargin: '150% 0px' });
      near.observe(root);
    }

    // Sideways drag (mouse or finger) and sideways trackpad swipes move the page, which moves the strip.
    var html = document.documentElement, drag = null;
    var nudge = function (dy) { var sb = html.style.scrollBehavior; html.style.scrollBehavior = 'auto'; window.scrollBy(0, dy); html.style.scrollBehavior = sb; };
    view.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, x0: e.clientX, x: e.clientX, moved: false };
    });
    view.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x; drag.x = e.clientX;
      if (!drag.moved && Math.abs(e.clientX - drag.x0) > 6) {
        drag.moved = true; view.classList.add('is-dragging');
        try { view.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
      }
      if (drag.moved && dx) nudge(-dx * k);
    });
    var endDrag = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (drag.moved) { view.addEventListener('click', function stop(ev) { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, once: true }); setTimeout(function () { drag = null; }, 0); }
      else drag = null;
      view.classList.remove('is-dragging');
    };
    view.addEventListener('pointerup', endDrag);
    view.addEventListener('pointercancel', endDrag);
    view.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) nudge(e.deltaX * k); }, { passive: true });
  });

  /* ---------- AI receptionist demo: scripted, offline, answers only from the clinic's own facts ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), chatIn = $('#chat-in');
  var waLink = '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
  var FALLBACK = "I'll pass this to the front desk, or tap " + waLink + ' to ask them directly.';
  var KB = [
    { k: /(timing|hour|open|close|time|sunday|saturday|today|when)/, a: function () { return 'We are open Monday to Saturday, 9:30 AM to 6:00 PM. Sunday closed.\nRight now: ' + statusInfo().text + '.'; } },
    { k: /(where|address|locat|direction|map|reach|church|route)/, a: function () { return 'Dr. Paul Memorial Speciality Dental Clinic\nAdjacent to Mar Aprem Church, Kuttanellore Road, Chelakkottukara, Thrissur 5, Kerala.\n<a href="https://www.google.com/maps/search/?api=1&query=Dr.%20Paul%20Memorial%20Speciality%20Dental%20Clinic%2C%20Kuttanellore%20Road%2C%20Chelakkottukara%2C%20Thrissur" target="_blank" rel="noopener">Open in Google Maps</a>'; } },
    { k: /(price|cost|\bfees?\b|charge|\brates?\b|how much|expens)/, a: function () { return "I can't quote fees here, as they depend on your case. " + FALLBACK; } },
    { k: /(book|appointment|slot|visit|consult)/, a: function () { return 'You can book in three taps with the form on this page: pick a treatment, a day and a session, then it opens WhatsApp with your details. <a href="#book">Go to booking</a>'; } },
    { k: /(phone|call|number|contact|whatsapp|mobile)/, a: function () { return 'Call or WhatsApp the clinic on <a href="tel:+919847333554">+91 98473 33554</a>. Also: <a href="tel:+918547773355">+91 85477 73355</a>.'; } },
    { k: /(mail|email)/, a: function () { return 'Email: <a href="mailto:thrissurdentist@gmail.com">thrissurdentist@gmail.com</a>'; } },
    { k: /(root canal|rct|endodon|nerve|abscess|throb)/, a: function () { return 'Yes. The clinic specialises in endodontic therapy and root canal treatment. It is done under local anaesthesia, usually in one or two visits, and a crown is usually recommended afterwards. Dr. Joseph Panikulam is a postgraduate in Conservative Dentistry & Endodontics.'; } },
    { k: /(doctor|dentist|\bdr\b|joseph|panikulam|qualif|\bwho\b)/, a: function () { return 'Dr. Joseph Panikulam graduated from Mangalore University and did his Post Graduation in Conservative Dentistry & Endodontics from Kuvempu University in 1994. He has lectured in many branches of the Indian Dental Association. Gum treatment is seen by the clinic\'s consultant Periodontist.'; } },
    { k: /(steril|hygien|infect|autoclave|clean instrument|\bsafe)/, a: function () { return 'Every instrument goes through four stages: mechanical cleaning, drying and packing in sealed pouches, autoclaving for 45 minutes, and storage in a UV chamber. Needles, syringes, glasses and drapes are used once and discarded.'; } },
    { k: /(crown|\bcaps?\b)/, a: function () { return 'Yes, crowns are offered in metal fused ceramic and metal free ceramic. A crown is usually placed after root canal treatment to prevent the tooth from fracturing.'; } },
    { k: /(bridge|missing)/, a: function () { return 'A missing tooth can be replaced with a bridge, supported by the two teeth beside the gap, or with a dental implant. Both are offered.'; } },
    { k: /(implant)/, a: function () { return 'Yes. Dental implants are posts placed in the jawbone that hold replacement teeth.'; } },
    { k: /(veneer|smile design|laminate)/, a: function () { return 'Yes: composite laminate veneers (layering technique) and ceramic veneers, for broken or discoloured teeth that whitening cannot correct.'; } },
    { k: /(whiten|bleach|yellow|stain)/, a: function () { return 'Tooth whitening is one of the clinic\'s listed treatments. Where whitening cannot correct discolouration, veneers are an option.'; } },
    { k: /(jewel|skyce|crystal|sparkle)/, a: function () { return 'Yes. SKYCE tooth jewellery in crystal glass, in "crystal" and "sapphire blue". No grinding; it is bonded on and can be removed later.'; } },
    { k: /(gum|bleed|perio|swell|pocket)/, a: function () { return 'Gum problems such as swelling, bleeding, pockets and recession are treated by the clinic\'s consultant Periodontist.'; } },
    { k: /(scal|clean|polish|tartar|plaque)/, a: function () { return 'Yes, scaling and polishing removes plaque and tartar and smooths the root surfaces.'; } },
    { k: /(sensitiv|\bcold\b|\bhot\b)/, a: function () { return 'Yes, sensitive teeth are treated. Treated early, it may need only a desensitising paste and a change in brushing habits.'; } },
    { k: /(\bgaps?\b|\bspace\b|diastema)/, a: function () { return 'Gaps between front teeth (diastema) are closed with composite bonding when small, or orthodontic correction when large.'; } },
    { k: /(filling|composite|silver|tooth colou?r)/, a: function () { return 'Yes, tooth coloured restorations (composites) for front and back teeth, including replacing old silver fillings.'; } },
    { k: /(snap)/, a: function () { return 'Yes, Snap-On Smile is offered: two short visits with no drilling and no change in tooth structure.'; } },
    { k: /(treatment|service|offer|do you do)/, a: function () { return 'Treatments: root canal treatment, crowns, bridges, tooth coloured restorations, sensitive teeth, diastema closure, veneers and smile designing, tooth whitening, scaling and polishing, periodontal treatment, tooth jewellery, dental implants and Snap-On Smile. <a href="#treatments">See all treatments</a>'; } },
    { k: /(tour|abroad|travel|kerala|foreign|\bnri\b)/, a: function () { return 'The clinic welcomes patients who plan an India tour between their dental appointments. Message the front desk on ' + waLink + ' to plan your visits.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, a: function () { return 'Hello! Ask me about timings, treatments, the doctor or how to find the clinic.'; } }
  ];
  function say(html, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }
  function answer(q) {
    var t = q.toLowerCase();
    for (var i = 0; i < KB.length; i++) if (KB[i].k.test(t)) return KB[i].a();
    return FALLBACK;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    say(q, 'me');
    var typing = document.createElement('div');
    typing.className = 'msg msg--bot msg--typing'; typing.textContent = '...';
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    setTimeout(function () { typing.remove(); say(answer(q), 'bot'); }, reduced ? 50 : 550);
  }
  var greeted = false;
  function openChat() {
    chatPanel.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (!greeted) { say('Hello, this is the front desk of ' + CLINIC + '. How can I help?', 'bot'); greeted = true; }
    anim(chatPanel, [{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 50);
  }
  function closeChat() { if (chatPanel.hidden) return; chatPanel.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
  fab.addEventListener('click', function () { if (chatPanel.hidden) openChat(); else closeChat(); });
  $('#chat-x').addEventListener('click', function () { closeChat(); fab.focus(); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.dataset.q); }); });
  log.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a && window.innerWidth < 721) closeChat(); });

  /* On phones, tuck the chat bubble away while the booking form is on screen so it never covers a button. */
  if ('IntersectionObserver' in window) {
    var mq = window.matchMedia('(max-width: 720px)');
    var seen = { book: false, hero: true };
    var tuck = function () { chat.classList.toggle('is-tucked', mq.matches && chatPanel.hidden && (seen.book || seen.hero)); };
    new IntersectionObserver(function (en) { seen.book = en[0].isIntersecting; tuck(); }, { threshold: 0.15 }).observe($('.booker-shell'));
    new IntersectionObserver(function (en) { seen.hero = en[0].isIntersecting; tuck(); }, { threshold: 0 }).observe($('.hero__facts'));
  }
})();
