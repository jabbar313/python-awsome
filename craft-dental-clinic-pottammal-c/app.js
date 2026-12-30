/* Craft Dental Clinic, Pottammal: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Everything here enhances content that is already readable without JS. */
(function () {
  'use strict';

  var WA_NUMBER = '919387519226';            // the clinic's mobile / WhatsApp (10 digits, starts with 9)
  var OPEN_MIN = 9 * 60 + 30;                // 9:30 AM
  var CLOSE_MIN = 18 * 60 + 30;              // 6:30 PM
  var OPEN_DAYS = [1, 2, 3, 4, 5, 6];        // Monday to Saturday; Sunday closed
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=Craft+Dental+Clinic+AP+Building+Chembaka+Colony+Pottammal+Kozhikode+673016';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var wa = function (text) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text); };

  /* ---------- banner height -> CSS var ---------- */
  var topbar = $('.topbar');
  function syncBanner() { document.documentElement.style.setProperty('--bh', topbar.offsetHeight + 'px'); }
  syncBanner();
  if ('ResizeObserver' in window) new ResizeObserver(syncBanner).observe(topbar);
  else window.addEventListener('resize', syncBanner);

  /* ---------- time in Asia/Kolkata ---------- */
  function ist() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    var h = parseInt(parts.hour, 10) % 24, m = parseInt(parts.minute, 10);
    return { day: wd, min: h * 60 + m, y: +parts.year, mo: +parts.month, d: +parts.day };
  }
  function isOpenDay(d) { return OPEN_DAYS.indexOf(d) !== -1; }

  function statusNow() {
    var t = ist();
    if (isOpenDay(t.day) && t.min >= OPEN_MIN && t.min < CLOSE_MIN) {
      return { open: true, short: 'Open now', long: 'Open now, until 6:30 PM' };
    }
    var when;
    if (isOpenDay(t.day) && t.min < OPEN_MIN) when = 'today';
    else {
      var n = 1, d = (t.day + 1) % 7;
      while (!isOpenDay(d)) { d = (d + 1) % 7; n++; }
      when = n === 1 ? 'tomorrow' : DAY_NAMES[d];
    }
    return { open: false, when: when, short: 'Closed now', long: 'Closed now, opens ' + when + ' at 9:30 AM' };
  }

  function paintStatus() {
    var s = statusNow(), t = ist();
    $$('[data-status]').forEach(function (el) {
      el.textContent = el.getAttribute('data-status') === 'short' ? s.short : s.long;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
    // hours table: highlight today
    $$('.hours__table tr').forEach(function (tr) {
      var today = +tr.getAttribute('data-day') === t.day;
      tr.classList.toggle('is-today', today);
      var th = tr.querySelector('th'), tag = th.querySelector('.today-tag');
      if (today && !tag) { tag = document.createElement('span'); tag.className = 'today-tag'; tag.textContent = 'Today'; th.appendChild(tag); }
      if (!today && tag) tag.remove();
    });
    // day ruler: 8 AM to 8 PM
    var ruler = $('.ruler');
    if (ruler) {
      var pos = (t.min - 480) / 720;
      ruler.classList.toggle('is-closed-day', !isOpenDay(t.day));
      ruler.classList.toggle('has-now', pos >= 0 && pos <= 1);
      ruler.style.setProperty('--now', (Math.max(0, Math.min(1, pos)) * 100).toFixed(2) + '%');
    }
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- motion: hero entrance + scroll reveals (WAAPI, fill backwards: nothing is hidden by CSS) ---------- */
  var EASE = 'cubic-bezier(.2,.75,.2,1)';
  var OPEN_EASE = 'cubic-bezier(.22,1,.36,1)';
  var tileIo = null;
  function rise(el, delay, dist, dur) {
    if (!el.animate) return;
    el.animate([{ opacity: 0, transform: 'translateY(' + (dist || 22) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: dur || 820, delay: delay || 0, easing: EASE, fill: 'backwards' });
  }
  if (!reduce) {
    $$('[data-hero]').forEach(function (el, i) { rise(el, 60 + i * 90, el.classList.contains('hero__card') ? 30 : 18, 900); });

    if ('IntersectionObserver' in window) {
      var below = function (el) { return el.getBoundingClientRect().top > window.innerHeight; };
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          var sibs = $$('[data-reveal]', e.target.parentElement).filter(function (s) { return s.parentElement === e.target.parentElement; });
          rise(e.target, Math.max(0, sibs.indexOf(e.target)) * 110, 24, 860);
        });
      }, { threshold: 0 });
      $$('[data-reveal]').forEach(function (el) { if (below(el)) io.observe(el); });

      // STD-29DEC slow opener: each treatment tile rises, a soft curtain lifts off its 3D picture, then the title and
      // the one-line explanation fade in. Tiles that come into view together open one after another, 150 ms apart.
      // Once per tile, and only for tiles still below the fold at load. WAAPI uses fill: backwards and the CSS curtain
      // only runs under .is-opening, so nothing is hidden by CSS; .is-opening is swapped for .is-open when it is over.
      var openTile = function (t, d) {
        tileIo.unobserve(t);
        t.setAttribute('data-open', String(d));
        t.style.setProperty('--tile-delay', (d + 220) + 'ms');
        t.classList.add('is-opening');
        t.animate([{ opacity: 0, transform: 'translateY(40px) scale(.97)' }, { opacity: 1, transform: 'none' }],
          { duration: 900, delay: d, easing: OPEN_EASE, fill: 'backwards' });
        $$('.tile__kind, .tile__title, .tile__short, .tile__open', t).forEach(function (el, k) {
          el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
            { duration: 700, delay: d + 700 + k * 90, easing: OPEN_EASE, fill: 'backwards' });
        });
        setTimeout(function () { t.classList.remove('is-opening'); t.classList.add('is-open'); }, d + 1500);
      };
      tileIo = new IntersectionObserver(function (entries) {
        entries.filter(function (e) { return e.isIntersecting; })
          .sort(function (a, b) { return a.target.compareDocumentPosition(b.target) & 2 ? 1 : -1; })
          .forEach(function (e, i) { openTile(e.target, i * 150); });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
      $$('.tile').forEach(function (t) { if (below(t)) tileIo.observe(t); });
    }
  }

  /* ---------- treatment filter ---------- */
  var chips = $$('.chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = [];
      $$('.tile').forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) shown.push(t);
      });
      $('#tiles').classList.toggle('is-filtered', f !== 'all');
      if (tileIo) $$('.tile').forEach(function (t) { tileIo.unobserve(t); });   // the filter's own rise replaces the opener
      if (!reduce) shown.forEach(function (t, i) { rise(t, i * 90, 14, 520); });
    });
  });

  /* ---------- STD-29DEC: the "Inside" photo strip moves sideways with the page scroll ----------
     With motion allowed, the section pins (sticky) and page scroll slides the strip: progress 0..1 across the pin maps
     to translate3d(-x), so scrolling down moves it forward and scrolling up moves it back. One passive, rAF-throttled
     scroll listener; the wheel is never intercepted. A sideways swipe or mouse drag on the strip scrolls the page by the
     same distance, and prev/next scroll the page to a frame, so every input stays in step with the strip.
     Reduced motion (or no JS): a plain swipeable snap row, with prev/next scrolling the row itself. */
  var strip = $('#frames');
  if (strip) {
    var psec = $('#clinic'), ppin = $('.photos__pin', psec), view = $('#frames-view');
    var frames = $$('.frame', strip), fNow = $('#frame-now'), fBar = $('#frame-bar');
    var fPrev = $('[data-frame-prev]', psec), fNext = $('[data-frame-next]', psec);
    var pinned = !reduce && typeof requestAnimationFrame === 'function';
    var travel = 0, curX = 0, sraf = 0;
    var padL = function () { return frames[0].offsetLeft; };   // the strip's left padding lines frame 1 up with the column
    var posX = function () { return pinned ? curX : view.scrollLeft; };
    var maxX = function () { return pinned ? travel : view.scrollWidth - view.clientWidth; };
    var frameX = function (i) { return Math.max(0, Math.min(maxX(), frames[i].offsetLeft - padL())); };
    var currentFrame = function () {                            // the frame whose stop is nearest the strip position
      var i = 0, x = posX();
      frames.forEach(function (f, k) { if (Math.abs(frameX(k) - x) < Math.abs(frameX(i) - x)) i = k; });
      return i;
    };
    var stepFrame = function (dir) {                            // the next stop past the current position, either way
      var x = posX(), i = dir > 0 ? frames.length - 1 : 0;
      for (var k = 0; k < frames.length; k++) {
        var j = dir > 0 ? k : frames.length - 1 - k;
        if (dir > 0 ? frameX(j) > x + 4 : frameX(j) < x - 4) { i = j; break; }
      }
      goFrame(i);
    };
    var paintNav = function () {
      var m = maxX();
      fNow.textContent = ('0' + (currentFrame() + 1)).slice(-2);
      fBar.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, posX() / m) : 1).toFixed(4) + ')';
      fPrev.disabled = posX() <= 4;
      fNext.disabled = posX() >= m - 4;
    };
    var goFrame = function (i) {
      i = Math.max(0, Math.min(frames.length - 1, i));
      if (pinned) window.scrollTo({ top: window.pageYOffset + psec.getBoundingClientRect().top + frameX(i), behavior: 'smooth' });
      else view.scrollTo({ left: frameX(i), behavior: reduce ? 'auto' : 'smooth' });
    };
    fPrev.addEventListener('click', function () { stepFrame(-1); });
    fNext.addEventListener('click', function () { stepFrame(1); });

    if (pinned) {
      psec.classList.add('is-pinned');
      // progress is read from the section's live position, so content above changing height never knocks it out of step
      var paintStrip = function () {
        var p = travel ? Math.min(1, Math.max(0, -psec.getBoundingClientRect().top / travel)) : 0;
        curX = p * travel;
        strip.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px, 0, 0)';
        paintNav();
      };
      var measure = function () {
        travel = Math.max(0, strip.offsetWidth - view.clientWidth);
        psec.style.height = (ppin.offsetHeight + travel) + 'px';
        paintStrip();
      };
      window.addEventListener('scroll', function () { if (!sraf) sraf = requestAnimationFrame(function () { sraf = 0; paintStrip(); }); }, { passive: true });
      window.addEventListener('resize', function () { requestAnimationFrame(measure); }, { passive: true });
      window.addEventListener('load', measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      measure();

      // sideways swipe (touch-action: pan-y leaves vertical pans to the browser) or mouse drag -> page scroll, 1:1
      var drag = null;
      var endDrag = function () { drag = null; view.classList.remove('is-dragging'); };
      view.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
      }, { passive: true });
      view.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.on) {
          if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
          drag.on = true;
          view.classList.add('is-dragging');
          try { view.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
        }
        drag.x = e.clientX; drag.y = e.clientY;
        window.scrollBy({ top: -dx, left: 0, behavior: 'instant' });
      }, { passive: true });
      view.addEventListener('pointerup', endDrag, { passive: true });
      view.addEventListener('pointercancel', endDrag, { passive: true });
      // keyboard: with the strip focused, the arrow keys step through the frames
      view.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') stepFrame(1);
        else if (e.key === 'ArrowLeft') stepFrame(-1);
      });
    } else {
      view.addEventListener('scroll', function () { if (!sraf) sraf = requestAnimationFrame(function () { sraf = 0; paintNav(); }); }, { passive: true });
      window.addEventListener('resize', paintNav, { passive: true });
      window.addEventListener('load', paintNav);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(paintNav);
      paintNav();
    }
  }

  /* ---------- side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, closeTimer = null;
  function openSheet(id, opener) {
    var tile = document.querySelector('.tile[data-id="' + id + '"]');
    if (!tile) return;
    clearTimeout(closeTimer);
    lastFocus = opener || tile.querySelector('.tile__open');
    var title = tile.querySelector('.tile__title').textContent;
    $('#sheet-kind').textContent = tile.querySelector('.tile__kind').textContent;
    $('#sheet-title').textContent = title;
    $('#sheet-body').innerHTML = tile.querySelector('.tile__desc').innerHTML;
    $('#sheet-book').setAttribute('data-book', id);
    $('#sheet-wa').href = wa('Hello Craft Dental Clinic, I have a question about: ' + title + '.');
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    void sheet.offsetWidth;                    // commit the closed state so the slide plays
    sheet.classList.add('is-open');
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet(restore) {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () { sheet.hidden = true; }, reduce ? 0 : 380);
    if (restore !== false && lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $$('.tile__open').forEach(function (b) {
    b.addEventListener('click', function () { openSheet(b.closest('.tile').getAttribute('data-id'), b); });
  });
  $$('[data-open]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openSheet(a.getAttribute('data-open'), a); });
  });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (sheet.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
    if (e.key === 'Tab') {                       // keep focus inside the sheet
      var f = $$('button, a[href]', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- booking widget (sends nothing, ends in a wa.me link) ---------- */
  var form = $('#booker');
  var LABEL_FOR = { implants: 'Dental implants', checkup: 'A routine check-up', pain: 'Tooth pain or sensitivity', gums: 'Sore or bleeding gums', broken: 'A chipped or broken tooth', unsure: 'Not sure yet' };
  var SESSIONS = [{ end: 12 * 60 + 30 }, { end: 15 * 60 + 30 }, { end: CLOSE_MIN }];
  var step = 1;

  function buildDays() {
    var box = $('#days'), t = ist(), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(t.y, t.mo - 1, t.d + i));
      var wd = dt.getUTCDay();
      var long = DAY_NAMES[wd] + ', ' + dt.getUTCDate() + ' ' + dt.toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' });
      var mon = dt.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
      var off = !isOpenDay(wd) || (i === 0 && t.min >= SESSIONS[2].end - 30);
      html += '<label class="day"><input type="radio" name="day" value="' + long + '" data-offset="' + i + '"' + (off ? ' disabled' : '') + '>' +
        '<span><b>' + (i === 0 ? 'Today' : i === 1 ? 'Tmrw' : DAY_NAMES[wd].slice(0, 3)) + '</b><strong>' + dt.getUTCDate() + '</strong><i>' + (isOpenDay(wd) ? mon : 'Closed') + '</i></span></label>';
    }
    box.innerHTML = html;
    box.setAttribute('role', 'radiogroup');
    box.setAttribute('aria-label', 'Day');
  }
  function refreshSessions() {
    var picked = form.querySelector('input[name="day"]:checked');
    var today = picked && picked.getAttribute('data-offset') === '0';
    var now = ist().min;
    $$('input[name="session"]', form).forEach(function (inp, i) {
      var off = today && now >= SESSIONS[i].end - 30;
      inp.disabled = off;
      if (off && inp.checked) inp.checked = false;
    });
  }
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function setErr(n, msg) { $('#err-' + n).textContent = msg || ''; }
  function goStep(n, focus) {
    step = n;
    $$('.step', form).forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    $$('.progress li', form).forEach(function (li) { li.classList.toggle('is-on', +li.getAttribute('data-bar') <= n); });
    if (focus !== false) {
      var first = form.querySelector('.step.is-active legend');
      if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); }
    }
    updateLink();
  }
  function digits(s) { return (s || '').replace(/\D/g, ''); }
  function phoneOk(p) { var d = digits(p); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d.length === 10; }
  function updateLink() {
    var go = $('#wa-go');
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var ready = val('treatment') && val('day') && val('session') && name.length >= 2 && phoneOk(phone);
    var msg = 'Hello Craft Dental Clinic, I would like to book a visit.\n' +
      'Treatment: ' + (val('treatment') || 'Not chosen') + '\n' +
      'Day: ' + (val('day') || 'Not chosen') + '\n' +
      'Session: ' + (val('session') || 'Not chosen') + '\n' +
      'Name: ' + (name || '') + '\n' +
      'Phone: ' + (phone || '');
    go.href = wa(msg);
    go.setAttribute('aria-disabled', ready ? 'false' : 'true');
  }

  if (form) {
    buildDays();
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'day') refreshSessions();
      setErr(step, '');
      updateLink();
    });
    form.addEventListener('input', updateLink);
    $$('[data-next]', form).forEach(function (b) {
      b.addEventListener('click', function () {
        if (step === 1 && !val('treatment')) return setErr(1, 'Please choose what the visit is for.');
        if (step === 2 && !val('day')) return setErr(2, 'Please choose a day.');
        if (step === 2 && !val('session')) return setErr(2, 'Please choose a session.');
        setErr(step, '');
        goStep(step + 1);
      });
    });
    $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { setErr(step, ''); goStep(step - 1); }); });
    $('#wa-go').addEventListener('click', function (e) {
      if (this.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
        setErr(3, name.length < 2 ? 'Please add your name.' : !phoneOk(phone) ? 'Please add a 10-digit phone number.' : 'Please complete the earlier steps.');
      }
    });
    goStep(1, false);
  }

  $('#sheet-book').addEventListener('click', function () {
    var id = this.getAttribute('data-book'), label = LABEL_FOR[id];
    var r = label && form.querySelector('input[name="treatment"][value="' + label + '"]');
    if (r) r.checked = true;
    closeSheet(false);
    goStep(2, false);
    document.getElementById('book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { var lg = form.querySelector('.step.is-active legend'); if (lg) lg.focus({ preventScroll: true }); }, reduce ? 0 : 700);
  });

  /* ---------- AI receptionist demo (scripted, answers only from the clinic's facts) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');
  var FRONT_DESK = "I'll pass this to the front desk, or tap <a href=\"" + wa('Hello Craft Dental Clinic, I have a question.') + "\" target=\"_blank\" rel=\"noopener\">WhatsApp</a> to ask the clinic directly.";
  function hoursLine() {
    var s = statusNow();
    return 'The clinic is open Monday to Saturday, 9:30 AM to 6:30 PM. Sunday closed. ' + (s.open ? 'It is open now, until 6:30 PM.' : 'It is closed now and opens ' + s.when + ' at 9:30 AM.');
  }
  var INTENTS = [
    { k: /(price|cost|fee|charge|rate|how much|expensive|discount|offer|insurance)/, a: function () { return 'Fees are not listed on this page. ' + FRONT_DESK; } },
    { k: /(time|timing|hour|open|close|sunday|saturday|today|when)/, a: hoursLine },
    { k: /(where|address|locat|direction|map|reach|find|route|landmark)/, a: function () { return 'Craft Dental Clinic is at AP Building, Chembaka Colony, near Reliance Fresh, Pottammal, Kozhikode, Kerala 673016. <a href="' + MAPS + '" target="_blank" rel="noopener">Open it in Google Maps</a>.'; } },
    { k: /(implant|missing tooth|replace)/, a: function () { return "The clinic's full name is Craft Dental Clinic and Implant Centre. Whether an implant suits you is decided after the dentist examines you. You can book a visit with the form on this page."; } },
    { k: /(doctor|dentist|dr\b|dr\.|antony|thomas|who)/, a: function () { return 'The dentist at Craft Dental Clinic is Dr. Antony Thomas. To check when the doctor is in, call +91 93875 19226 or send a WhatsApp message.'; } },
    { k: /(book|appoint|slot|visit|consult)/, a: function () { return 'Use the booking form on this page: pick a reason, a day and a session, and it opens WhatsApp with your details filled in. Nothing is sent until you press send in WhatsApp.'; } },
    { k: /(mail|email)/, a: function () { return 'The clinic email is <a href="mailto:craftdentalcliniciso@gmail.com">craftdentalcliniciso@gmail.com</a>.'; } },
    { k: /(phone|number|call|contact|whatsapp|mobile|landline)/, a: function () { return 'Mobile and WhatsApp: <a href="tel:+919387519226">+91 93875 19226</a>. Clinic landline: <a href="tel:+914952743975">0495 274 3975</a>.'; } },
    { k: /^(hi|hello|hey|namaskaram|good (morning|afternoon|evening))\b/, a: function () { return 'Hello! I can help with timings, the address, phone numbers and booking a visit.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i].k.test(s)) return INTENTS[i].a();
    return FRONT_DESK;
  }
  function addMsg(html, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function ask(q) {
    q = (q || '').trim();
    if (!q) return;
    addMsg(q, 'me');
    var typing = addMsg('Typing...', 'bot');
    typing.classList.add('msg--typing');
    setTimeout(function () { typing.classList.remove('msg--typing'); typing.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, 520);
  }
  function openChat() {
    cpanel.hidden = false; chat.classList.add('is-open'); fab.setAttribute('aria-expanded', 'true');
    if (!log.children.length) addMsg('Hello, this is the Craft Dental Clinic front desk demo. Ask me about timings, the address, phone numbers or booking.', 'bot');
    input.focus({ preventScroll: true });
  }
  function closeChat() { cpanel.hidden = true; chat.classList.remove('is-open'); fab.setAttribute('aria-expanded', 'false'); fab.focus({ preventScroll: true }); }
  fab.addEventListener('click', openChat);
  $('#chat-x').addEventListener('click', closeChat);
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  cpanel.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeChat(); });
})();
