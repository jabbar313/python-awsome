/* Dr Riyas Multispeciality Dental Clinic, Edappally: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Base techniques from the Tayhami clinic samples (Aster carousel, Elite slow opener,
   sheet, booking widget and scroll-linked strip). */
(function () {
  'use strict';

  var PHONE = '919846856789';
  var PHONE_LABEL = '+91 98468 56789';
  var EMAIL = 'drriyasdentalclinic@gmail.com';
  var ADDRESS = 'Padinjare Pattayam Building, Railway Station Road, behind Futureace Hospital, Phase 2, Edappally, Kochi, Kerala 682024';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Dr Riyas Multispeciality Dental Clinic, Padinjare Pattayam Building, Railway Station Road, Edappally, Kochi 682024');
  var OPEN = 600, CLOSE = 1200; // 10:00 AM to 8:00 PM, every day (clinic website)
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* ---------- Fixed banner offset ---------- */
  var topBar = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', topBar.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(topBar);

  /* ---------- Header condense ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:90px;pointer-events:none';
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

  /* ---------- India time + live status ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  function status() {
    var m = istNow().mins;
    if (m >= OPEN && m < CLOSE) return { open: true, text: 'Open now, until 8:00 PM', short: 'Open now · until 8 PM' };
    if (m < OPEN) return { open: false, text: 'Closed now, opens today at 10:00 AM', short: 'Closed · opens 10 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 10:00 AM', short: 'Closed · opens 10 AM' };
  }
  function renderStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = el.classList.contains('status--sm') ? s.short : s.text;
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

  /* ---------- Hero intro (nothing hidden in CSS; 2.6 s force-show safety net) ---------- */
  var intro = [];
  $$('[data-intro]').forEach(function (el, i) {
    intro.push(anim(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 110, easing: EASE, fill: 'backwards' }));
  });
  $$('.scard').forEach(function (el, i) {
    intro.push(anim(el, [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }], { duration: 1100, delay: 260 + i * 160, easing: EASE, fill: 'backwards' }));
  });
  setTimeout(function () { intro.forEach(function (a) { if (a && a.playState !== 'finished') a.finish(); }); }, 2600);

  /* ---------- Hero card stack: gentle pointer + scroll parallax (desktop only) ---------- */
  var stack = $('#stack');
  if (!reduced && stack && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches) {
    var cardsP = $$('.scard', stack), hero = $('.hero'), px = 0, py = 0, raf = 0;
    var paint = function () {
      raf = 0;
      var sy = Math.min(window.scrollY, 900);
      cardsP.forEach(function (c) {
        var d = parseFloat(c.getAttribute('data-depth')) || 1;
        c.style.setProperty('--px', (px * 9 * d).toFixed(1) + 'px');
        c.style.setProperty('--py', (py * 7 * d - sy * 0.05 * d).toFixed(1) + 'px');
      });
    };
    var ask = function () { if (!raf) raf = requestAnimationFrame(paint); };
    hero.addEventListener('pointermove', function (e) {
      var r = stack.getBoundingClientRect();
      px = clamp((e.clientX - r.left - r.width / 2) / r.width, -1, 1);
      py = clamp((e.clientY - r.top - r.height / 2) / r.height, -1, 1);
      ask();
    });
    hero.addEventListener('pointerleave', function () { px = py = 0; ask(); });
    window.addEventListener('scroll', function () { if (window.scrollY < 1100) ask(); }, { passive: true });
  }

  /* ---------- Scroll reveals + slow-opening treatment tiles ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: Math.min(sib, 5) * 70, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Slow opener (Master design standard, 29 Dec 2026): each tile rises gently, then its 3D picture is unveiled by a
    // soft curtain, then the title and line fade in. One after another, ~160 ms apart, ~1 s each. Once per tile,
    // only for tiles still below the fold when the page loads.
    // Those tiles are put into the opener's start state by JS as the page loads (never in markup or CSS, so the page
    // reads with JS off), and released in the same frame the opener starts: a tile is never seen at full opacity
    // before it rises. Safety net: a tile that is on screen for 2.6 s without opening is opened anyway.
    var START = 'translateY(44px) scale(.97)';
    var hold = function (el) { el.classList.add('is-waiting'); el.style.opacity = '0'; el.style.transform = START; };
    var openTile = function (el, delay) {
      if (!el.classList.contains('is-waiting')) return;
      tileIo.unobserve(el); seenIo.unobserve(el);
      el.style.setProperty('--tile-delay', (delay + 180) + 'ms');
      el.classList.add('is-opening');
      el.classList.remove('is-waiting'); el.style.opacity = ''; el.style.transform = '';
      if (!anim(el, [{ opacity: 0, transform: START }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: delay, easing: EASE, fill: 'backwards' })) return;
      anim($('.tile__body', el), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay: delay + 560, easing: EASE, fill: 'backwards' });
    };
    var tileIo = new IntersectionObserver(function (entries) {
      entries.filter(function (en) { return en.isIntersecting; }).forEach(function (en, i) { openTile(en.target, i * 160); });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    var seenIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target;
        if (en.isIntersecting && !el._net) el._net = setTimeout(function () { openTile(el, 0); }, 2600);
      });
    }, { threshold: 0 });
    $$('.tile').forEach(function (el) {
      if (el.getBoundingClientRect().top <= window.innerHeight) return;
      hold(el); tileIo.observe(el); seenIo.observe(el);
      el.addEventListener('focus', function () { openTile(el, 0); });
    });
    window.addEventListener('beforeprint', function () { $$('.tile.is-waiting').forEach(function (el) { openTile(el, 0); }); });
  }

  /* ---------- Treatments ---------- */
  var TX = {
    implants: { name: 'Dental implants', kicker: 'Signature treatment', book: 'Dental implants and surgery', desc: 'A dental implant is a small post placed in the jawbone that holds a crown, bridge or denture in place of a missing tooth. The dentist first checks your gums and bone, usually with an X-ray, to see whether an implant suits you.', note: 'Implants are one of the two things the clinic is named for: it calls itself an International Implant and Smile Design Centre.' },
    smile: { name: 'Smile designing', kicker: 'Signature treatment', book: 'Smile designing and whitening', desc: 'Smile design plans changes to the shape, colour and line of the front teeth as one whole look. Depending on your teeth it can combine porcelain veneers, tooth coloured bonding and whitening. The dentist talks you through the options at a consultation.' },
    aligners: { name: 'Clear aligners', kicker: 'Signature treatment', book: 'Braces and clear aligners', desc: 'Clear aligners are a series of thin, transparent trays made for your teeth, each one moving them a little further into line. You take them out to eat and brush, and there are no metal wires.', note: "The clinic's own poster describes it as an Invisalign provider." },
    laser: { name: 'Laser dentistry', kicker: 'Signature treatment', book: 'Laser and flap dentistry', desc: 'Some gum and soft tissue procedures can be done with a dental laser instead of conventional instruments. The clinic describes its laser work as minimally invasive and precise. Whether a laser suits your treatment is decided at the consultation.' },
    ortho: { book: 'Braces and clear aligners' },
    whitening: { book: 'Smile designing and whitening' },
    rct: { book: 'Root canal and fillings' },
    crowns: { book: 'Crowns, bridges and dentures' },
    flap: { book: 'Laser and flap dentistry' },
    surgery: { book: 'Dental implants and surgery' },
    scaling: { book: 'General consultation and scaling' },
    fillings: { book: 'Root canal and fillings' },
    kids: { book: "Children's dental care" },
    dentures: { book: 'Crowns, bridges and dentures' }
  };
  // Tile treatments take their name and explanation from the page itself (one source of truth, readable with JS off).
  $$('.tile').forEach(function (t) {
    var id = t.getAttribute('data-open'), o = TX[id];
    o.name = $('.tile__title', t).textContent.trim();
    o.desc = $('.tile__more', t).textContent.trim();
    o.kicker = 'General and core treatment';
    o.media = $('.tile__media', t);
  });
  $$('.slide').forEach(function (s) { TX[s.getAttribute('data-tx')].media = $('.slide__media', s); });

  /* ---------- Treatment sheet (opens slowly, closes at any moment) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null, closing = false;
  function openSheet(id, trigger) {
    var t = TX[id]; if (!t) return;
    lastFocus = trigger || document.activeElement;
    var pic = '';
    if (t.media) { var p = $('picture', t.media).cloneNode(true); $('img', p).setAttribute('loading', 'eager'); pic = '<span class="sheet__media">' + p.outerHTML + '</span>'; }
    body.innerHTML = pic +
      '<p class="sheet__kicker">' + esc(t.kicker) + '</p>' +
      '<h2 class="sheet__title" id="sheet-title">' + esc(t.name) + '</h2>' +
      '<p class="sheet__desc">' + esc(t.desc) + '</p>' +
      (t.note ? '<p class="sheet__note">' + esc(t.note) + '</p>' : '') +
      '<div class="sheet__ctas"><a class="btn btn--wa btn--lg" href="' + wa('Hello Dr Riyas Dental Clinic, I would like to ask about ' + t.name.toLowerCase() + '.') + '" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg><span>Ask about this on WhatsApp</span></a>' +
      '<button class="btn btn--ghost btn--lg" type="button" data-book="' + id + '">Book this treatment</button></div>';
    closing = false;
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    anim(panel, [{ opacity: 0, transform: mobile ? 'translateY(60px)' : 'translateX(56px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: EASE });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: EASE });
    var sm = $('.sheet__media img', panel); if (sm) anim(sm, [{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 1100, easing: EASE });
    $$('.sheet__kicker, .sheet__title, .sheet__desc, .sheet__note, .sheet__ctas', panel).forEach(function (el, i) {
      anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 160 + i * 70, easing: EASE, fill: 'backwards' });
    });
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden || closing) return;
    closing = true;
    if (panel.getAnimations) panel.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var done = function () { if (!closing) return; closing = false; sheet.hidden = true; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    var a = anim(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)' });
    if (a) { a.onfinish = done; setTimeout(done, 280); } else done();
  }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o && !o.closest('.sheet')) { if (dragGuard()) { e.preventDefault(); return; } openSheet(o.getAttribute('data-open'), o); }
  });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeSheet();
    var b = e.target.closest('[data-book]');
    if (b) { var id = b.getAttribute('data-book'); closeSheet(); setTimeout(function () { bookTreatment(TX[id].book); }, 260); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); else if (nav.classList.contains('is-open')) setMenu(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Signature carousel: a strip that moves sideways with the page scroll ----------
     Desktop and phone: the section pins (sticky) and the track follows translate3d(-x,0,0), x = scroll progress
     across the pin. Previous/next, dots, arrow keys, drag/swipe and the slow autoplay all move the PAGE to the
     matching point, so the row always stays in step with the scroll. Reduced motion: a plain swipeable row. */
  var lastDrag = 0;
  function dragGuard() { return Date.now() - lastDrag < 350; }
  (function carousel() {
    var sec = $('#treatments'); if (!sec) return;
    var track = $('#car-track'), viewport = $('.car__viewport', sec), sticky = $('.car__sticky', sec);
    var slides = $$('.slide', track), dots = $$('.car__dot', sec), controls = $('.car__controls', sec);
    var prev = $('.car__prev', sec), next = $('.car__next', sec), toggle = $('.car__toggle', sec), tLabel = $('.car__toggle-label', sec);
    var bar = $('.car__bar span', sec), live = $('.car__status', sec);
    var pinned = !reduced && typeof requestAnimationFrame === 'function';
    var over = 0, offs = [], idx = -1, paused = reduced, lastInput = Date.now(), ticking = 0;
    controls.hidden = false;
    if (reduced) toggle.hidden = true;
    if (pinned) sec.classList.add('is-pinned');

    function stickTop() { return parseFloat(getComputedStyle(sticky).top) || 0; }
    function measure() {
      track.style.transform = '';
      var base = slides[0].offsetLeft, last = slides[slides.length - 1];
      var total = last.offsetLeft + last.offsetWidth - base;
      over = Math.max(0, total - viewport.clientWidth);
      offs = slides.map(function (s) { return Math.min(over, s.offsetLeft - base); });
      if (pinned) sec.style.height = Math.round(sticky.offsetHeight + over) + 'px';
      update();
    }
    function setActive(i, announce) {
      if (i === idx) return;
      idx = i;
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
      dots.forEach(function (d, n) { if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      prev.disabled = i === 0; next.disabled = i === slides.length - 1;
      if (announce) live.textContent = slides[i].getAttribute('aria-label');
    }
    function nearest(x) { var best = 0, bd = Infinity; offs.forEach(function (o, n) { var d = Math.abs(o - x); if (d < bd) { bd = d; best = n; } }); return best; }
    function progress() {
      if (!pinned) { var m = track.scrollWidth - track.clientWidth; return m > 0 ? track.scrollLeft / m : 0; }
      var r = sec.getBoundingClientRect();
      return over > 0 ? clamp((stickTop() - r.top) / over, 0, 1) : 0;
    }
    function update() {
      var p = progress();
      if (pinned) { var x = p * over; track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)'; setActive(nearest(x)); }
      else setActive(nearest(track.scrollLeft));
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    }
    function pageTopFor(i) { return window.scrollY + sec.getBoundingClientRect().top - stickTop() + offs[i]; }
    function go(i, user) {
      i = clamp(i, 0, slides.length - 1);
      if (user) lastInput = Date.now();
      if (pinned) window.scrollTo({ top: Math.round(pageTopFor(i)), behavior: reduced ? 'auto' : 'smooth' });
      else track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: 'auto' });
      setActive(i, true);
    }
    prev.addEventListener('click', function () { go(idx - 1, true); });
    next.addEventListener('click', function () { go(idx + 1, true); });
    dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n, true); }); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1, true); }
    });
    toggle.addEventListener('click', function () {
      paused = !paused;
      tLabel.textContent = paused ? 'Play' : 'Pause';
      toggle.setAttribute('aria-label', paused ? 'Play autoplay' : 'Pause autoplay');
      $('use', toggle).setAttribute('href', paused ? '#i-play' : '#i-pause');
    });

    if (pinned) {
      window.addEventListener('scroll', function () { if (!ticking) ticking = requestAnimationFrame(function () { ticking = 0; update(); }); }, { passive: true });
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, function () { lastInput = Date.now(); }, { passive: true }); });
      // Drag (mouse/pen) and horizontal swipe (touch; vertical pans stay native through touch-action: pan-y).
      var startX = 0, startY = 0, dragging = false, down = false;
      track.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        down = true; dragging = false; startX = e.clientX; startY = window.scrollY;
      });
      track.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - startX;
        if (!dragging && Math.abs(dx) > 6) { dragging = true; track.classList.add('is-dragging'); try { track.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
        if (dragging) window.scrollTo({ top: startY - dx, behavior: 'instant' });
      });
      var end = function () {
        if (!down) return; down = false;
        if (dragging) { lastDrag = Date.now(); track.classList.remove('is-dragging'); go(nearest(progress() * over), true); }
        dragging = false;
      };
      track.addEventListener('dragstart', function (e) { e.preventDefault(); }); // no native image drag-and-drop
      track.addEventListener('pointerup', end);
      track.addEventListener('pointercancel', end);
      track.addEventListener('lostpointercapture', end);
      // Slow autoplay: only while the strip is pinned on screen, the visitor has been idle for 4 s, and it is not paused.
      // It moves the page one slide forward; at the last slide it stops (no jump back up the page).
      setInterval(function () {
        if (paused || document.hidden || !sheet.hidden || Date.now() - lastInput < 4000) return;
        var r = sec.getBoundingClientRect(), st = stickTop();
        var engaged = r.top <= st + 2 && r.bottom >= window.innerHeight - 2;
        if (engaged && idx < slides.length - 1) go(idx + 1, false);
      }, 5200);
    } else {
      track.addEventListener('scroll', function () { if (!ticking) ticking = requestAnimationFrame(function () { ticking = 0; update(); }); }, { passive: true });
    }
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
  })();

  /* ---------- Booking widget (sends nothing) ---------- */
  var form = $('#booker'), steps = $$('.step', form), inds = $$('.steps__item', form), cur = 1;
  var daysWrap = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), branchIn = $('#b-branch'), waGo = $('#wa-go'), summary = $('#summary'), err = $('#b-err');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SESSION_END = [780, 1020, 1170];
  function buildDays() {
    var t = istNow(), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = MONTHS[dt.getUTCMonth()];
      var closed = i === 0 && t.mins >= SESSION_END[2];
      var label = DAY_NAMES[wd] + ', ' + dd + ' ' + mo + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '');
      html += '<label class="pick"><input type="radio" name="day" value="' + label + '" data-today="' + (i === 0) + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + '">' +
        '<span><span class="day__w">' + (i === 0 ? 'Today' : WD[wd]) + '</span><span class="day__d">' + dd + '</span><span class="day__m">' + mo + '</span></span></label>';
    }
    daysWrap.innerHTML = html;
  }
  buildDays();
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function sessionGuard() {
    var day = form.querySelector('input[name="day"]:checked'), t = istNow();
    var isToday = day && day.getAttribute('data-today') === 'true';
    $$('input[name="session"]', form).forEach(function (s, i) {
      s.disabled = !!(isToday && t.mins >= SESSION_END[i]);
      if (s.disabled && s.checked) s.checked = false;
    });
  }
  function digits() { var d = phoneIn.value.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; }
  function phoneOk() { return /^[6-9]\d{9}$/.test(digits()); }
  function nameOk() { return nameIn.value.trim().length >= 2; }
  function updateNext() {
    $('[data-step="1"] [data-next]', form).disabled = !val('treatment');
    $('[data-step="2"] [data-next]', form).disabled = !(val('day') && val('session'));
  }
  function message() {
    return 'Hello Dr Riyas Dental Clinic, I would like to book an appointment.\n' +
      'Branch: ' + branchIn.value + '\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Preferred day: ' + val('day') + '\n' +
      'Time: ' + val('session') + '\n' +
      'Name: ' + nameIn.value.trim() + '\n' +
      'Phone: ' + phoneIn.value.trim();
  }
  function updateFinal() {
    var ok = nameOk() && phoneOk();
    waGo.href = wa(message());
    waGo.setAttribute('aria-disabled', String(!ok));
    var rows = [['Branch', branchIn.value], ['Treatment', val('treatment')], ['Day', val('day')], ['Time', val('session')]];
    if (nameIn.value.trim()) rows.push(['Name', nameIn.value.trim()]);
    if (phoneIn.value.trim()) rows.push(['Phone', phoneIn.value.trim()]);
    summary.innerHTML = '<dl>' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';
  }
  function go(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); });
    anim($('.step.is-active', form), [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: EASE });
    if (n === 3) updateFinal();
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'day') sessionGuard(); updateNext(); if (cur === 3) updateFinal(); });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) go(Math.min(3, cur + 1));
    if (e.target.closest('[data-back]')) go(Math.max(1, cur - 1));
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  function validate() {
    var a = nameOk(), b = phoneOk();
    nameIn.setAttribute('aria-invalid', String(!a));
    phoneIn.setAttribute('aria-invalid', String(!b));
    err.hidden = a && b;
    return a && b;
  }
  [nameIn, phoneIn].forEach(function (inp) {
    inp.addEventListener('input', function () { if (!err.hidden) validate(); updateFinal(); });
  });
  waGo.addEventListener('click', function (e) {
    if (!validate()) { e.preventDefault(); (nameOk() ? phoneIn : nameIn).focus(); }
  });
  function bookTreatment(value) {
    var r = form.querySelector('input[name="treatment"][value="' + value.replace(/"/g, '\\"') + '"]');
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
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: EASE });
      if (!greeted) { greeted = true; bot('Hello, I am the clinic assistant for Dr. Riyas Multispeciality Dental Clinic, Edappally. Ask me about timings, the address, treatments, branches or how to book.', true); }
      setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 60);
    } else chatFab.focus({ preventScroll: true });
  }
  chatFab.addEventListener('click', function () { setChat(chatPanel.hidden); });
  chatX.addEventListener('click', function () { setChat(false); });
  var chatRoot = $('#chat');
  // Tuck the chat bubble away, at every width, wherever it would sit on something a visitor needs to see or tap:
  // the hero cards (their clinic photo), the signature strip (its arrows), the whole booking section (How to book
  // links and the form), the Visit section (address, hours table and branch phone links; it has its own Maps and
  // Call buttons) and the footer text.
  var tuck = {};
  var onTuck = function (es) {
    es.forEach(function (en) { tuck[en.target.id] = en.isIntersecting; });
    chatRoot.classList.toggle('is-tucked', Object.keys(tuck).some(function (k) { return tuck[k]; }));
  };
  var tuckIo = new IntersectionObserver(onTuck, { rootMargin: '-15% 0px -15% 0px' });
  ['stack', 'treatments', 'book', 'visit'].forEach(function (id) { tuckIo.observe(document.getElementById(id)); });
  new IntersectionObserver(onTuck, { threshold: 0 }).observe($('#site-footer'));
  function add(cls, html) {
    var el = document.createElement('div');
    el.className = 'msg ' + cls; el.innerHTML = html;
    log.appendChild(el); log.scrollTop = log.scrollHeight;
    anim(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE });
    return el;
  }
  function bot(html, instant) {
    if (instant || reduced) { add('msg--bot', html); return; }
    var typing = add('msg--bot msg--typing', '<i></i><i></i><i></i>');
    typing.setAttribute('aria-label', 'Typing');
    setTimeout(function () { typing.remove(); add('msg--bot', html); }, 600);
  }
  var waLink = function (t, label) { return '<a href="' + wa(t) + '" target="_blank" rel="noopener">' + (label || 'WhatsApp the front desk') + '</a>'; };
  var tel = '<a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>';
  var RULES = [
    { k: /(pain|ache|aching|swell|bleed|emergenc|urgent|hurt|broken|injur)/, a: function () { return 'I cannot advise on symptoms here. Please call the clinic on ' + tel + ' or ' + waLink('Hello Dr Riyas Dental Clinic, I need help with a dental problem.') + ' so the team can help you quickly.'; } },
    { k: /(price|cost|fee|charge|rate|how much|insurance|package)/, a: function () { return 'Fees are not listed on this page. The front desk can help on ' + tel + ', or ' + waLink('Hello Dr Riyas Dental Clinic, I have a question about treatment fees.', 'ask on WhatsApp') + '.'; } },
    { k: /(implant|missing tooth|missing teeth)/, a: function () { return 'Yes. Dental implants are a signature treatment: the clinic calls itself an International Implant and Smile Design Centre. ' + waLink('Hello Dr Riyas Dental Clinic, I would like to ask about dental implants.', 'Ask about implants on WhatsApp') + '.'; } },
    { k: /(aligner|invisalign|brace|straight|crooked|orthodont)/, a: function () { return 'The clinic offers clear aligners and orthodontic treatment with ceramic or metal braces. Its own poster describes it as an Invisalign provider.'; } },
    { k: /(smile|veneer|whiten|cosmetic|aesthetic)/, a: function () { return 'Smile designing (veneers, bonding and whitening planned as one look) is a signature treatment, and in-clinic tooth whitening is offered too.'; } },
    { k: /(kid|child|children|baby|son|daughter|paediatric|pediatric)/, a: function () { return 'Yes, pediatric dentistry is offered: gentle check-ups and treatment planned for children.'; } },
    { k: /(root canal|rct)/, a: function () { return 'Root canal treatment is offered. It clears infected nerve tissue so you can keep the tooth.'; } },
    { k: /(laser|gum|flap|periodont)/, a: function () { return 'The clinic offers laser dentistry and flap surgery for advanced gum problems, as well as scaling and cleaning.'; } },
    { k: /(extract|wisdom|surgery|remove a tooth)/, a: function () { return 'Oral surgery is offered, including extractions and impacted wisdom teeth.'; } },
    { k: /(clean|scaling|tartar|stain)/, a: function () { return 'Scaling and cleaning removes tartar and surface stains. You can pick "General consultation and scaling" in the booking form.'; } },
    { k: /(denture|crown|bridge|cap)/, a: function () { return 'Crowns, bridges and complete or partial dentures are all offered.'; } },
    { k: /(filling|cavity|decay)/, a: function () { return 'Tooth coloured fillings (restorations) are offered for cavities.'; } },
    { k: /(tourism|tourist|abroad|airport|hotel|travel|visiting kochi)/, a: function () { return 'Visiting Kochi? The clinic offers complimentary airport and hotel pick-up and drop at appointment times, a treatment plan for your stay, a care coordinator and structured aftercare. ' + waLink('Hello Dr Riyas Dental Clinic, I am planning to visit Kochi for dental treatment.', 'Plan on WhatsApp') + '.'; } },
    { k: /(time|timing|hour|open|close|when|today|sunday|saturday|morning|evening)/, a: function () { var s = status(); return 'The clinic is open every day, 10:00 AM to 8:00 PM.<br><strong>Right now:</strong> ' + s.text + ' (India time).'; } },
    { k: /(branch|thoppumpady|aluva|marampally|perumbavoor|other location)/, a: function () { return 'Besides Edappally there are branches in Thoppumpady (RRR Shopping Complex, Odampally Road, phone <a href="tel:+916238718032">+91 62387 18032</a>), Aluva (Marampally) and Perumbavoor.'; } },
    { k: /(where|address|location|direction|map|reach|find|edappally|futureace)/, a: function () { return 'The Edappally clinic is at ' + ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>'; } },
    { k: /(book|appointment|slot|visit|schedule)/, a: function () { return 'Use the <a href="#book" data-chat-book>three-step booking</a> on this page: pick a treatment, a day and a time, then WhatsApp opens with your request written out. You can also call ' + tel + '.'; } },
    { k: /(phone|call|number|contact|email|mail|whatsapp)/, a: function () { return 'Phone and WhatsApp: ' + tel + '. Email: <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.'; } },
    { k: /(treatment|service|offer|procedure|what do you)/, a: function () { return 'Treatments listed by the clinic:<ul><li>Dental implants</li><li>Laser dentistry</li><li>Smile designing</li><li>Clear aligners</li><li>Orthodontic treatment</li><li>Tooth whitening</li><li>Root canal treatment</li><li>Crowns and bridges</li><li>Flap surgery</li><li>Oral surgery</li><li>Scaling and cleaning</li><li>Fillings</li><li>Pediatric dentistry</li><li>Dentures</li></ul>'; } },
    { k: /(doctor|dentist|who|riyas|team|staff)/, a: function () { return 'The clinic is Dr. Riyas Multispeciality Dental Clinic, established in August 2016. The front desk can tell you who will see you for your treatment.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! How can I help? You can ask about timings, the address, treatments or how to book.'; } },
    { k: /(thank|thanks)/, a: function () { return 'You are welcome. ' + waLink('Hello Dr Riyas Dental Clinic, I would like to book an appointment.', 'Tap here to WhatsApp the clinic') + ' whenever you are ready.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return 'I will leave that one to the front desk. ' + waLink('Hello Dr Riyas Dental Clinic, ' + q, 'Ask them on WhatsApp') + ' or call ' + tel + '.';
  }
  function askQ(q) { q = q.trim(); if (!q) return; add('msg--user', esc(q)); bot(answer(q)); }
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); askQ(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { askQ(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { if (e.target.closest('[data-chat-book]') && window.matchMedia('(max-width: 899px)').matches) setChat(false); });
})();
