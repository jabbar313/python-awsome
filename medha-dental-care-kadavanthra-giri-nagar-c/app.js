/* Medha Dental Care, Kadavanthra: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '918301079384';
  var PHONE_LABEL = '+91 83010 79384';
  var ADDRESS = '57/85 S A Nivas, Ground Floor, Ponneth Temple Road, Giri Nagar, Kadavanthra, Kochi, Kerala 682020';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Medha Dental Care, Ponneth Temple Road, Kadavanthra, Kochi 682020');
  var OPEN_MIN = 9 * 60 + 30, CLOSE_MIN = 19 * 60; // Mon to Sat, 9:30 AM to 7 PM; Sunday closed
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Fixed banner + header heights drive the offsets ---------- */
  var topbar = $('#topbar'), header = $('#hdr');
  function setOffsets() {
    document.documentElement.style.setProperty('--top-h', topbar.offsetHeight + 'px');
    document.documentElement.style.setProperty('--hdr-h', header.offsetHeight + 'px');
  }
  setOffsets();
  window.addEventListener('resize', setOffsets);

  /* ---------- Header condense (IntersectionObserver, no scroll listener) ---------- */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe($('#top-sentinel'));
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menuBtn'), nav = $('#nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    if (open) $$('a', nav).forEach(function (a, i) { anim(a, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 50, easing: EASE, fill: 'backwards' }); });
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Time in Asia/Kolkata: live Open now / Closed badge, today's row ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
      return { day: wd, min: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
    } catch (err) {
      var n = new Date(); return { day: n.getDay(), min: n.getHours() * 60 + n.getMinutes(), y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
    }
  }
  function status() {
    var t = istNow(), open = t.day !== 0 && t.min >= OPEN_MIN && t.min < CLOSE_MIN;
    var text;
    if (open) text = CLOSE_MIN - t.min <= 60 ? 'Open now, closes at 7 PM' : 'Open now until 7 PM';
    else if (t.day !== 0 && t.min < OPEN_MIN) text = 'Closed now, opens at 9:30 AM';
    else text = (t.day === 6 || t.day === 0) ? 'Closed now, opens Monday 9:30 AM' : 'Closed now, opens tomorrow 9:30 AM';
    return { open: open, text: text, day: t.day };
  }
  function renderStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = s.text;
    });
    var today = $('[data-today]');
    if (today) today.textContent = (s.day === 0 ? 'Sunday: closed today' : DAYS[s.day] + ': 9:30 AM to 7 PM') + (s.open ? ' · open now' : '');
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === s.day); });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro + scroll reveals (no opacity baked in CSS; fill:'backwards' only) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: 80 + i * 90, easing: EASE, fill: 'backwards' });
  });
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: Math.min(sib, 5) * 80, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    // Only animate what is still below the fold, so nothing on screen ever blinks.
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles: slow opener. Each tile rises gently, then its 3D picture is unveiled by a soft curtain,
    // then its title and line fade in; one after another (Master design standard, 29 Dec 2026). Runs once per tile.
    // Every below-the-fold tile gets its animations at load, paused at their start, so the "from" state holds from the
    // very first frame and a tile is never seen at full opacity before it rises (no blink). JS only: with JS off the
    // tiles simply show. On intersect the stagger is set and the held animations play.
    var held = [];
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        var el = en.target, d = i * 150, parts = el.__held || [];
        tileIo.unobserve(el);
        parts.forEach(function (h) { h.a.effect.updateTiming({ delay: h.base + d }); h.a.play(); });
        el.classList.add('is-opened');
        // safety net: whatever happens, the tile is fully shown 2.6 s after its own start
        setTimeout(function () { parts.forEach(function (h) { if (h.a.playState !== 'finished' && h.a.playState !== 'idle') h.a.finish(); }); }, d + 2600);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    $$('.tx-card').forEach(function (el) {
      if (el.getBoundingClientRect().top <= window.innerHeight) return;
      var steps = [
        [el, [{ opacity: 0, transform: 'translateY(46px) scale(.97)' }, { opacity: 1, transform: 'none' }], 1000, 0],
        [$('.tx-card__curtain', el), [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 950, 260],
        [$('.tx-card__pic img', el), [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], 1300, 260]
      ];
      $$('.tx-card__title, .tx-card__line, .tx-card__more', el).forEach(function (t, k) {
        steps.push([t, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 700, 700 + k * 90]);
      });
      el.__held = steps.map(function (st) {
        var a = anim(st[0], st[1], { duration: st[2], delay: st[3], easing: EASE, fill: 'backwards' });
        if (!a) return null;
        a.pause(); held.push(a);
        return { a: a, base: st[3] };
      }).filter(Boolean);
      tileIo.observe(el);
    });
    // Printing: drop the held start state so every tile prints in full.
    window.addEventListener('beforeprint', function () { held.forEach(function (a) { if (a.playState === 'paused') a.cancel(); }); });
  }

  /* ---------- The AI receptionist button steps aside while the treatments strip is on screen ---------- */
  function aiDodge() {
    var pinEl = $('#treatments .car__pin'); if (!pinEl) return;
    var r = pinEl.getBoundingClientRect(), vh = window.innerHeight;
    document.documentElement.classList.toggle('car-live', r.top < vh - 24 && r.bottom > vh - 160);
  }

  /* ---------- Treatments carousel: horizontal slides linked to page scroll ----------
     With motion allowed the section pins, and page scroll slides the track left (scrolling up slides it back).
     Prev/next, dots, drag/swipe and arrow keys move the page to the matching point, so everything stays in step.
     With reduced motion it is a plain swipeable snap row. */
  var car = $('#treatments');
  if (car) {
    var stage = $('.car__stage', car), pin = $('.car__pin', car), viewport = $('#car-viewport'), track = $('#car-track');
    var slides = $$('.slide', track), dots = $$('[data-dot]', car), carNow = $('#car-now'), carBar = $('#car-bar');
    var prevB = $('[data-car-prev]', car), nextB = $('[data-car-next]', car);
    var pinned = !reduced && typeof requestAnimationFrame === 'function';
    var K = 0.9; // page pixels scrolled per pixel of sideways travel
    var travel = 0, curX = 0, raf = 0, last = -1;
    // The pin sticks below the banner and header: the strip travels exactly while the pin is stuck.
    var stickTop = function () { return parseFloat(getComputedStyle(pin).top) || 0; };
    $('#car-total').textContent = ('0' + slides.length).slice(-2);
    var padL = function () { return slides[0].offsetLeft; };
    var posX = function () { return pinned ? curX : viewport.scrollLeft; };
    var maxX = function () { return pinned ? travel : viewport.scrollWidth - viewport.clientWidth; };
    function slideX(i) { return Math.max(0, Math.min(maxX(), slides[i].offsetLeft - padL())); }
    function current() {
      if (posX() >= maxX() - 4) return slides.length - 1;
      var x = posX() + slides[0].offsetWidth * 0.45, i = 0;
      slides.forEach(function (s, k) { if (slideX(k) <= x) i = k; });
      return i;
    }
    function paintCar() {
      var i = current(), m = maxX();
      if (i !== last) {
        last = i;
        carNow.textContent = ('0' + (i + 1)).slice(-2);
        dots.forEach(function (d, k) { d.setAttribute('aria-selected', String(k === i)); d.tabIndex = k === i ? 0 : -1; });
      }
      carBar.style.transform = 'scaleX(' + (m ? Math.max(1 / slides.length, posX() / m) : 1).toFixed(4) + ')';
      prevB.disabled = posX() <= 4;
      nextB.disabled = posX() >= m - 4;
    }
    function go(i, instant) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      if (pinned) {
        var top = window.pageYOffset + stage.getBoundingClientRect().top - stickTop() + slideX(i) * K + 1;
        window.scrollTo({ top: Math.round(top), behavior: (instant || reduced) ? 'auto' : 'smooth' });
      } else viewport.scrollTo({ left: slides[i].offsetLeft - padL(), behavior: reduced ? 'auto' : 'smooth' });
    }
    prevB.addEventListener('click', function () { go(current() - 1); });
    nextB.addEventListener('click', function () { go(current() + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(+d.getAttribute('data-dot')); }); });
    viewport.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
    });

    if (pinned) {
      car.classList.add('is-pinned');
      // Progress is read from the stage's live position, so content above changing height never knocks it out of step.
      // The heading sits in a static intro above the stage; the pin holds only the controls, the track and the foot.
      var paintPin = function () {
        var p = travel ? Math.min(1, Math.max(0, (stickTop() - stage.getBoundingClientRect().top) / (travel * K))) : 0;
        curX = p * travel;
        track.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px, 0, 0)';
        paintCar();
        aiDodge();
      };
      var measure = function () {
        travel = Math.max(0, track.offsetWidth - pin.clientWidth);
        stage.style.height = Math.round(pin.offsetHeight + travel * K) + 'px';
        paintPin();
      };
      window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintPin(); }); }, { passive: true });
      window.addEventListener('resize', function () { requestAnimationFrame(measure); });
      window.addEventListener('load', measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      measure();
      // Drag or sideways swipe: turn horizontal movement into page scroll (vertical touch scroll stays native).
      // The strip follows the finger 1:1 (smooth scrolling is switched off while held), and on release a move of more
      // than 40 px always lands on the next or previous slide from where the drag began; a longer drag can go further.
      var drag = null, moved = false, root = document.documentElement, prevSB = '';
      var nearest = function () {
        var x = posX(), best = 0;
        slides.forEach(function (s, k) { if (Math.abs(slideX(k) - x) < Math.abs(slideX(best) - x)) best = k; });
        return best;
      };
      viewport.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        drag = { x: e.clientX, y: e.clientY, dx: 0, top: window.pageYOffset, start: current(), id: e.pointerId, horiz: e.pointerType === 'mouse' };
        moved = false;
      });
      window.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.horiz && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) drag.horiz = true;
        if (!drag.horiz) return;
        drag.dx = dx;
        if (!moved && Math.abs(dx) > 6) { moved = true; viewport.classList.add('is-drag'); prevSB = root.style.scrollBehavior; root.style.scrollBehavior = 'auto'; }
        if (moved) window.scrollTo(0, drag.top - dx * K);
      }, { passive: true });
      var endDrag = function () {
        if (!drag) return;
        var d = drag; drag = null;
        viewport.classList.remove('is-drag');
        if (!moved) return;
        root.style.scrollBehavior = prevSB;
        var to = d.start;
        if (d.dx < -40) to = Math.max(d.start + 1, nearest());
        else if (d.dx > 40) to = Math.min(d.start - 1, nearest());
        go(to, false);
      };
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
      viewport.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      viewport.addEventListener('dragstart', function (e) { e.preventDefault(); });
      // Off-screen slides sit behind the pin's clip; load their pictures once the section is near.
      if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          $$('img', track).forEach(function (im) { im.loading = 'eager'; });
          near.disconnect();
        }, { rootMargin: '150% 0px' });
        near.observe(car);
      } else $$('img', track).forEach(function (im) { im.loading = 'eager'; });
      // Keyboard: tabbing onto an off-screen slide's button moves the page to that slide.
      track.addEventListener('focusin', function (e) {
        var li = e.target.closest('.slide'); if (!li) return;
        viewport.scrollLeft = 0; pin.scrollLeft = 0;
        var r = li.getBoundingClientRect();
        if (r.left < 0 || r.right > pin.clientWidth) go(slides.indexOf(li), true);
      });
    } else {
      viewport.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paintCar(); }); }, { passive: true });
      window.addEventListener('scroll', function () { requestAnimationFrame(aiDodge); }, { passive: true });
      window.addEventListener('resize', paintCar);
      paintCar(); aiDodge();
    }
  }

  /* ---------- Treatment side sheet (opens slowly; Close works at any moment) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, sheetId = null, closing = false;
  var BOOK = { implants: 'dental implants', rootcanal: 'root canal treatment', orthodontics: 'orthodontics (braces)', smile: 'smile design or whitening', whitening: 'smile design or whitening', crowns: 'crowns, bridges or dentures', dentures: 'crowns, bridges or dentures', gums: 'gum treatment', kids: "my child's teeth", fillings: 'a check-up', extraction: 'an extraction', cleaning: 'a check-up' };
  var mobile = function () { return window.matchMedia('(max-width: 600px)').matches; };
  function openSheet(id, trigger) {
    var card = $('.tx-card[data-id="' + id + '"]'); if (!card) return;
    var title = card.getAttribute('data-title');
    sheetId = id; lastFocus = trigger || document.activeElement; closing = false;
    $('#sheet-title').textContent = title;
    $('#sheet-text').innerHTML = $('.tx-card__detail', card).innerHTML;
    var pic = $('picture', card).cloneNode(true), img = $('img', pic);
    img.alt = 'Soft 3D illustration for ' + title; img.loading = 'eager';
    $('#sheet-pic').innerHTML = ''; $('#sheet-pic').appendChild(pic);
    $('#sheet-wa').href = wa('Hello Medha Dental Care, I would like to ask about ' + title + '.');
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: EASE });
    anim(panel, mobile() ? [{ transform: 'translateY(100%)' }, { transform: 'none' }] : [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 560, easing: EASE });
    anim($('#sheet-pic img'), [{ transform: 'scale(1.1)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 160, easing: EASE, fill: 'backwards' });
    $$('.sheet__body > *', sheet).forEach(function (el, i) { anim(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 260 + i * 80, easing: EASE, fill: 'backwards' }); });
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden || closing) return;
    closing = true;
    // stop the slow opening animations first, so Close works even while the panel is still opening
    if (sheet.getAnimations) sheet.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var done = false, finish = function () { if (done) return; done = true; sheet.hidden = true; closing = false; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    var a = anim(panel, mobile() ? [{ transform: 'none' }, { transform: 'translateY(100%)' }] : [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 380, easing: 'cubic-bezier(.4, 0, .9, .4)', fill: 'forwards' });
    anim($('.sheet__scrim', sheet), [{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' });
    if (a) { a.onfinish = function () { finish(); if (sheet.getAnimations) sheet.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); }); }; setTimeout(finish, 520); } else finish();
  }
  $$('.tx-card').forEach(function (card) {
    $('.tx-card__btn', card).addEventListener('click', function (e) { openSheet(card.getAttribute('data-id'), e.currentTarget); });
  });
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open'), b); }); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
  $('#sheet-book').addEventListener('click', function () { var id = sheetId; closeSheet(); setTimeout(function () { bookTreatment(BOOK[id]); }, 420); });
  document.addEventListener('keydown', function (e) {
    if (sheet.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); }
    else if (e.key === 'Tab') {
      var f = $$('a[href], button', panel), first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Booking widget: builds a wa.me link, sends nothing ---------- */
  var form = $('#bk-form'), steps = $$('.bk__step', form), inds = $$('[data-step-ind]'), daysBox = $('#bk-days');
  var nameIn = form.querySelector('input[name="name"]'), phoneIn = form.querySelector('input[name="phone"]'), send = $('#bk-send'), summary = $('#bk-summary');
  var step = 1;
  function buildDays() {
    var t = istNow(), base = Date.UTC(t.y, t.m - 1, t.d), out = [], k = 0;
    while (out.length < 6 && k < 10) {
      var dt = new Date(base + k * 86400000), wd = dt.getUTCDay();
      var lateToday = k === 0 && t.min >= CLOSE_MIN - 30;
      if (wd !== 0 && !lateToday) {
        var label = k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : DAYS[wd].slice(0, 3);
        var date = dt.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][dt.getUTCMonth()];
        out.push({ v: (k < 2 ? label + ', ' : DAYS[wd] + ' ') + date, label: label, date: date, today: k === 0 });
      }
      k++;
    }
    daysBox.innerHTML = out.map(function (d) {
      return '<label><input type="radio" name="day" value="' + esc(d.v) + '"' + (d.today ? ' data-today' : '') + '><span>' + esc(d.label) + '<small>' + esc(d.date) + '</small></span></label>';
    }).join('');
  }
  buildDays();
  function sessionGuard() {
    var d = form.querySelector('input[name="day"]:checked'), t = istNow(), ends = [12 * 60, 16 * 60, CLOSE_MIN];
    $$('input[name="session"]', form).forEach(function (s, i) {
      var off = !!(d && d.hasAttribute('data-today') && t.min > ends[i] - 30);
      s.disabled = off; s.parentElement.style.display = off ? 'none' : '';
      if (off && s.checked) s.checked = false;
    });
  }
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function phoneDigits() { var d = phoneIn.value.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; }
  function phoneOk() { return !phoneIn.value.trim() || /^[6-9]\d{9}$/.test(phoneDigits()); }
  function nameOk() { return nameIn.value.trim().length >= 2; }
  function message() {
    var m = 'Hello Medha Dental Care, I would like to book a visit for ' + val('tx') + '. Preferred day: ' + val('day') + ', ' + val('session') + '. Name: ' + nameIn.value.trim() + '.';
    if (phoneIn.value.trim()) m += ' Mobile: ' + phoneDigits() + '.';
    return m;
  }
  function updateNext() {
    var s1 = $('[data-step="1"] [data-next]', form), s2 = $('[data-step="2"] [data-next]', form);
    s1.disabled = !val('tx');
    s2.disabled = !(val('day') && val('session'));
  }
  function updateFinal() {
    var ok = nameOk() && phoneOk() && val('tx') && val('day') && val('session');
    send.setAttribute('aria-disabled', String(!ok));
    send.href = ok ? wa(message()) : 'https://wa.me/' + PHONE;
    summary.innerHTML = (val('tx') ? '<strong>Your request:</strong> ' + esc(val('tx')) + ', ' + esc(val('day')) + ', ' + esc(val('session')) + '.' : '') +
      (!phoneOk() ? '<br>Please check the mobile number: 10 digits starting with 6, 7, 8 or 9.' : '');
  }
  function go2(n) {
    step = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); });
    var cur = $('.bk__step.is-active', form);
    anim(cur, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
    if (n === 3) { updateFinal(); }
  }
  form.addEventListener('change', function (e) {
    if (e.target.name === 'day') sessionGuard();
    updateNext(); if (step === 3) updateFinal();
  });
  form.addEventListener('input', function () { if (step === 3) updateFinal(); });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]') && !e.target.closest('[data-next]').disabled) go2(step + 1);
    else if (e.target.closest('[data-back]')) go2(step - 1);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  send.addEventListener('click', function (e) { if (send.getAttribute('aria-disabled') === 'true') { e.preventDefault(); (nameOk() ? phoneIn : nameIn).focus(); updateFinal(); } });
  function bookTreatment(v) {
    var r = v && form.querySelector('input[name="tx"][value="' + v + '"]');
    if (r) { r.checked = true; updateNext(); }
    go2(r ? 2 : 1);
    var target = $('#book');
    window.scrollTo({ top: window.pageYOffset + target.getBoundingClientRect().top - (topbar.offsetHeight + header.offsetHeight + 16), behavior: reduced ? 'auto' : 'smooth' });
  }
  updateNext();

  /* ---------- AI receptionist demo (scripted, offline, answers only from the clinic's own facts) ---------- */
  var fab = $('#ai-fab'), aiPanel = $('#ai-panel'), aiBox = fab.closest('.ai'), log = $('#ai-log'), greeted = false;
  var ANSWERS = {
    hours: function () { var s = status(); return (s.open ? 'Yes, we are open now, until 7 PM today.' : 'We are closed right now.') + ' Medha Dental Care is open Monday to Saturday, 9:30 AM to 7 PM. Sunday is closed.'; },
    where: function () { return 'We are at ' + esc(ADDRESS) + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>'; },
    doctors: function () { return 'Dr Vidhya Parameswaran, MDS, Prosthodontist and Implantologist, is our Chief Consultant. With her: Dr Shobitha, MDS, Oral and Maxillofacial Surgeon; Dr Jerry Jose, MDS, Consultant Orthodontist; and Dr Dileep Kumar, MDS, Pediatric Dentist.'; },
    implants: function () { return 'Yes, dental implants are one of our treatments. Dr Vidhya Parameswaran, our Chief Consultant, is a prosthodontist and implantologist. A check-up comes first to see whether an implant suits you.'; },
    kids: function () { return 'Yes. Pediatric dentistry is one of our treatments, and Dr Dileep Kumar, MDS, is the pediatric dentist on our team.'; },
    book: function () { return 'You can WhatsApp or call us on ' + PHONE_LABEL + ', or use the three-step booking on this page. <a href="' + wa('Hello Medha Dental Care, I would like to book a visit.') + '" target="_blank" rel="noopener">WhatsApp the clinic</a>'; }
  };
  function say(html, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who; m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
    anim(m, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
  }
  function setAi(open) {
    aiPanel.hidden = !open; fab.setAttribute('aria-expanded', String(open));
    aiBox.classList.toggle('is-open', open);
    if (open) {
      anim(aiPanel, [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
      if (!greeted) { greeted = true; say('Hello, welcome to Medha Dental Care. How can I help? Tap a question below.', 'bot'); }
    }
  }
  fab.addEventListener('click', function () { setAi(aiPanel.hidden); });
  $('#ai-x').addEventListener('click', function () { setAi(false); fab.focus(); });
  $('#ai-qs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) return;
    say(esc(b.textContent), 'me');
    var q = b.getAttribute('data-q');
    setTimeout(function () { say(ANSWERS[q](), 'bot'); }, reduced ? 0 : 550);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !aiPanel.hidden && sheet.hidden) setAi(false); });
})();
