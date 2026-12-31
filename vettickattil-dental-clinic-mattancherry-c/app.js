// Vettickattil Dental Clinic, concept preview by Tayhami Labs. Vanilla JS, no network calls, nothing is sent anywhere.
// Content renders fully without this file; it only adds motion, the live hours badge, the booking widget and the demos.
(function () {
  'use strict';
  var WA = '918281970848';
  var EASE = 'cubic-bezier(.22,1,.36,1)';
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = mq.matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  function anim(el, frames, opts) { if (reduced || !el.animate) return null; return el.animate(frames, opts); }
  var running = [];
  function track(a) { if (a) running.push(a); return a; }
  // Safety net: any entrance still running after 2.6 s is finished, so nothing can stay half-shown.
  setTimeout(function () { running.forEach(function (a) { if (a.playState !== 'finished') a.finish(); }); }, 2600);

  /* ---------- Fixed banner + header heights ---------- */
  var banner = $('#concept'), head = $('.site-head');
  function setTop() {
    document.documentElement.style.setProperty('--banner-h', banner.offsetHeight + 'px');
    document.documentElement.style.setProperty('--head-h', head.offsetHeight + 'px');
  }
  setTop();
  window.addEventListener('resize', setTop);
  window.addEventListener('scroll', function () { head.classList.toggle('is-scrolled', window.scrollY > 8); }, { passive: true });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('.menu-btn'), nav = $('#nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('use', menuBtn).setAttribute('href', open ? '#i-close' : '#i-menu');
    nav.classList.toggle('is-open', open);
    if (open) $$('a', nav).forEach(function (a, i) { anim(a, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 45, easing: EASE, fill: 'backwards' }); });
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });

  /* ---------- Hours and live status (India time) ---------- */
  // From the clinic's website: Monday to Saturday 9:00 AM to 1:00 PM and 3:00 PM to 8:00 PM; Sunday holiday.
  var SESSIONS = [[9 * 60, 13 * 60], [15 * 60, 20 * 60]];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
      return { day: wd, min: parseInt(parts.hour, 10) * 60 + parseInt(parts.minute, 10) };
    } catch (err) { var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }
  function nextOpenDay(day) { var d = day; do { d = (d + 1) % 7; } while (d === 0); return d; }
  function status() {
    var n = istNow(), open = n.day !== 0;
    if (open && n.min >= SESSIONS[0][0] && n.min < SESSIONS[0][1]) return { state: 'open', text: 'Open now · until 1 PM' };
    if (open && n.min >= SESSIONS[1][0] && n.min < SESSIONS[1][1]) return { state: 'open', text: 'Open now · until 8 PM' };
    if (open && n.min >= SESSIONS[0][1] && n.min < SESSIONS[1][0]) return { state: 'break', text: 'Lunch break · opens 3 PM' };
    if (open && n.min < SESSIONS[0][0]) return { state: 'closed', text: 'Closed · opens 9 AM today' };
    var nd = nextOpenDay(n.day);
    return { state: 'closed', text: 'Closed · opens 9 AM ' + (nd === (n.day + 1) % 7 ? 'tomorrow' : DAYS[nd]) };
  }
  function renderStatus() {
    var s = status(), n = istNow();
    $$('[data-status]').forEach(function (el) { el.setAttribute('data-state', s.state); $('[data-status-text]', el).textContent = s.text; });
    $$('.hours-table tr').forEach(function (tr) {
      var today = parseInt(tr.getAttribute('data-day'), 10) === n.day;
      tr.classList.toggle('is-today', today);
      var th = $('th', tr);
      if (today && !$('.sr-only', th)) th.insertAdjacentHTML('beforeend', '<span class="sr-only"> (today)</span>');
    });
    var th = $('[data-today-hours]');
    if (th) th.innerHTML = n.day === 0 ? 'Closed on Sundays<br>Opens Monday, 9 AM' : '9 AM to 1 PM<br>3 PM to 8 PM';
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro + scroll reveals (nothing hidden in CSS) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    track(anim(el, [{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 90, easing: EASE, fill: 'backwards' }));
  });
  if (!reduced && 'IntersectionObserver' in window) {
    // T-147: the rise is created at load and held at its first frame, like the tiles below, so a fast wheel scroll that
    // brings a card on screen before the observer fires can never show it at full opacity and then drop it to 0.
    var revHeld = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0, a = revHeld.get(el);
        if (a) {
          revHeld.delete(el);
          try { a.effect.updateTiming({ delay: Math.min(sib, 4) * 90 }); a.play(); } catch (err) { a.cancel(); }
        }
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    // Only what is still below the fold animates, so nothing on screen ever blinks.
    $$('.reveal').forEach(function (el) {
      if (el.getBoundingClientRect().top <= window.innerHeight) return;
      var a = anim(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 850, easing: EASE, fill: 'backwards' });
      if (a) { a.pause(); revHeld.set(el, a); }
      io.observe(el);
    });
    window.addEventListener('beforeprint', function () { revHeld.forEach(function (a) { a.cancel(); }); revHeld.clear(); });

    // Treatment tiles: slow opener (design standard, 29 Dec 2026). Each tile rises gently, its 3D picture is unveiled by a
    // soft curtain, then the title and line fade in; tiles open one after another. Once per tile, only below the fold.
    // The rise is created at load and held paused at its first frame, so a tile can never show at full opacity, drop to 0
    // and rise again when the observer fires late (the Elite blink). JS only: with JS off every tile is simply shown.
    var held = new Map();
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        var el = en.target, delay = i * 170, a = held.get(el);
        el.style.setProperty('--tile-delay', (delay + 180) + 'ms');
        if (a) {
          held.delete(el);
          // If anything here fails, cancel the held rise so the tile simply shows.
          try { a.effect.updateTiming({ delay: delay }); a.play(); } catch (err) { a.cancel(); }
        }
        $$('.tx-card__title, .tx-card__desc, .tx-card__who', el).forEach(function (t, k) {
          anim(t, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: delay + 650 + k * 90, easing: EASE, fill: 'backwards' });
        });
        el.classList.add('is-opening');
        tileIo.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
    $$('.tx-card').forEach(function (el) {
      if (el.getBoundingClientRect().top <= window.innerHeight) return;
      var a = anim(el, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1000, easing: EASE, fill: 'backwards' });
      if (a) { a.pause(); held.set(el, a); }
      tileIo.observe(el);
    });
    // Printing (or anything that never scrolls) must not leave held tiles invisible.
    window.addEventListener('beforeprint', function () { held.forEach(function (a) { a.cancel(); }); held.clear(); });
  }

  /* ---------- Specialities: 3D carousel stack turned by the page scroll (T-147) ----------
     With motion allowed, the section pins (the sticky 100svh stage of v3) for about 0.85 of a screen of scroll per card,
     and the scroll turns a ring of the six cards: down turns it forward, up turns it back. The scroll gives a float card
     index; each card holds the front for a moment at its stop, then turns on with a soft ease, and the drawn index glides
     after it (time-based easing), so cards never jump. One passive scroll listener, one read per frame (the section's
     top), then transforms only. Next, Prev, the dots and the arrow keys scroll the page to a card's stop, so scroll and
     stack stay in step; a drag or swipe turns the ring with the pointer and settles one card on by direction. The heading,
     the cards and the controls are fitted to one screen. Reduced motion or no JS: the plain swipeable row of v3. */
  var spec = $('#specialities');
  function specialities(root) {
    var stage = $('.spec-pin', root), headEl = $('.sec-head', root), trk = $('.car-track', root), car = $('.carousel', root);
    var slides = $$('.slide', root), dots = $$('.car-dot', root), controls = $('.car-controls', root), live = $('.car-status', root);
    var prevB = $('.car-prev', root), nextB = $('.car-next', root), mbar = $('.mbar');
    var nowEl = $('[data-spec-now]', root), barEl = $('.car-bar i', root);
    var stack = !reduced && typeof requestAnimationFrame === 'function';
    var n = slides.length, perCard = 1, W = 0, spread = 0, vis = 0, dragF = 0, drag = null, raf = 0, last = 0, index = -1, btnAt = -1;
    var SMIN = 0.7, ROT = 26, VEIL = 0.62, HOLD = 0.16, GLIDE = 110;   // far-card scale, side tilt (deg), haze, hold share, glide (ms)
    controls.hidden = false;
    root.classList.add('is-enhanced');
    if (stack) { root.classList.add('is-pinned'); root.classList.add('is-stack'); }
    var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    var rowStep = function () { return (trk.scrollWidth - trk.clientWidth) / (n - 1) || 1; };
    // Page scroll (or, in the plain row, the row's own scroll) as a float card index 0..n-1.
    function rawF() { return stack ? clamp(-root.getBoundingClientRect().top / perCard, 0, n - 1) : clamp(trk.scrollLeft / rowStep(), 0, n - 1); }
    // Hold each card at its stop for HOLD of the way on both sides, and ease the turn between stops (continuous, no step).
    function dwell(f) {
      var i = Math.floor(f); if (i >= n - 1) return n - 1;
      var t = clamp((f - i - HOLD) / (1 - 2 * HOLD), 0, 1);
      return i + 0.5 - 0.5 * Math.cos(Math.PI * t);
    }
    function current() { return Math.round(rawF()); }
    // The ring: card k sits at angle (k - f) * 60 deg. The front card faces you; its neighbours are turned, smaller, pushed
    // back and moved out to the sides; the card opposite waits straight behind the front one, hidden by it.
    function place(f) {
      var step = 2 * Math.PI / n, s1 = Math.sin(step), depth = W * 0.5;
      for (var k = 0; k < n; k++) {
        var d = k - f; d -= n * Math.round(d / n);
        var ad = Math.abs(d), th = d * step, c = (1 - Math.cos(th)) / 2, sn = Math.sin(th) / s1;
        var x = spread * sn * (1 + 0.28 * clamp(ad - 1, 0, 1)), z = -depth * c, ry = ROT * clamp(sn, -1, 1), sc = 1 - (1 - SMIN) * c;
        var st = slides[k].style;
        st.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')';
        st.zIndex = String(100 - Math.round(c * 40));
        st.setProperty('--veil', (VEIL * c).toFixed(3));
      }
    }
    function mark(f, ci) {
      var i = clamp(Math.round(f), 0, n - 1);
      if (barEl) barEl.style.transform = 'scaleX(' + ((f + 1) / n).toFixed(4) + ')';
      if (ci !== btnAt) { btnAt = ci; prevB.disabled = ci === 0; nextB.disabled = ci === n - 1; }
      if (i === index) return;
      index = i;
      dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      slides.forEach(function (sl, k) { sl.classList.toggle('is-active', k === i); });
      if (nowEl) nowEl.textContent = ('0' + (i + 1)).slice(-2);
    }
    function target(raw) { return clamp(dwell(raw) + dragF, -0.2, n - 0.8); }
    function frame(t) {
      raf = 0;
      var raw = rawF();
      if (stack) {
        var tgt = target(raw), dt = last ? Math.min(64, t - last) : 16;
        vis += (tgt - vis) * (1 - Math.exp(-dt / GLIDE));
        if (Math.abs(tgt - vis) < 0.0015) vis = tgt;   // under 1 px from the stop
        place(vis);
        if (vis !== tgt) { last = t; raf = requestAnimationFrame(frame); } else last = 0;
        mark(clamp(vis, 0, n - 1), Math.round(raw));
      } else mark(raw, Math.round(raw));
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    function secTop() { return window.pageYOffset + root.getBoundingClientRect().top; }
    function go(i) {
      i = clamp(i, 0, n - 1);
      if (live) live.textContent = 'Showing ' + slides[i].getAttribute('aria-label');
      if (stack) {
        // While the stage is pinned the page itself does not move, so jump the scroll to the card's stop at once and let the
        // ring glide there; from outside the pin, scroll smoothly into it.
        var r = root.getBoundingClientRect(), inPin = r.top <= 1 && r.bottom >= window.innerHeight - 1;
        window.scrollTo({ top: Math.round(secTop() + perCard * i), behavior: inPin ? 'instant' : 'smooth' });
        kick();
      } else trk.scrollTo({ left: Math.round(rowStep() * i), behavior: 'auto' });
    }
    function measure() {
      if (stack) {
        var vw = stage.clientWidth, vh = window.innerHeight;
        var barH = mbar && getComputedStyle(mbar).display !== 'none' ? mbar.offsetHeight : 0;
        root.style.setProperty('--spec-pb', (barH + 14) + 'px');
        W = vw < 640 ? Math.min(340, vw - 92) : Math.min(560, Math.max(400, Math.round(vw * 0.4)));
        root.style.setProperty('--card-w', W + 'px');
        // Fit: the picture takes what is left once the header, heading, the tallest card text and the controls are placed.
        var bodyH = 0;
        slides.forEach(function (sl) { bodyH = Math.max(bodyH, $('.slide-body', sl).offsetHeight); });
        var cs = getComputedStyle(stage), room = vh - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        var headH = headEl.offsetHeight + parseFloat(getComputedStyle(headEl).marginBottom), carPad = car.offsetHeight - trk.offsetHeight;
        var ph = Math.round(clamp(room - headH - carPad - bodyH - 6, 104, Math.min(300, Math.round(W * 0.62))));
        root.style.setProperty('--ph', ph + 'px');
        root.style.setProperty('--card-h', (ph + bodyH) + 'px');
        root.style.setProperty('--arrow-y', Math.round(car.offsetTop + 4 + ph / 2 - 22) + 'px');
        perCard = Math.max(420, Math.round(vh * 0.85));
        root.style.height = (stage.offsetHeight + perCard * (n - 1)) + 'px';
        // Side cards peek out by the same share of the screen at every width: wide on desktop, a sliver on phones.
        var half1 = W / 2 * (1 - (1 - SMIN) * 0.25) * Math.cos(ROT * Math.PI / 180);
        spread = clamp(vw / 2 - 4 - half1, W * 0.18, W * 0.62);
        trk.style.perspective = Math.round(W * 2.8) + 'px';
        dragF = 0; vis = dwell(rawF()); last = 0;
        place(vis);
      }
      index = -1; btnAt = -1;
      frame(0);
    }
    prevB.addEventListener('click', function () { go(current() - 1); });
    nextB.addEventListener('click', function () { go(current() + 1); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    root.addEventListener('keydown', function (e) {
      if (e.target.closest('.car-buttons, .car-dots')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
    });
    // Drag (mouse) or swipe (touch): the ring turns with the pointer, then settles one card on by direction (|dx| > 40 px).
    // Vertical finger moves stay native page scrolling (touch-action: pan-y on the track).
    var moved = false;
    trk.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { x0: e.clientX, y0: e.clientY, id: e.pointerId, start: current(), left: trk.scrollLeft, dx: 0, on: false };
    });
    trk.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.on) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        drag.on = true;
        trk.classList.add('is-dragging');
        try { trk.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
      }
      drag.dx = dx;
      if (stack) { dragF = -dx / (W * 0.9); kick(); } else trk.scrollLeft = drag.left - dx;
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      trk.classList.remove('is-dragging');
      if (!d.on) return;
      moved = true; setTimeout(function () { moved = false; }, 0);
      dragF = 0;
      go(d.start + (d.dx < -40 ? 1 : d.dx > 40 ? -1 : 0));
    }
    trk.addEventListener('pointerup', endDrag);
    trk.addEventListener('pointercancel', endDrag);
    // A tap on the card just beside the front one brings it to the front.
    trk.addEventListener('click', function (e) {
      if (!stack || moved) return;
      var k = slides.indexOf(e.target.closest('.slide'));
      if (k >= 0 && Math.abs(k - current()) === 1) go(k);
    });
    if (stack) {
      window.addEventListener('scroll', kick, { passive: true });
      // The cards behind the front one are only moved by transform; load their pictures before the section arrives.
      if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          $$('img', trk).forEach(function (im) { im.loading = 'eager'; });
          near.disconnect();
        }, { rootMargin: '150% 0px' });
        near.observe(root);
      }
    } else {
      trk.addEventListener('scroll', kick, { passive: true });
    }
    window.addEventListener('resize', function () { requestAnimationFrame(measure); });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
  }
  if (spec) specialities(spec);

  /* ---------- Inside the clinic: pinned strip moved by page scroll ----------
     With motion allowed, the section pins and scrolling the page slides the strip left (scrolling up slides it back),
     then releases. One passive, rAF-throttled scroll listener maps progress 0..1 to translate3d. The wheel is never
     intercepted. Reduced motion or no JS: a plain swipeable snap row. Based on the Dr Vivek Amin build. */
  var clinic = $('#clinic'), rooms = $('#rooms');
  if (clinic && rooms) {
    var pin = $('.clinic-pin', clinic), clip = $('.rooms-clip', clinic), frames = $$('.room', rooms);
    var nowEl = $('#clinic-now'), bar = $('#clinic-bar'), prevB = $('[data-room-prev]'), nextB = $('[data-room-next]');
    var pinned = !reduced && typeof requestAnimationFrame === 'function';
    var travel = 0, curX = 0, rraf = 0;
    var posX = function () { return pinned ? curX : clip.scrollLeft; };
    var maxR = function () { return pinned ? travel : clip.scrollWidth - clip.clientWidth; };
    // The counter names the first photo that is at least half in view (the end of the strip names the last one).
    function currentRoom() {
      if (posX() >= maxR() - 4) return frames.length - 1;
      var vw = window.innerWidth, x0 = clip.getBoundingClientRect().left;   // photos slide out under the page margin on the left
      for (var k = 0; k < frames.length; k++) {
        var r = frames[k].getBoundingClientRect(), seen = Math.min(r.right, vw) - Math.max(r.left, x0);
        if (seen >= r.width * 0.5) return k;
      }
      return 0;
    }
    function paintRooms() {
      var m = maxR();
      nowEl.textContent = ('0' + (currentRoom() + 1)).slice(-2);
      bar.style.transform = 'scaleX(' + (m ? Math.max(0.12, posX() / m) : 1).toFixed(4) + ')';
      prevB.disabled = posX() <= 4;
      nextB.disabled = posX() >= m - 4;
    }
    function frameX(i) { return Math.max(0, Math.min(maxR(), frames[i].offsetLeft)); }
    function goRoom(i) {
      i = Math.max(0, Math.min(frames.length - 1, i));
      if (pinned) window.scrollTo({ top: window.pageYOffset + clinic.getBoundingClientRect().top + frameX(i), behavior: 'smooth' });
      else clip.scrollTo({ left: frames[i].offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
    }
    // Step from the photo the counter names, skipping photos that share the strip's clamped end spot, so no press is a no-op.
    prevB.addEventListener('click', function () { var x = posX(), k = currentRoom() - 1; while (k > 0 && frameX(k) >= x - 4) k--; goRoom(k); });
    nextB.addEventListener('click', function () { var x = posX(), k = currentRoom() + 1; while (k < frames.length - 1 && frameX(k) <= x + 4) k++; goRoom(k); });
    if (pinned) {
      clinic.classList.add('is-pinned');
      var paintPin = function () {
        var p = travel ? Math.min(1, Math.max(0, -clinic.getBoundingClientRect().top / travel)) : 0;
        curX = p * travel;
        rooms.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px,0,0)';
        paintRooms();
      };
      var measure = function () {
        var right = Math.max(16, (window.innerWidth - pin.clientWidth) / 2 + 24);
        travel = Math.max(0, rooms.scrollWidth - clip.clientWidth + right);
        clinic.style.height = (pin.offsetHeight + travel) + 'px';
        paintPin();
      };
      window.addEventListener('scroll', function () { if (!rraf) rraf = requestAnimationFrame(function () { rraf = 0; paintPin(); }); }, { passive: true });
      window.addEventListener('resize', function () { requestAnimationFrame(measure); });
      window.addEventListener('load', measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      measure();
      // Frames off to the side sit behind the clip, where native lazy-loading would fetch them late. Load them early.
      if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          $$('img', rooms).forEach(function (im) { im.loading = 'eager'; });
          near.disconnect();
        }, { rootMargin: '150% 0px' });
        near.observe(clinic);
      }
    } else {
      clip.addEventListener('scroll', function () { if (!rraf) rraf = requestAnimationFrame(function () { rraf = 0; paintRooms(); }); }, { passive: true });
      window.addEventListener('resize', paintRooms);
      paintRooms();
    }
  }

  /* ---------- Treatment sheet (opens slowly from the side; from the bottom on phones) ---------- */
  var TX = {
    implants: { t: 'Dental implants', k: 'Implantology', img: 'implants', who: 'Dr. Biju Philip, MDS, PGCOI. Postgraduate in oral implantology, Manipal University.',
      p: ['A dental implant is an artificial tooth root, usually made of titanium, that holds one or more new teeth. It can replace a single missing tooth or support a bridge, or a full or partial denture, and it does not rely on the teeth next to it.',
          'Typical steps at the clinic: the implant is placed in the jaw bone, a temporary tooth is fitted over it straight away, and the permanent one is fixed after about three months.'] },
    gum: { t: 'Specialised gum treatment', k: 'Periodontics', img: 'periodontal', who: 'Dr. Biju Philip, MDS, Periodontist.',
      p: ['Gum disease affects the tissues that hold the teeth. Gingivitis affects only the gums; periodontitis, the advanced form, can loosen teeth over time.',
          'Watch for bleeding while brushing, bad breath, red or bluish gums and stains that brushing cannot remove. Treatment can include scaling and root planing, flap surgery, regeneration procedures, laser biostimulation and root coverage for exposed roots.'] },
    laser: { t: 'Laser gum depigmentation', k: 'Laser therapy', img: 'depigmentation', who: 'Dr. Biju Philip, MDS, Periodontist.',
      p: ['Gums that look black or brown can be lightened towards a pale pink using a laser.',
          'The clinic is equipped for complete gum care, including laser treatment, under Dr. Biju Philip.'] },
    ortho: { t: 'Orthodontics and aligners', k: 'Orthodontics', img: 'orthodontics', who: 'Dr. Susha Miriam Biju, MDS (Orthodontics), full time in the clinic.',
      p: ['Orthodontics corrects teeth that are out of line and an uneven bite between the jaws. Age is not a barrier: it suits children and adults, and works most precisely when problems are spotted early, while a child is still growing.',
          'Options include functional appliances for growing children, tooth-coloured ceramic brackets, self-ligating brackets, conventional braces, clear aligners and lingual braces fitted behind the teeth.'] },
    rct: { t: 'Root canal therapy', k: 'Endodontics', img: 'restorative', who: 'Dr. Biju Philip, MDS.',
      p: ['Tooth decay starts as a brown or black mark and often causes no symptoms at first. As it spreads it brings sensitivity, and it can reach the nerve inside the tooth.',
          'Root canal therapy cleans out the inside of the tooth and seals it, so the tooth can be kept instead of removed.'] },
    ceramics: { t: 'Metal-free ceramics', k: 'Crowns and bridges', img: 'prosthetic', who: 'Dr. Biju Philip, MDS.',
      p: ['Metal-free crowns and bridges are made entirely of tooth-coloured ceramic, with no metal underneath.',
          'The clinic has its own integrated dental laboratory.'] },
    imaging: { t: 'Digital imaging, OPG and RVG', k: 'Diagnostics', img: 'radiographs', who: 'Taken at the clinic.',
      p: ['The clinic has digital dental imaging on site: an orthopantomogram (OPG), which shows the whole mouth in one picture, and a radiovisiograph (RVG) for close views of single teeth.',
          'Scans are taken right at the clinic, so there is no separate trip to an imaging centre.'] },
    whitening: { t: 'Tooth whitening', k: 'Cosmetic care', img: 'cosmetic', who: 'Dr. Susha Miriam Biju, MDS.',
      p: ['Tooth whitening lightens teeth that have become stained or darker over time.',
          'The doctor checks your teeth first to see whether whitening suits you.'] },
    kids: { t: "Children's dentistry", k: 'Paediatric dentistry', img: 'paediatric', who: 'Dr. Susha Miriam Biju, MDS.',
      p: ['Dental care for children, from check-ups to early orthodontic help.',
          'Early appliances can guide the teeth and jaws while a child is still growing.'] }
  };
  var sheet = $('#sheet'), panel = $('.sheet-panel', sheet), lastTrigger = null, closeT = 0;
  function openSheet(id, trigger) {
    var t = TX[id]; if (!t) return;
    clearTimeout(closeT);
    lastTrigger = trigger;
    $('[data-s-title]', sheet).textContent = t.t;
    $('[data-s-kicker]', sheet).textContent = t.k;
    $('[data-s-text]', sheet).innerHTML = t.p.map(function (s) { return '<p>' + s + '</p>'; }).join('');
    $('[data-s-who]', sheet).textContent = 'Who does it: ' + t.who;
    $('[data-s-webp]', sheet).setAttribute('srcset', 'assets/3d/' + t.img + '.webp');
    $('[data-s-img]', sheet).setAttribute('src', 'assets/3d/' + t.img + '.jpg');
    $('[data-s-wa]', sheet).href = wa('Hello Vettickattil Dental Clinic, I would like to ask about ' + t.t.toLowerCase() + '.');
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    void panel.offsetWidth;
    sheet.classList.add('is-open');
    panel.scrollTop = 0;
    setTimeout(function () { $('.sheet-close', sheet).focus({ preventScroll: true }); }, 60);
    if (!reduced) $$('.sheet-pic, .eyebrow, h3, .sheet-text p, .sheet-who, .btn, .sheet-note', panel).forEach(function (el, i) {
      anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 140 + i * 55, easing: EASE, fill: 'backwards' });
    });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    closeT = setTimeout(function () { sheet.hidden = true; }, reduced ? 0 : 560);
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }
  $$('.tx-card').forEach(function (c) { c.addEventListener('click', function () { openSheet(c.getAttribute('data-tx'), c); }); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (sheet.hidden) return;
    if (e.key === 'Escape') closeSheet();
    if (e.key === 'Tab') {
      var f = $$('a[href], button', panel); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Booking widget: 3 taps, ends in a WhatsApp link. Sends nothing itself. ---------- */
  var form = $('[data-widget]');
  if (form) {
    var daysBox = $('[data-days]', form), send = $('[data-w-send]', form), label = $('[data-w-label]', form), bars = $$('.w-steps i');
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var n = istNow(), base = new Date(), html = '', count = 0;
    for (var d = 0; count < 6 && d < 10; d++) {
      var dt = new Date(base.getTime() + d * 864e5), wd = (n.day + d) % 7;
      if (wd === 0) continue;
      if (d === 0 && n.min >= SESSIONS[1][1] - 30) continue;
      var name = d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : SHORT[wd] + ' ' + dt.getDate() + ' ' + MON[dt.getMonth()];
      var full = d === 0 ? 'today' : d === 1 ? 'tomorrow' : DAYS[wd] + ' ' + dt.getDate() + ' ' + MON[dt.getMonth()];
      html += '<label><input type="radio" name="w-day" value="' + full + '"><span>' + name + '</span></label>';
      count++;
    }
    daysBox.innerHTML = html;
    function refresh() {
      var tx = $('input[name="w-tx"]:checked', form), day = $('input[name="w-day"]:checked', form), tm = $('input[name="w-time"]:checked', form);
      var done = [tx, day, tm].filter(Boolean).length;
      bars.forEach(function (b, i) { b.classList.toggle('on', i < Math.max(1, done)); });
      var msg = 'Hello Vettickattil Dental Clinic, I would like to book ' + (tx ? tx.value : 'an appointment') +
        (day ? ', ' + day.value : '') + (tm ? ', in the ' + tm.value : '') + '. Please confirm a time. My name is ';
      send.href = wa(msg);
      label.textContent = done === 3 ? 'Send request on WhatsApp' : 'Send on WhatsApp · ' + done + '/3';
    }
    form.addEventListener('change', refresh);
    refresh();
  }

  /* ---------- AI receptionist demo: scripted, offline, facts only ---------- */
  var ai = $('[data-ai]');
  if (ai) {
    var fab = $('.ai-fab', ai), aiPanel = $('.ai-panel', ai), log = $('.ai-log', ai);
    var A = {
      hours: function () { return 'Monday to Saturday, 9 AM to 1 PM and 3 PM to 8 PM. Closed on Sundays. Right now: ' + status().text.replace(' · ', ', ') + '.'; },
      where: function () { return 'Moulana Azad Road, Panayapilly East, Kappalandimukku, Mattancherry, Kochi 682002. The Visit section has a Google Maps button.'; },
      implant: function () { return 'Dental implants are done by Dr. Biju Philip, MDS, PGCOI, periodontist and oral implantologist, with a postgraduate qualification in oral implantology from Manipal University.'; },
      braces: function () { return 'Yes. The clinic says age is not a barrier for orthodontic treatment. Dr. Susha Miriam Biju, MDS, is the orthodontist, and options include ceramic braces, clear aligners and lingual braces.'; },
      price: function () { return 'I cannot quote prices here. The doctor advises after a check-up, and the clinic can answer cost questions on WhatsApp or by phone.'; },
      book: function () { return 'Send a WhatsApp message to +91 82819 70848 or call 0484 222 0848. The clinic asks that every visit is booked as an appointment.'; }
    };
    var Q = {};
    $$('.ai-qs button', ai).forEach(function (b) { Q[b.getAttribute('data-q')] = b.textContent; });
    function setAi(open) {
      fab.setAttribute('aria-expanded', String(open));
      aiPanel.hidden = !open;
      if (open) anim(aiPanel, [{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
      if (open) $('.ai-qs button', ai).focus({ preventScroll: true }); else fab.focus({ preventScroll: true });
    }
    // The assistant button appears once the hero is passed, so it never covers the hero tiles, and it steps aside while
    // the specialities strip is on screen, so it never covers slide text or the strip's controls.
    var showFab = function () {
      var r = spec ? spec.getBoundingClientRect() : null, onStrip = r && r.top < window.innerHeight && r.bottom > 0;
      ai.hidden = (window.scrollY < window.innerHeight * 0.7 || onStrip) && aiPanel.hidden;
    };
    window.addEventListener('scroll', showFab, { passive: true });
    window.addEventListener('resize', showFab);
    showFab();
    fab.addEventListener('click', function () { setAi(aiPanel.hidden); });
    $('.ai-close', ai).addEventListener('click', function () { setAi(false); });
    function add(cls, text) { var p = document.createElement('p'); p.className = 'msg ' + cls; p.textContent = text; log.appendChild(p); log.scrollTop = log.scrollHeight; return p; }
    $$('.ai-qs button', ai).forEach(function (b) {
      b.addEventListener('click', function () {
        var q = b.getAttribute('data-q');
        add('msg--me', Q[q]);
        var t = document.createElement('p'); t.className = 'msg msg--bot msg--typing'; t.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(t); log.scrollTop = log.scrollHeight;
        setTimeout(function () { t.remove(); add('msg--bot', A[q]()); }, reduced ? 0 : 650);
      });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !aiPanel.hidden && sheet.hidden) setAi(false); });
  }
})();
