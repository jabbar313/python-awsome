/* Vettickattil Dental Clinic, concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';
  var WA = '918281970848';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // run in the scroll frame itself, right after the strips move and before the frame is drawn (reveals, tile opener, chat)
  var afterPaint = [];
  function runAfterPaint() { afterPaint.forEach(function (f) { f(); }); }

  /* ---------- banner height -> header offset ---------- */
  var bar = $('.preview-bar');
  function setBh() { document.documentElement.style.setProperty('--bh', bar.offsetHeight + 'px'); }
  setBh();
  window.addEventListener('resize', setBh);

  /* ---------- sticky header state + current section ---------- */
  var header = $('#site-header');
  var navLinks = $$('.nav a');
  function onScroll() {
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if ('IntersectionObserver' in window) {
    var secIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['treatments', 'clinic', 'doctors', 'book', 'visit'].forEach(function (id) { var el = document.getElementById(id); if (el) secIo.observe(el); });
  }

  /* ---------- hours + live status (Asia/Kolkata) ---------- */
  // From the clinic's website: Monday to Saturday 9:00 AM to 1:00 PM and 3:00 PM to 8:00 PM; Sunday holiday.
  var SESSIONS = [[540, 780], [900, 1200]];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function nowIST() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { day: wd, min: (+o.hour % 24) * 60 + (+o.minute), y: +o.year, m: +o.month, d: +o.day };
  }
  function fmt(min) { var h = Math.floor(min / 60), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ' ' + ap; }
  function status() {
    var n = nowIST();
    var open = n.day !== 0;
    if (open) {
      for (var i = 0; i < SESSIONS.length; i++) {
        var s = SESSIONS[i];
        if (n.min >= s[0] && n.min < s[1]) return { open: true, text: 'Open now, until ' + fmt(s[1]) };
        if (n.min < s[0]) return { open: false, text: (i === 1 ? 'Closed for lunch, opens ' : 'Closed now, opens ') + fmt(s[0]) };
      }
    }
    var next = (n.day + 1) % 7; if (next === 0) next = 1;
    var label = next === (n.day + 1) % 7 ? 'tomorrow' : DAYS[next];
    return { open: false, text: 'Closed now, opens ' + label + ' 9 AM' };
  }
  function paintStatus() {
    var st = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', st.open);
      el.classList.toggle('is-closed', !st.open);
      $('.status__txt', el).textContent = st.text;
    });
    var today = nowIST().day;
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === today); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- reveals (Web Animations; content is visible by default, never hidden in CSS) ---------- */
  function rise(el, delay, dist, dur) {
    if (reduce || !el.animate) return;
    return el.animate([{ opacity: 0, transform: 'translateY(' + (dist || 26) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: dur || 800, delay: delay || 0, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' });
  }
  // hero entrance
  var heroAnims = [];
  if (!reduce && document.body.animate) {
    $$('[data-hero]').forEach(function (el, i) { heroAnims.push(rise(el, 80 + i * 110, 22, 900)); });
    $$('.ctile').forEach(function (el, i) {
      heroAnims.push(el.animate([{ opacity: 0, transform: 'translateY(30px) scale(.96)' }, { opacity: 1, transform: 'none' }],
        { duration: 1100, delay: 220 + i * 160, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' }));
    });
  }
  // Sections below the fold at load rise in as they arrive. The check runs in the scroll frame itself, before it is drawn,
  // once an element is within 24 px of the bottom of the screen, so the rise has hidden it before any of it can be seen
  // (a late trigger shows it at full opacity first, then blinks it out). Anything on screen at load just stays shown.
  var pendingReveals = [];
  if (!reduce && document.body.animate) {
    var belowFold = function (el) { return el.getBoundingClientRect().top > window.innerHeight; };
    $$('.bento, .steps, .docs').forEach(function (g) { if (belowFold(g)) pendingReveals.push(g); });
    $$('[data-reveal]').forEach(function (el) { if (!el.closest('.bento, .steps, .docs') && belowFold(el)) pendingReveals.push(el); });
    $$('.sec-head, .approach__head').forEach(function (el) { if (belowFold(el)) pendingReveals.push(el); });
    afterPaint.push(function () {
      if (!pendingReveals.length) return;
      var lim = window.innerHeight + 24;
      var due = pendingReveals.filter(function (el) { return el.getBoundingClientRect().top < lim; }); // all reads, then all writes
      if (!due.length) return;
      pendingReveals = pendingReveals.filter(function (el) { return due.indexOf(el) < 0; });
      due.forEach(function (el) {
        if (el.matches('.bento, .steps, .docs')) $$('[data-reveal]', el).forEach(function (c, i) { rise(c, i * 120, 28, 850); });
        else rise(el, 0, 26, 850);
      });
    });
  }
  // safety net (2.6 s): the hero must be fully shown even if the tab was throttled mid-entrance
  setTimeout(function () { heroAnims.forEach(function (a) { try { a.finish(); } catch (err) { /* already done */ } }); }, 2600);

  /* ---------- hero collage parallax ---------- */
  var tiles = $$('[data-par]');
  if (!reduce && tiles.length && window.matchMedia('(min-width: 721px)').matches) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 900);
        tiles.forEach(function (t) { t.style.translate = '0 ' + (y * parseFloat(t.getAttribute('data-par'))).toFixed(1) + 'px'; });
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- STD-29DEC: scroll-linked horizontal strips ----------
     Every row of side-by-side items (treatments, clinic photos, steps, doctors) is a strip. With motion allowed, the strip
     pins (sticky) and the page scroll slides it sideways with translate3d: scrolling down moves it on, scrolling up moves
     it back. One passive, rAF-throttled scroll listener drives all of them; the wheel is never intercepted. A sideways
     drag or swipe on the strip is turned into page scroll, and Prev/Next scroll the page to the next item, so everything
     stays in step. Reduced motion: a plain swipeable row, no pin. JS off: the original grids. */
  var strips = {}, stripList = [];
  var mbarEl = $('.mbar');
  function topInset() { return bar.offsetHeight + header.offsetHeight; }
  function botInset() { return mbarEl && getComputedStyle(mbarEl).display !== 'none' ? mbarEl.offsetHeight : 0; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function makeStrip(run) {
    var sec = run.closest('section'), pin = $('.hs__pin', run), view = $('.hs__view', run), track = $('.hs__track', run);
    var prevB = $('[data-hs-prev]', run), nextB = $('[data-hs-next]', run), nowEl = $('.hs__now', run), totEl = $('.hs__tot', run), barEl = $('.hs__bar span', run);
    var motion = !reduce && typeof requestAnimationFrame === 'function';
    var travel = 0, x = 0, stick = 0, ph = 0;
    sec.classList.add(motion ? 'hs--strip' : 'hs--row');
    function items() { return Array.prototype.filter.call(track.children, function (el) { return !el.hidden; }); }
    function padL() { var f = items()[0]; return f ? f.offsetLeft : 0; }
    function maxX() { return motion ? travel : view.scrollWidth - view.clientWidth; }
    function posX() { return motion ? x : view.scrollLeft; }
    // the current item is the first one still at least half in view: an item counts as passed once its centre has slid
    // out on the left, so the counter never reads "01" while tile 1 is mostly gone (Prev/Next step from the same index)
    function current() {
      var list = items(); if (posX() >= maxX() - 4) return list.length - 1;
      var at = posX() + padL(), i = 0;
      list.forEach(function (el, k) { if (el.offsetLeft + el.offsetWidth / 2 < at) i = k + 1; });
      return Math.min(i, list.length - 1);
    }
    function paintCtrl() {
      var list = items(), n = list.length, m = maxX();
      var seen = m > 0 ? (posX() + view.clientWidth) / (m + view.clientWidth) : 1;
      if (nowEl) nowEl.textContent = ('0' + (current() + 1)).slice(-2);
      if (totEl) totEl.textContent = ('0' + n).slice(-2);
      if (barEl) barEl.style.transform = 'scaleX(' + clamp(seen, 0, 1).toFixed(4) + ')';
      if (prevB) prevB.disabled = posX() <= 4;
      if (nextB) nextB.disabled = posX() >= m - 4;
    }
    function itemX(i) { var el = items()[i]; return el ? clamp(el.offsetLeft - padL(), 0, maxX()) : 0; }
    function runTop() { return window.pageYOffset + run.getBoundingClientRect().top; }
    function go(i, instant) {
      i = clamp(i, 0, items().length - 1);
      if (motion) window.scrollTo({ top: runTop() - stick + itemX(i), behavior: instant ? 'instant' : 'smooth' });
      else view.scrollTo({ left: itemX(i), behavior: 'auto' });
    }
    if (prevB) prevB.addEventListener('click', function () { go(current() - 1); });
    if (nextB) nextB.addEventListener('click', function () { go(current() + 1); });
    function paint() {
      if (!motion) { paintCtrl(); return; }
      var p = travel ? clamp((stick - run.getBoundingClientRect().top) / travel, 0, 1) : 0;
      x = p * travel;
      track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px, 0, 0)';
      paintCtrl();
    }
    function measure() {
      if (motion) {
        travel = Math.max(0, Math.round(track.offsetWidth - view.clientWidth));
        var avail = window.innerHeight - topInset() - botInset();
        ph = pin.offsetHeight;
        if (ph <= avail) stick = topInset() + Math.round((avail - ph) / 2); // fits: centre it in the space under the header
        else {
          // taller than that space (phones): the top of the layer slides under the header. Show it from the first block
          // that fits whole with everything below it (the lede, the filter chips, or the strip itself), 8 px under the
          // header, so no line is cut in half and an item (a doctor's face) is never under the header. If not even the
          // strip fits, its top still lines up under the header.
          var pt = pin.getBoundingClientRect().top, from = 0;
          $$('.sec-head > *, .approach__head > *, .chips, .hs__view', pin).some(function (b) {
            if (!b.offsetHeight) return false;
            from = Math.round(b.getBoundingClientRect().top - pt);
            return ph - from + 8 <= avail;
          });
          stick = topInset() + 8 - from;
        }
        pin.style.top = stick + 'px';
        run.style.height = (ph + travel) + 'px';
      }
      paint();
    }
    if (motion) {
      // sideways drag (mouse) or swipe (touch) on the strip becomes page scroll: 1 px sideways = 1 px of strip travel
      var drag = null, dragged = false;
      view.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        drag = { x: e.clientX, y: e.clientY, sy: window.pageYOffset, on: false }; dragged = false;
      }, { passive: true });
      window.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.on) {
          if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag.on = dragged = true; view.classList.add('is-dragging'); }
          else if (Math.abs(dy) > 8) { drag = null; return; }
          else return;
        }
        window.scrollTo({ top: drag.sy - dx, behavior: 'instant' });
      }, { passive: true });
      var endDrag = function () { if (drag) view.classList.remove('is-dragging'); drag = null; };
      window.addEventListener('pointerup', endDrag, { passive: true });
      window.addEventListener('pointercancel', endDrag, { passive: true });
      view.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
      // keyboard: tabbing onto an item that sits off to the side scrolls the page to where it is in view
      track.addEventListener('focusin', function (e) {
        var el = e.target.closest('.hs__track > *'); if (!el) return;
        view.scrollLeft = 0;
        var r = el.getBoundingClientRect();
        if (r.left < 0 || r.right > view.clientWidth) go(items().indexOf(el), true);
      });
      // items off to the side sit behind the clip, where lazy-loading would fetch them only as they slide in
      if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          $$('img', track).forEach(function (im) { im.loading = 'eager'; });
          near.disconnect();
        }, { rootMargin: '150% 0px' });
        near.observe(run);
      }
    } else {
      var rraf = 0;
      view.addEventListener('scroll', function () { if (!rraf) rraf = requestAnimationFrame(function () { rraf = 0; paintCtrl(); }); }, { passive: true });
    }
    // true while the layer is stuck under the header
    function pinned() { if (!motion) return false; var t = run.getBoundingClientRect().top; return t <= stick + 1 && t + ph + travel >= stick + ph - 1; }
    var api = { paint: paint, measure: measure, pinned: pinned, reset: function () { measure(); if (motion) { if (run.getBoundingClientRect().top < stick) go(0, true); } else view.scrollLeft = 0; paintCtrl(); } };
    measure();
    return api;
  }
  $$('[data-strip]').forEach(function (run) { var s = makeStrip(run); strips[run.getAttribute('data-strip')] = s; stripList.push(s); });

  // the promise band drifts sideways with the page scroll (two aria-hidden copies keep the row filled)
  var band = $('.strip'), bandIn = band && $('.strip__in', band), bandW = 0;
  if (band && !reduce) {
    var orig = $$('p', bandIn);
    for (var cpy = 0; cpy < 2; cpy++) orig.forEach(function (p) { var k = p.cloneNode(true); k.setAttribute('aria-hidden', 'true'); bandIn.appendChild(k); });
    band.classList.add('strip--drift');
  }
  function bandMeasure() { if (band && !reduce) bandW = bandIn.scrollWidth / 3; }
  function bandPaint() {
    if (!band || reduce) return;
    var r = band.getBoundingClientRect(), p = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height), 0, 1);
    bandIn.style.transform = 'translate3d(' + (-p * bandW * 0.7).toFixed(1) + 'px, 0, 0)';
  }
  bandMeasure(); bandPaint();

  var hsRaf = 0;
  window.addEventListener('scroll', function () {
    if (hsRaf) return;
    hsRaf = requestAnimationFrame(function () { hsRaf = 0; stripList.forEach(function (s) { s.paint(); }); bandPaint(); runAfterPaint(); });
  }, { passive: true });
  // the banner can change height once the web fonts load (3 lines become 2 at 412 px), so --bh is refreshed first
  function remeasure() { setBh(); stripList.forEach(function (s) { s.measure(); }); bandMeasure(); bandPaint(); runAfterPaint(); }
  window.addEventListener('resize', function () { requestAnimationFrame(remeasure); });
  window.addEventListener('load', remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);

  /* ---------- treatment filter ---------- */
  var chips = $('.chips');
  chips.hidden = false;
  if (strips.treatments) strips.treatments.measure();
  var cards = $$('.tx-card');
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    var f = b.getAttribute('data-filter');
    $$('.chip', chips).forEach(function (c) { var on = c === b; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
    var shown = 0;
    cards.forEach(function (c) {
      var vis = f === 'all' || c.getAttribute('data-cat') === f;
      c.hidden = !vis;
      c.classList.toggle('tx-card--feature', vis && f === 'all' && (c.dataset.id === 'implants' || c.dataset.id === 'ortho'));
      if (vis && !c.classList.contains('is-waiting')) rise(c, shown++ * 90, 18, 600);
    });
    if (strips.treatments) strips.treatments.reset();
    runAfterPaint();
  });

  /* ---------- STD-29DEC: treatment tiles, slow opener ----------
     Each tile still below the fold at load opens once as it comes into view (down the page, or sliding in from the side
     in the strip): it rises gently, a soft curtain lifts off its 3D picture, then the number, title and one-line
     explanation fade in. Tiles that enter together open one after another (150 ms apart). Reduced motion: none.
     The opener starts in the strips' own scroll frame, before that frame is drawn, as soon as a waiting tile is within
     24 px of the bottom of the screen or 40 px of its right edge. So the rise has hidden a tile before any of it can be
     seen: no tile ever shows at full opacity and then blinks out. Nothing is hidden in CSS. */
  if (!reduce && document.body.animate) {
    var OPEN_EASE = 'cubic-bezier(.22,1,.36,1)', nextSlot = 0;
    var waitingTiles = cards.filter(function (c) { return c.getBoundingClientRect().top > window.innerHeight; });
    waitingTiles.forEach(function (c) { c.classList.add('is-waiting'); });
    var openTile = function (c, now) {
      var start = Math.max(now, nextSlot), d = Math.round(start - now);
      nextSlot = start + 150;
      c.style.setProperty('--tile-delay', (d + 140) + 'ms');
      c.classList.remove('is-waiting');
      c.classList.add('is-opening');
      c.animate([{ opacity: 0, transform: 'translateY(42px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: d, easing: OPEN_EASE, fill: 'backwards' });
      $$('.tx-card__num, .tx-card__title, .tx-card__sum, .tx-card__go', c).forEach(function (t, k) {
        t.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 720, delay: d + 560 + k * 80, easing: OPEN_EASE, fill: 'backwards' });
      });
      setTimeout(function () { c.classList.remove('is-opening'); c.classList.add('is-open'); }, d + 1700);
    };
    var checkTiles = function () {
      if (!waitingTiles.length) return;
      var vh = window.innerHeight, vw = window.innerWidth;
      // read every position first, then start the openers together on one clock, so they sit exactly 150 ms apart
      var due = waitingTiles.filter(function (c) {
        if (c.hidden) return false;
        var r = c.getBoundingClientRect();
        return r.width && r.top < vh + 24 && r.bottom > -24 && r.left < vw + 40 && r.right > -40;
      });
      if (!due.length) return;
      var now = performance.now();
      waitingTiles = waitingTiles.filter(function (c) { return due.indexOf(c) < 0; });
      due.forEach(function (c) { openTile(c, now); });
    };
    afterPaint.push(checkTiles);
  }

  /* ---------- treatment side sheet ---------- */
  var DOCS = {
    biju: { n: 'Dr. Biju Philip', r: 'MDS, PGCOI · Periodontist & Oral Implantologist', img: 'assets/img/dr-biju' },
    susha: { n: 'Dr. Susha Miriam Biju', r: 'MDS · Orthodontist', img: 'assets/img/dr-susha' }
  };
  var sheet = $('#sheet'), lastFocus = null, current = null;
  cards.forEach(function (c) {
    c.setAttribute('tabindex', '0');
    c.setAttribute('role', 'button');
    c.setAttribute('aria-haspopup', 'dialog');
    c.setAttribute('aria-label', $('.tx-card__title', c).textContent + ', read more');
    c.addEventListener('click', function () { openSheet(c); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSheet(c); } });
  });
  function openSheet(c) {
    current = c; lastFocus = document.activeElement;
    $('#sheet-num').textContent = $('.tx-card__num', c).textContent + ' / 10';
    $('#sheet-title').textContent = $('.tx-card__title', c).textContent;
    $('#sheet-body').innerHTML = '<p class="sheet__lede">' + $('.tx-card__sum', c).innerHTML + '</p>' + $('.tx-card__more', c).innerHTML;
    var d = DOCS[c.getAttribute('data-doc')], docEl = $('#sheet-docs');
    if (d) {
      docEl.innerHTML = '<div class="sheet-doc"><picture><source srcset="' + d.img + '.webp" type="image/webp"><img src="' + d.img + '.jpg" width="600" height="738" alt="Vettickattil Dental Clinic\'s own photo: ' + d.n + '"></picture><div><p class="sheet-doc__k">Who sees it</p><p class="sheet-doc__n">' + d.n + '</p><p class="sheet-doc__r">' + d.r + '</p></div></div>';
    } else {
      var note = $('.tx-card__doc', c);
      docEl.innerHTML = '<p class="sheet-doc sheet-doc--plain">' + (note ? note.textContent : '') + '</p>';
    }
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    var panel = $('.sheet__panel', sheet);
    if (!reduce && panel.animate) {
      panel.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,.8,.24,1)' });
      $('.sheet__backdrop', sheet).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360 });
    }
    $('.sheet__close', sheet).focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    $$('.sheet__panel, .sheet__backdrop', sheet).forEach(function (el) { if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); });
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  sheet.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
  sheet.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = $$('button, a[href]', sheet); var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  $('#sheet-book').addEventListener('click', function () {
    var val = current && current.getAttribute('data-book');
    closeSheet();
    var input = $$('input[name="treatment"]').filter(function (i) { return i.value === val; })[0];
    if (input) { input.checked = true; syncNext(); goStep(2); }
    document.getElementById('book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- gallery lightbox ---------- */
  var lb = $('#lightbox'), shots = $$('.shot'), lbI = 0;
  function lbShow(i) {
    lbI = (i + shots.length) % shots.length;
    var s = shots[lbI], img = $('img', s), src = img.currentSrc || img.src, big = $('.lightbox__img', lb);
    // the big picture is made on first open, so the closed dialog never holds an empty <img> (naturalWidth 0)
    if (!big) { big = document.createElement('img'); big.className = 'lightbox__img'; big.decoding = 'async'; $('.lightbox__fig', lb).insertBefore(big, $('#lb-cap')); }
    big.src = src; big.alt = img.alt; big.width = img.naturalWidth || +img.getAttribute('width'); big.height = img.naturalHeight || +img.getAttribute('height');
    $('#lb-cap').textContent = $('figcaption', s).textContent;
    $('#lb-count').textContent = (lbI + 1) + ' / ' + shots.length;
  }
  if (lb && lb.showModal) {
    shots.forEach(function (s, i) {
      $('.shot__link', s).addEventListener('click', function (e) { e.preventDefault(); lbShow(i); lb.showModal(); $('[data-lb="close"]', lb).focus(); });
    });
    lb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lb]');
      if (b) { var a = b.getAttribute('data-lb'); if (a === 'close') lb.close(); else lbShow(lbI + (a === 'next' ? 1 : -1)); return; }
      if (e.target === lb) lb.close();
    });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') lbShow(lbI + 1);
      if (e.key === 'ArrowLeft') lbShow(lbI - 1);
    });
    lb.addEventListener('close', function () { var l = $('.shot__link', shots[lbI]); if (l) l.focus({ preventScroll: true }); });
  }

  /* ---------- booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), steps = $$('.step', form), dots = $$('.booker__steps li', form);
  function goStep(n) {
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    dots.forEach(function (d, i) { d.classList.toggle('is-on', i < n); });
    var act = steps[n - 1];
    if (!reduce && act.animate) act.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,.8,.24,1)' });
    buildLink();
  }
  // days: the next 14 days from today in Kolkata, Sundays disabled
  var daysEl = $('#days'), n0 = nowIST();
  daysEl.innerHTML = '';
  var base = new Date(Date.UTC(n0.y, n0.m - 1, n0.d));
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (var k = 0; k < 14; k++) {
    var dt = new Date(base.getTime() + k * 864e5), wd = dt.getUTCDay();
    var past = k === 0 && n0.min >= SESSIONS[1][1] - 30;
    var label = DAYS[wd] + ' ' + dt.getUTCDate() + ' ' + MON[dt.getUTCMonth()];
    var lab = document.createElement('label'); lab.className = 'day';
    lab.innerHTML = '<input type="radio" name="day" value="' + label + '"' + (wd === 0 || past ? ' disabled' : '') + '><span>' + (k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : DAYS[wd].slice(0, 3)) + '<b>' + dt.getUTCDate() + '</b>' + (wd === 0 ? 'Closed' : MON[dt.getUTCMonth()]) + '</span>';
    daysEl.appendChild(lab);
  }
  function val(name) { var i = $('input[name="' + name + '"]:checked', form); return i ? i.value : ''; }
  function syncNext() {
    $('[data-step="1"] [data-next]', form).disabled = !val('treatment');
    $('[data-step="2"] [data-next]', form).disabled = !(val('day') && val('session'));
  }
  function buildLink() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var lines = ['Hello Vettickattil Dental Clinic, I would like to book an appointment.',
      'Treatment: ' + (val('treatment') || 'Not chosen'),
      'Day: ' + (val('day') || 'Not chosen'),
      'Session: ' + (val('session') || 'Not chosen'),
      'Name: ' + (name || 'Not given'),
      'Phone: ' + (phone || 'Not given')];
    $('#wa-go').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    $('#b-summary').textContent = val('treatment') ? val('treatment') + '\n' + val('day') + ', ' + (val('session') || '') : '';
  }
  form.addEventListener('change', function () { syncNext(); buildLink(); });
  form.addEventListener('input', buildLink);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('click', function (e) {
    var cur = +$('.step.is-active', form).getAttribute('data-step');
    if (e.target.closest('[data-next]')) goStep(Math.min(3, cur + 1));
    if (e.target.closest('[data-back]')) goStep(Math.max(1, cur - 1));
  });
  syncNext(); buildLink();

  /* ---------- AI receptionist demo (scripted, no network) ---------- */
  var fab = $('#chat-fab'), panel = $('#chat-panel'), log = $('#chat-log'), chatEl = $('#chat');
  fab.hidden = false;
  var FALLBACK = "I'll pass this to the front desk, or tap WhatsApp to ask the clinic directly: wa.me/" + WA;
  var KB = [
    [/(timing|hour|open|close|when|sunday|saturday|lunch|time)/, 'The clinic is open Monday to Saturday, 9:00 AM to 1:00 PM and 3:00 PM to 8:00 PM. Sunday is a holiday.\nTimings are from the clinic\'s website, so please call 0484 222 0848 to confirm.'],
    [/(where|address|location|direction|map|reach|find|kappalandimukku|mattancherry)/, 'Vettickattil Dental Clinic, Moulana Azad Rd, Panayapilly East, Kappalandimukku, Mattancherry, Kochi, Kerala 682002.\nThe Visit section has a Google Maps link and a photo of the building.'],
    [/(airport|abroad|holiday|travel|tourist|visitor|kerala)/, 'The clinic is about an hour\'s drive from Kochi International Airport. For dental holidays, treatment steps are planned and kept to a minimum number, and a personal assistant co-ordinates your visits.'],
    [/(implant|missing tooth|missing teeth|denture|titanium)/, 'Yes. Dental implants are seen by Dr. Biju Philip (MDS, PGCOI), a postgraduate in oral implantology from Manipal University. Typical steps: the implant is placed in the jaw bone, a temporary prosthesis goes over it, and after 3 months the permanent prosthesis is fixed.'],
    [/(depigment|dark gum|black gum)/, 'The clinic offers gum depigmentation using laser, seen by Dr. Biju Philip, Periodontist.'],
    [/(gum|bleed|laser|periodont|gingiv|scaling|cleaning|bad breath)/, 'Gum treatments and laser therapy are led by Dr. Biju Philip, Periodontist. Treatments include scaling and root planing, flap surgery, periodontal regeneration and laser biostimulation.'],
    [/(brace|ortho|aligner|crooked|straight|bracket|jaw)/, 'Orthodontics is seen by Dr. Susha Miriam Biju (MDS, Orthodontist), full time in the clinic. Age is not a barrier: children and adults are treated, with options including ceramic and self ligating brackets, clear aligners and lingual appliances.'],
    [/(child|kid|son|daughter|pediatric|paediatric|baby)/, 'Pediatric dentistry and early orthodontic care for children are among Dr. Susha Miriam Biju\'s specialities.'],
    [/(root canal|rct|endo|decay|cavity|toothache|sensitiv)/, 'Root canal therapy (endodontics) is among Dr. Biju Philip\'s specialities.'],
    [/(whiten|white|stain|yellow)/, 'Tooth whitening is among Dr. Susha Miriam Biju\'s specialities. The front desk can tell you whether it suits your teeth.'],
    [/(ceramic|crown|cap|metal free)/, 'Metal free ceramics are among Dr. Biju Philip\'s specialities, and the clinic has an integrated dental laboratory.'],
    [/(x-?ray|xray|opg|rvg|scan|imaging)/, 'The clinic has digital dental imaging in house: OPG (orthopantomogram) and RVG (radiovisiography).'],
    [/(doctor|dentist|who|specialist|biju|susha|team)/, 'The panel of doctors:\nDr. Biju Philip, MDS, PGCOI, Periodontist & Oral Implantologist.\nDr. Susha Miriam Biju, MDS, Orthodontist.'],
    [/(book|appointment|slot|visit|consult)/, 'You can book in three taps in the Book section, and it opens WhatsApp with your details filled in. Patients are requested to fix an appointment to avoid inconvenience.'],
    [/(phone|call|number|contact|whatsapp|mobile)/, 'Clinic phone: 0484 222 0848\nMobile and WhatsApp: 82819 70848\nEmail: vettickattildentalclinic@gmail.com'],
    [/(email|mail)/, 'Email the clinic at vettickattildentalclinic@gmail.com.'],
    [/(since|establish|old|year|history)/, 'Vettickattil Dental Clinic was established in 1994.'],
    [/^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, 'Hello! Ask me about timings, location, treatments or the doctors.']
  ];
  function answer(q) {
    var t = q.toLowerCase();
    if (/(cost|fee|charge|how much|rate|expensive|afford|discount|offer)/.test(t)) return FALLBACK;
    for (var i = 0; i < KB.length; i++) if (KB[i][0].test(t)) return KB[i][1];
    return FALLBACK;
  }
  function add(text, who) {
    var m = document.createElement('div'); m.className = 'msg msg--' + who; m.textContent = text;
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  function ask(q) {
    if (!q) return;
    add(q, 'me');
    var typing = add('Typing...', 'bot'); typing.classList.add('msg--typing');
    setTimeout(function () { typing.classList.remove('msg--typing'); typing.textContent = answer(q); log.scrollTop = log.scrollHeight; }, reduce ? 150 : 650);
  }
  function openChat() {
    panel.hidden = false; fab.hidden = true; fab.setAttribute('aria-expanded', 'true');
    if (!log.children.length) add('Hello, I can answer questions about Vettickattil Dental Clinic: timings, location, treatments and doctors.', 'bot');
    if (!reduce && panel.animate) panel.animate([{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,.8,.24,1)' });
    $('#chat-in').focus();
  }
  function closeChat() { panel.hidden = true; fab.hidden = false; fab.setAttribute('aria-expanded', 'false'); fab.focus({ preventScroll: true }); }
  fab.addEventListener('click', openChat);
  $('#chat-x').addEventListener('click', closeChat);
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); var i = $('#chat-in'); ask(i.value.trim()); i.value = ''; });
  $('#chat-quick').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) ask(b.getAttribute('data-q')); });
  // keep the bubble out of the way on the first screen and while the booking form is on screen (small screens)
  var small = window.matchMedia('(max-width: 720px)');
  function early() { chatEl.classList.toggle('is-early', small.matches && window.scrollY < 560 && panel.hidden); }
  window.addEventListener('scroll', early, { passive: true });
  early();
  // ...and while a strip is pinned on a small screen, where it would sit over the bottom-right corner of the strip's items
  function overStrip() { chatEl.classList.toggle('is-over-strip', small.matches && panel.hidden && stripList.some(function (s) { return s.pinned(); })); }
  afterPaint.push(overStrip);
  overStrip();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { chatEl.classList.toggle('is-tucked', small.matches && e.isIntersecting && panel.hidden); }); }, { threshold: 0.15 }).observe($('.booker-shell'));
  }

  /* ---------- Esc closes whatever is open ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!sheet.hidden) { closeSheet(); return; }
    if (!panel.hidden) closeChat();
  });
})();
