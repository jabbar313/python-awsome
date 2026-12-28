/* Studio Dental (Dr Vivek Amin) concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';
  var WA_NUMBER = '916361772471';           // clinic mobile, "preferred for bookings" on their site
  var TEL = '+916361772471';
  var MAP = 'https://www.google.com/maps/search/?api=1&query=Studio%20Dental%20Selma%20Arcade%20Mallikatta%20Junction%20Mangaluru%20575002';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var wa = function (text) { return 'https://wa.me/' + WA_NUMBER + (text ? '?text=' + encodeURIComponent(text) : ''); };
  // Every reveal has its own safety net: if a busy or backgrounded tab stalls it, it is finished (content never stays hidden).
  function anim(el, frames, opts) {
    if (reduced || !el || !el.animate) return null;
    var a = el.animate(frames, opts);
    setTimeout(function () { if (a.playState === 'running' || a.playState === 'paused') a.finish(); }, (opts.delay || 0) + opts.duration + 600);
    return a;
  }

  /* ---------- Banner height drives the fixed header offset ---------- */
  var banner = $('#banner');
  function setBh() { document.documentElement.style.setProperty('--bh', banner.offsetHeight + 'px'); }
  setBh();
  window.addEventListener('resize', setBh);

  /* ---------- Live hours (Asia/Kolkata): Mon to Sat 11:00 to 20:00, Sunday closed ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var OPEN = 11 * 60, CLOSE = 20 * 60;
  function kolkataNow() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { day: wd, mins: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10), y: +o.year, m: +o.month, d: +o.day };
  }
  function statusInfo() {
    var n = kolkataNow(), openDay = n.day !== 0;
    if (openDay && n.mins >= OPEN && n.mins < CLOSE) return { open: true, text: 'Open now, until 8 PM' };
    if (openDay && n.mins < OPEN) return { open: false, text: 'Closed now, opens 11 AM today' };
    var next = (n.day + 1) % 7; if (next === 0) next = 1;
    var tomorrow = next === (n.day + 1) % 7;
    return { open: false, text: 'Closed now, opens ' + (tomorrow ? '11 AM tomorrow' : DAYS[next] + ' 11 AM') };
  }
  function paintStatus() {
    var s = statusInfo();
    $$('[data-status]').forEach(function (el) {
      el.hidden = false;
      el.classList.toggle('is-open', s.open); el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = s.text;
    });
    var today = kolkataNow().day;
    $$('#hours li').forEach(function (li) { li.classList.toggle('is-today', +li.getAttribute('data-day') === today); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Hero entry + pointer tilt ---------- */
  ['.hero__meta', '.hero__title', '.hero__sub', '.hero__ctas'].forEach(function (s, i) {
    anim($(s), [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 80 + i * 110, easing: EASE, fill: 'backwards' });
  });
  anim($('.stage__core'), [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 1400, delay: 120, easing: EASE, fill: 'backwards' });
  var stage = $('[data-tilt]'), hero = $('.hero');
  if (stage && !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width)));
      var dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height)));
      stage.style.setProperty('--ry', (dx * 6).toFixed(2) + 'deg');
      stage.style.setProperty('--rx', (-dy * 4.5).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', function () { stage.style.setProperty('--ry', '0deg'); stage.style.setProperty('--rx', '0deg'); });
  }

  /* ---------- Scroll reveals (only below the fold, so nothing on screen blinks) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = Array.prototype.indexOf.call(el.parentNode.children, el);
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(sib, 4) * 80, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Slow opener (King, 27 Dec 2026): tiles rise one by one (1.5 s each, 260 ms apart), a tint curtain lifts off
    // each picture and the picture settles into focus.
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        var el = en.target, delay = i * 260;
        el.style.setProperty('--tile-delay', (delay + 250) + 'ms');
        anim(el, [{ opacity: 0, transform: 'translateY(48px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1500, delay: delay, easing: EASE, fill: 'backwards' });
        if ($('.tx-card__media', el)) {
          el.classList.add('is-opening');
          var clear = function () { el.classList.remove('is-opening'); };
          $('.tx-card__media img', el).addEventListener('animationend', function (e) { if (e.animationName === 'tile-settle') clear(); });
          setTimeout(clear, delay + 250 + 2200 + 800);
        }
        tileIo.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.tx-card, .tx-cta').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Treatment filter ---------- */
  var cards = $$('.tx-card'), ctaTile = $('.tx-cta');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      cards.forEach(function (card, i) {
        var show = f === 'all' || card.getAttribute('data-cat') === f;
        var was = !card.hidden;
        card.hidden = !show;
        if (show && !was) anim(card, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 40, easing: EASE, fill: 'backwards' });
      });
      ctaTile.hidden = f !== 'all';
    });
  });

  /* ---------- Doctors ---------- */
  var DOCS = {
    vivek: ['Dr Vivek Amin', 'MDS Orthodontist, Professor of Orthodontics', 'VA'],
    swathi: ['Dr Swathi Amin', 'MDS Endodontist', 'SA'],
    rakshith: ['Dr Rakshith Hegde', 'MDS Implantology', 'RH'],
    shishir: ['Dr Shishir Shetty', 'MDS Aesthetic and Conservative Dentistry', 'SS']
  };
  $$('.creds-btn').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', 'false');
    panel.classList.add('is-collapsed');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Hide credentials' : 'Full credentials';
      panel.classList.toggle('is-collapsed', !open);
      if (open) $$('li, h4, .rs-stat, .rs-tile', panel).forEach(function (li, i) { anim(li, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: i * 30, easing: EASE, fill: 'backwards' }); });
    });
  });

  /* ---------- Inside the clinic: the clinic's own photos + lightbox (Change 1, 28 Dec 2026) ----------
     v2 (28 Dec 2026): with motion allowed, the section pins and page scroll slides the strip left (scrolling up slides it
     back), then releases. One passive, rAF-throttled scroll listener maps progress 0..1 to a translate3d on the strip.
     The wheel is never intercepted. With reduced motion (or no JS) it stays v1's plain swipeable snap row. */
  var rooms = $('#rooms'), lb = $('#lb');
  if (rooms) {
    var clinic = $('#clinic'), pin = $('.clinic__pin', clinic);
    var frames = $$('.room', rooms), roomNow = $('#clinic-now'), roomBar = $('#clinic-bar');
    var prevB = $('[data-room-prev]'), nextB = $('[data-room-next]'), raf = 0;
    var pinned = !reduced && !!pin && typeof requestAnimationFrame === 'function';
    var travel = 0, curX = 0;
    // The strip's left padding (it lines frame 1 up with the page column); computed scroll-padding can come back as an unresolved max().
    var padL = function () { return frames[0].offsetLeft; };
    var posX = function () { return pinned ? curX : rooms.scrollLeft; };
    var maxX = function () { return pinned ? travel : rooms.scrollWidth - rooms.clientWidth; };
    function currentRoom() {
      if (posX() >= maxX() - 4) return frames.length - 1;
      var x = posX() + padL() + 8, i = 0;
      frames.forEach(function (f, k) { if (f.offsetLeft <= x) i = k; });
      return i;
    }
    function paintRooms() {
      var seen = pinned ? (curX + pin.clientWidth) / rooms.offsetWidth : (rooms.scrollLeft + rooms.clientWidth) / rooms.scrollWidth;
      roomNow.textContent = ('0' + (currentRoom() + 1)).slice(-2);
      roomBar.style.transform = 'scaleX(' + Math.min(1, seen).toFixed(4) + ')';
      prevB.disabled = posX() <= 4;
      nextB.disabled = posX() >= maxX() - 4;
    }
    function frameX(i) { return Math.max(0, Math.min(maxX(), frames[i].offsetLeft - padL())); }
    function goRoom(i, instant) {
      i = Math.max(0, Math.min(frames.length - 1, i));
      if (pinned) window.scrollTo({ top: window.pageYOffset + clinic.getBoundingClientRect().top + frameX(i), behavior: (instant || reduced) ? 'auto' : 'smooth' });
      else rooms.scrollTo({ left: frames[i].offsetLeft - padL(), behavior: reduced ? 'auto' : 'smooth' });
    }
    prevB.addEventListener('click', function () { goRoom(currentRoom() - 1); });
    nextB.addEventListener('click', function () { goRoom(currentRoom() + 1); });

    if (pinned) {
      clinic.classList.add('is-pinned');
      // Section progress is read from its live position, so anything above changing height never knocks it out of step.
      var paintPin = function () {
        var p = travel ? Math.min(1, Math.max(0, -clinic.getBoundingClientRect().top / travel)) : 0;
        curX = p * travel;
        rooms.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px, 0, 0)';
        paintRooms();
      };
      var measure = function () {
        travel = Math.max(0, rooms.offsetWidth - pin.clientWidth);
        clinic.style.height = (pin.offsetHeight + travel) + 'px';
        paintPin();
      };
      var onScroll = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintPin(); }); };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', function () { requestAnimationFrame(measure); });
      window.addEventListener('load', measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      measure();
      // Off-screen frames sit behind the pin's clip, where native lazy-loading would only fetch them as they slide in.
      // Start loading them once the section is near, so no frame arrives empty.
      if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          $$('img', rooms).forEach(function (im) { im.loading = 'eager'; });
          near.disconnect();
        }, { rootMargin: '150% 0px' });
        near.observe(clinic);
      } else $$('img', rooms).forEach(function (im) { im.loading = 'eager'; });
      // Keyboard: tabbing onto a frame that is off to the side scrolls the page to the point where it is in view.
      rooms.addEventListener('focusin', function (e) {
        var li = e.target.closest('.room'); if (!li) return;
        pin.scrollLeft = 0;
        var r = li.getBoundingClientRect();
        if (r.left < 0 || r.right > pin.clientWidth) goRoom(frames.indexOf(li), true);
      });
    } else {
      rooms.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintRooms(); }); }, { passive: true });
      window.addEventListener('resize', paintRooms);
      paintRooms();
    }

    // Lightbox: tap a room to enlarge it; Esc, Close or the backdrop closes; arrow keys step through.
    var links = $$('[data-lightbox]', rooms), lbStage = $('#lb-stage'), lbCap = $('#lb-cap'), lbIdx = 0, lbLast = null;
    function lbShow(i) {
      lbIdx = (i + links.length) % links.length;
      var a = links[lbIdx], img = $('img', a), fig = a.closest('figure'), src = a.getAttribute('href').replace(/\.jpg$/, '');
      lbStage.innerHTML = '<picture><source srcset="' + src + '.webp" type="image/webp"><img src="' + src + '.jpg" width="' + img.getAttribute('width') + '" height="' + img.getAttribute('height') + '" alt="' + esc(img.alt) + '" decoding="async"></picture>';
      lbCap.innerHTML = '<span class="lb__n">' + ('0' + (lbIdx + 1)).slice(-2) + ' / ' + ('0' + links.length).slice(-2) + '</span><strong>' + esc($('.room__name', fig).textContent) + '.</strong> ' + esc($('.room__line', fig).textContent);
      anim($('img', lbStage), [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: EASE });
    }
    function lbOpen(i) {
      lbLast = document.activeElement;
      lb.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      lbShow(i);
      anim($('.lb__scrim', lb), [{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: EASE });
      $('.lb__close', lb).focus({ preventScroll: true });
    }
    function lbClose() {
      if (lb.hidden) return;
      if (lb.getAnimations) lb.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
      lb.hidden = true;
      document.documentElement.style.overflow = '';
      if (lbLast && lbLast.focus) lbLast.focus({ preventScroll: true });
    }
    links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); lbOpen(i); }); });
    lb.addEventListener('click', function (e) {
      if (e.target.closest('[data-lb-close]')) lbClose();
      else if (e.target.closest('[data-lb-prev]')) lbShow(lbIdx - 1);
      else if (e.target.closest('[data-lb-next]')) lbShow(lbIdx + 1);
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); lbClose(); }
      else if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
      else if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
      else if (e.key === 'Tab') {
        var f = $$('button', lb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !lb.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Treatment side sheet (opens slowly; Close works at any moment) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null, closeTimer = null;
  // Where a real room fits the treatment, the sheet shows Studio Dental's own photo of it instead of the 3D tile.
  var ROOM_FOR = {
    braces: ['treatment-room', 1200, 801, 'One of the clinic\'s treatment rooms', 'A white dental chair with its overhead light and side monitor in a Studio Dental treatment room'],
    invisalign: ['intraoral-scanner-room', 1200, 900, 'The digital scanning room', 'A dental chair beside an intraoral scanner whose screen shows a 3D scan of teeth'],
    rootcanal: ['operatory-two', 1200, 801, 'The second operatory', 'A dental chair with an overhead light and chairside monitor in Studio Dental\'s second operatory'],
    implants: ['xray-room', 1200, 801, 'The in-house imaging room', 'The imaging room: a wall-mounted dental X-ray arm above a white stool and cabinets'],
    surgery: ['sterile-suite', 1200, 801, 'The sterile suite', 'A spotless white treatment room with a dental chair, overhead light and monitor']
  };
  function openSheet(card) {
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    lastFocus = document.activeElement;
    var id = card.getAttribute('data-id');
    var title = $('.tx-open', card).textContent;
    var more = $('.tx-more', card);
    var room = ROOM_FOR[id], media;
    if (room) {
      media = document.createElement('div');
      media.className = 'sheet__media';
      media.innerHTML = '<picture><source srcset="assets/clinic/' + room[0] + '.webp" type="image/webp"><img src="assets/clinic/' + room[0] + '.jpg" width="' + room[1] + '" height="' + room[2] + '" alt="' + esc(room[4]) + '" loading="eager" decoding="async"></picture>' +
        '<p class="photo-tag"><span class="photo-tag__dot" aria-hidden="true"></span>' + esc(room[3]) + '</p>';
    } else {
      media = $('.tx-card__media', card).cloneNode(true);
      media.className = 'sheet__media';
      $('img', media).setAttribute('loading', 'eager');
    }
    var docKeys = ($('.tx-more__docs', more).getAttribute('data-docs') || '').split(' ').filter(Boolean);
    var docsHtml = docKeys.length
      ? '<p class="sheet__label">Who sees this</p><div class="sheet__docs">' + docKeys.map(function (k) { var d = DOCS[k]; return '<div class="sheet__doc">' + (k === 'vivek' ? '<img class="sheet__avatar" src="assets/clinic/dr-vivek-amin.jpg" width="560" height="700" alt="Photo of Dr Vivek Amin" decoding="async">' : '<span class="doc__mono" aria-hidden="true">' + d[2] + '</span>') + '<div><strong>' + esc(d[0]) + '</strong><span>' + esc(d[1]) + '</span></div></div>'; }).join('') + '</div>'
      : '<p class="sheet__label">Who sees this</p><p class="sheet__nodoc">' + esc($('.tx-more__docs', more).textContent) + '</p>';
    body.innerHTML = media.outerHTML +
      '<p class="sheet__cat">' + esc($('.tx-card__cat', card).textContent) + '</p>' +
      '<h2 class="sheet__title" id="sheet-title">' + esc(title) + '</h2>' +
      '<p class="sheet__desc">' + esc($('p', more).textContent) + '</p>' +
      '<p class="sheet__label">What it covers</p><ul class="sheet__list">' + $$('li', more).map(function (li) { return '<li>' + esc(li.textContent) + '</li>'; }).join('') + '</ul>' +
      docsHtml +
      '<div class="sheet__ctas"><button class="btn btn--primary btn--sm" type="button" data-book="' + id + '">Book this treatment</button>' +
      '<a class="btn btn--ghost btn--sm" href="' + wa('Hello Studio Dental, I have a question about ' + title + '.') + '" target="_blank" rel="noopener">Ask on WhatsApp</a></div>' +
      '<p class="sheet__note">' + (room ? 'Photo: ' + esc(room[3].charAt(0).toLowerCase() + room[3].slice(1)) + ', from Studio Dental\'s own photos. Treatment tiles are illustrative 3D images.' : 'Picture is an illustrative 3D image, not a photo of the clinic. Clinic photos are Studio Dental\'s own.') + '</p>';
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    anim(panel, [{ opacity: 0, transform: mobile ? 'translateY(60px)' : 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.22,1,.36,1)' });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: EASE });
    anim($('.sheet__media img', panel), [{ transform: 'scale(1.14)', filter: 'blur(8px)' }, { transform: 'none', filter: 'none' }], { duration: 1600, delay: 150, easing: EASE, fill: 'backwards' });
    $$('.sheet__cat, .sheet__title, .sheet__desc, .sheet__label, .sheet__list, .sheet__docs, .sheet__nodoc, .sheet__ctas', panel).forEach(function (el, i) {
      anim(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 300 + i * 70, easing: EASE, fill: 'backwards' });
    });
    panel.scrollTop = 0;
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden || closeTimer) return;
    // Cancel the slow opening first, so Close works even while the sheet is still opening.
    if (sheet.getAnimations) sheet.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var done = false;
    var finish = function () {
      if (done) return; done = true; closeTimer = null;
      sheet.hidden = true; document.documentElement.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    var a = anim(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: window.matchMedia('(max-width: 767px)').matches ? 'translateY(24px)' : 'translateX(24px)' }], { duration: 240, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    if (a) a.onfinish = finish;
    // Fallback timer: the sheet always closes, even if the animation never reports finishing.
    closeTimer = setTimeout(finish, a ? 320 : 0);
  }
  cards.forEach(function (card) { $('.tx-open', card).addEventListener('click', function () { openSheet(card); }); });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
    var b = e.target.closest('[data-book]');
    if (b) { var id = b.getAttribute('data-book'); closeSheet(); setTimeout(function () { bookTreatment(id); }, 340); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Booking widget: builds a wa.me link, sends nothing ---------- */
  var TX = [
    ['braces', 'Braces & Orthodontics'], ['invisalign', 'Invisalign & Clear Aligners'], ['rootcanal', 'Root Canal Treatment'],
    ['implants', 'Dental Implants'], ['crowns', 'Crowns, Veneers & Smile Design'], ['surgery', 'Extractions, Gum & Oral Surgery'],
    ['cleaning', 'Cleaning, Whitening & Dentures'], ['checkup', 'Check-up / not sure yet']
  ];
  var SESS = [['Morning', '11 AM to 1 PM'], ['Afternoon', '1 to 5 PM'], ['Evening', '5 to 8 PM']];
  var bk = { tx: null, day: null, sess: null, step: 1 };
  var txBox = $('#bk-tx'), dayBox = $('#bk-days'), sessBox = $('#bk-sess');
  var nameIn = $('#bk-name'), phoneIn = $('#bk-phone'), waBtn = $('#bk-wa'), err = $('#bk-err');
  function radio(box, val) { $$('.opt', box).forEach(function (o) { o.setAttribute('aria-checked', String(o.getAttribute('data-v') === val)); o.tabIndex = o.getAttribute('data-v') === val ? 0 : -1; }); }
  txBox.innerHTML = TX.map(function (t) { return '<button class="opt" type="button" role="radio" aria-checked="false" data-v="' + esc(t[1]) + '" data-id="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('');
  (function buildDays() {
    var n = kolkataNow(), base = new Date(Date.UTC(n.y, n.m - 1, n.d)), html = '';
    var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    for (var i = 0; i < 14; i++) {
      var d = new Date(base.getTime() + i * 864e5), wd = d.getUTCDay();
      var label = DAYS[wd] + ' ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()];
      var shut = wd === 0;
      html += '<button class="opt" type="button" role="radio" aria-checked="false" data-v="' + label + '"' + (shut ? ' disabled aria-label="' + label + ', closed"' : '') + '><small>' + (i === 0 ? 'Today' : DAYS[wd].slice(0, 3)) + '</small><b>' + d.getUTCDate() + '</b><small>' + MON[d.getUTCMonth()].slice(0, 3) + '</small></button>';
    }
    dayBox.innerHTML = html;
  })();
  sessBox.innerHTML = SESS.map(function (s) { return '<button class="opt" type="button" role="radio" aria-checked="false" data-v="' + s[0] + ' (' + s[1] + ')">' + s[0] + '<small>' + s[1] + '</small></button>'; }).join('');
  function go(step) {
    bk.step = step;
    $$('.bk__panel').forEach(function (p) {
      var on = +p.getAttribute('data-step') === step;
      p.hidden = !on;
      if (on) anim(p, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: EASE, fill: 'backwards' });
    });
    $$('[data-step-dot]').forEach(function (d) { d.classList.toggle('is-on', +d.getAttribute('data-step-dot') <= step); });
    if (step === 3) refresh();
  }
  function digits(s) { return (s.match(/\d/g) || []).length; }
  function message() {
    return 'Hello Studio Dental, I would like to book an appointment.\n' +
      'Treatment: ' + bk.tx + '\nDay: ' + bk.day + '\nSession: ' + bk.sess + '\nName: ' + nameIn.value.trim() + '\nPhone: ' + phoneIn.value.trim();
  }
  function refresh() {
    var ok = nameIn.value.trim().length > 1 && digits(phoneIn.value) >= 10;
    $('#bk-summary').innerHTML = '<strong>' + esc(bk.tx || '') + '</strong><br>' + esc(bk.day || '') + ', ' + esc(bk.sess || '');
    waBtn.href = ok ? wa(message()) : wa();
    waBtn.setAttribute('aria-disabled', String(!ok));
    if (ok) err.hidden = true;
    return ok;
  }
  function checkNext() { $('[data-step="2"] [data-next]').disabled = !(bk.day && bk.sess); }
  txBox.addEventListener('click', function (e) {
    var o = e.target.closest('.opt'); if (!o) return;
    bk.tx = o.getAttribute('data-v'); radio(txBox, bk.tx);
    setTimeout(function () { go(2); }, reduced ? 0 : 280);
  });
  dayBox.addEventListener('click', function (e) { var o = e.target.closest('.opt'); if (!o || o.disabled) return; bk.day = o.getAttribute('data-v'); radio(dayBox, bk.day); checkNext(); });
  sessBox.addEventListener('click', function (e) { var o = e.target.closest('.opt'); if (!o) return; bk.sess = o.getAttribute('data-v'); radio(sessBox, bk.sess); checkNext(); });
  $$('[data-back]').forEach(function (b) { b.addEventListener('click', function () { go(bk.step - 1); }); });
  $('[data-step="2"] [data-next]').addEventListener('click', function () { go(3); nameIn.focus({ preventScroll: true }); });
  [nameIn, phoneIn].forEach(function (i) { i.addEventListener('input', refresh); });
  // The link is a real wa.me link; with missing details it shows the error instead of opening.
  waBtn.addEventListener('click', function (e) { if (!refresh()) { e.preventDefault(); err.hidden = false; } });
  waBtn.style.pointerEvents = 'auto';
  function bookTreatment(id) {
    var t = TX.filter(function (x) { return x[0] === id; })[0]; if (!t) return;
    bk.tx = t[1]; radio(txBox, bk.tx); go(2);
    $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- AI receptionist demo (scripted, answers only from the clinic's own facts) ---------- */
  var chatFab = $('#chat-fab'), chatPanel = $('#chat-panel'), chatLog = $('#chat-log'), chatIn = $('#chat-in'), greeted = false;
  function add(cls, html) { var m = document.createElement('div'); m.className = 'msg ' + cls; m.innerHTML = html; chatLog.appendChild(m); chatLog.scrollTop = chatLog.scrollHeight; return m; }
  function setChat(open) {
    chatPanel.hidden = !open; chatFab.setAttribute('aria-expanded', String(open));
    $('#chat').classList.toggle('is-open', open);
    if (open) {
      if (!greeted) { greeted = true; add('msg--bot', 'Hello! I answer questions about Studio Dental: timings, the address, treatments, doctors and booking.'); }
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE });
      if (window.matchMedia('(hover: hover)').matches) setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 60);
    } else if (chatFab.offsetParent) chatFab.focus({ preventScroll: true });
  }
  chatFab.addEventListener('click', function () { setChat(chatPanel.hidden); });
  $('[data-chat-close]').addEventListener('click', function () { setChat(false); });
  var waLink = function (t) { return '<a href="' + wa(t || 'Hello Studio Dental, I have a question.') + '" target="_blank" rel="noopener">WhatsApp</a>'; };
  var RULES = [
    [/emergenc|swell|knocked|bleeding a lot|severe/i, function () { return 'Severe pain, swelling or a knocked-out tooth? Please call first on <a href="tel:' + TEL + '">+91 63617 72471</a>. The clinic keeps room in the day for genuine emergencies.'; }],
    [/timing|hour|open|close|today|sunday|when|time/i, function () { var s = statusInfo(); return 'The clinic is open Monday to Saturday, 11 AM to 8 PM. Sunday closed.<br>Right now: ' + s.text + '.'; }],
    [/address|where|locat|map|direction|park|landmark|reach/i, function () { return 'Selma Arcade, Ground Floor, next to Corporation Bank ATM, Mallikatta Junction, Mangaluru 575002. Landmark: near Guru Medical Store. <a href="' + MAP + '" target="_blank" rel="noopener">Open in Google Maps</a>'; }],
    [/invisalign|aligner|clear/i, function () { return 'Yes. Dr Vivek Amin (MDS Orthodontist, Gold Invisalign Provider) plans every aligner case digitally, so the planned result is on screen before the first aligner is worn.'; }],
    [/brace|orthodon|straight|crooked/i, function () { return 'Braces and orthodontics are the clinic\'s founding speciality: metal, ceramic and aligner-based straightening by Dr Vivek Amin, Professor of Orthodontics.'; }],
    [/root canal|rct|toothache|tooth ache|abscess|pain/i, function () { return 'Root canal treatment is done by Dr Swathi Amin, MDS Endodontist, single-sitting where possible. If the pain is severe, call first: <a href="tel:' + TEL + '">+91 63617 72471</a>.'; }],
    [/implant|missing/i, function () { return 'Dental implants are handled by Dr Rakshith Hegde (MDS Implantology), planned on radiographs taken in-house and restored with ceramic crowns.'; }],
    [/crown|veneer|smile|filling|cosmetic/i, function () { return 'Crowns, veneers and smile design: all-ceramic, metal-free crowns and porcelain or composite veneers, with Dr Shishir Shetty and Dr Rakshith Hegde.'; }],
    [/wisdom|extract|gum|surgery|flap/i, function () { return 'Extractions, impacted wisdom teeth, flap surgery and gum treatment are all done at the clinic, explained beforehand.'; }],
    [/clean|scal|whiten|stain|denture|check.?up/i, function () { return 'Scaling, polishing and stain removal, professional whitening, complete and partial dentures, and routine check-ups for the whole family.'; }],
    [/cost|fee|charge|how much|price/i, function () { return 'Options, timelines and costs are explained at your visit, before anything begins. For a specific question I\'ll pass this to the front desk, or tap ' + waLink('Hello Studio Dental, I have a question about treatment costs.') + '.'; }],
    [/doctor|dentist|specialist|who|team|vivek|swathi|rakshith|shishir/i, function () { return 'Four MDS specialists: Dr Vivek Amin (Orthodontist), Dr Swathi Amin (Endodontist), Dr Rakshith Hegde (Implantologist) and Dr Shishir Shetty (Aesthetic and Conservative Dentist).'; }],
    [/treat|service|offer|do you do|procedure/i, function () { return 'Braces and orthodontics, Invisalign and clear aligners, root canal treatment, dental implants, crowns, veneers and smile design, extractions and gum surgery, and cleaning, whitening and dentures. <a href="#treatments" data-chat-nav>See treatments</a>'; }],
    [/book|appoint|slot|visit|consult/i, function () { return 'Call or WhatsApp <a href="tel:' + TEL + '">+91 63617 72471</a> (mobile, preferred for bookings), or use the <a href="#book" data-chat-nav>three-step booking</a> on this page. The front desk usually finds a slot the same week.'; }],
    [/phone|call|number|contact|whatsapp|email|mail|instagram/i, function () { return 'Mobile: <a href="tel:' + TEL + '">+91 63617 72471</a> (preferred). Landlines: 0824 244 2259 and 0824 428 2259. Email: <a href="mailto:drvivekamin@gmail.com">drvivekamin@gmail.com</a>.'; }],
    [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i, function () { return 'Hello! Ask me about timings, the address, treatments, doctors or booking.'; }]
  ];
  function answer(q) {
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(q)) return RULES[i][1]();
    return 'I\'ll pass this to the front desk, or tap ' + waLink('Hello Studio Dental, ' + q) + ' to ask them directly.';
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add('msg--me', esc(q));
    var typing = add('msg--bot msg--typing', 'Typing...');
    setTimeout(function () { typing.remove(); add('msg--bot', answer(q)); }, reduced ? 120 : 600);
  }
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $('#chat-quick').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) ask(b.getAttribute('data-q')); });
  chatLog.addEventListener('click', function (e) { if (e.target.closest('[data-chat-nav]') && window.matchMedia('(max-width: 767px)').matches) setChat(false); });
})();
