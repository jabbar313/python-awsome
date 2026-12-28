/* Elite Dentistry, Balmatta: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '919902608077';
  var PHONE_LABEL = '+91 99026 08077';
  var ADDRESS = "Milestone 25, 212, 2nd Floor, Collector's Gate, Balmatta, Mangaluru 575002";
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent("Elite Dentistry, Milestone 25, Collector's Gate, Balmatta, Mangaluru 575002");
  var HOURS_TEXT = 'Monday to Saturday, 10:00 AM to 12:30 PM and 3:00 PM to 7:30 PM. Sunday closed.';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Fixed top offset ---------- */
  var top = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header condense (IntersectionObserver, no scroll listener) ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:80px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) $$('a', nav).forEach(function (a, i) { anim(a, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 50, easing: EASE, fill: 'backwards' }); });
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Time in Asia/Kolkata ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  var M_OPEN = 600, M_CLOSE = 750, E_OPEN = 900, E_CLOSE = 1170;
  function status() {
    var t = istNow(), d = t.day, m = t.mins;
    if (d !== 0 && m >= M_OPEN && m < M_CLOSE) return { open: true, text: 'Open now, until 12:30 PM', short: 'Open until 12:30 PM' };
    if (d !== 0 && m >= E_OPEN && m < E_CLOSE) return { open: true, text: 'Open now, until 7:30 PM', short: 'Open until 7:30 PM' };
    if (d !== 0 && m < M_OPEN) return { open: false, text: 'Closed now, opens at 10:00 AM', short: 'Opens 10:00 AM' };
    if (d !== 0 && m >= M_CLOSE && m < E_OPEN) return { open: false, text: 'Closed now, opens at 3:00 PM', short: 'Opens 3:00 PM' };
    if (d === 6 || d === 0) return { open: false, text: 'Closed now, opens Monday at 10:00 AM', short: 'Opens Mon 10:00 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 10:00 AM', short: 'Opens 10:00 AM' };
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

  /* ---------- Hero intro + scroll reveal (no opacity baked in CSS) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 110, easing: EASE, fill: 'backwards' });
  });
  anim($('.hero__visual'), [{ opacity: 0, transform: 'translateY(24px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: 200, easing: EASE, fill: 'backwards' });
  $$('.hero-chip').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 900 + i * 180, easing: EASE, fill: 'backwards' });
  });

  /* ---------- Hero tooth: pointer-parallax tilt (desktop, fine pointer, motion allowed) ---------- */
  var heroVis = $('.hero__visual');
  if (!reduced && heroVis && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)').matches) {
    var heroSec = $('.hero'), tiltRaf = 0, px = 0, py = 0;
    var tilt = function () {
      tiltRaf = 0;
      heroVis.style.setProperty('--tilt-x', (py * -4).toFixed(2) + 'deg');
      heroVis.style.setProperty('--tilt-y', (px * 5).toFixed(2) + 'deg');
      heroVis.style.setProperty('--par-x', (px * -8).toFixed(1) + 'px');
      heroVis.style.setProperty('--par-y', (py * -6).toFixed(1) + 'px');
    };
    heroSec.addEventListener('pointermove', function (e) {
      var r = heroVis.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width));
      py = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height));
      if (!tiltRaf) tiltRaf = requestAnimationFrame(tilt);
    });
    heroSec.addEventListener('pointerleave', function () { px = py = 0; if (!tiltRaf) tiltRaf = requestAnimationFrame(tilt); });
  }

  if (!reduced && 'IntersectionObserver' in window) {
    var targets = $$('.reveal, .person');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: Math.min(sib, 5) * 70, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 12% 0px', threshold: 0 });
    // Only animate what is still below the fold, so nothing on screen ever blinks.
    targets.forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });
    // Treatment tiles: slow opener. Each tile rises gently, then its 3D picture is unveiled by a soft curtain,
    // one after another (King, 27 Dec 2026). Runs once per tile, only for tiles still below the fold.
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        var el = en.target, delay = i * 260;
        el.style.setProperty('--tile-delay', (delay + 250) + 'ms');
        anim(el, [{ opacity: 0, transform: 'translateY(48px) scale(.97)' }, { opacity: 1, transform: 'none' }],
             { duration: 1500, delay: delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
        el.classList.add('is-opening');
        tileIo.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
    $$('.tx-card').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Team credentials expand ---------- */
  $$('.creds-btn').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', 'false');
    panel.classList.add('is-collapsed');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('is-collapsed', !open);
      if (open) $$('li', panel).forEach(function (li, i) { anim(li, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: i * 40, easing: EASE, fill: 'backwards' }); });
    });
  });

  /* ---------- Treatments data ---------- */
  var DOCS = {
    nandish: ['Dr. Nandish Shetty', 'Orthodontist, MDS, FWFO, Tweed Cert (USA)', 'NS'],
    neeraj: ['Dr. Neeraj Sunil', 'Consultant Orthodontist and Clear Aligners', 'NS'],
    rakshith: ['Dr. Rakshith Hegde', 'Prosthodontist and Implantologist', 'RH'],
    sharan: ['Dr. Sharan Sargod', 'Paediatric and Preventive Dentist', 'SS'],
    nithin: ['Dr. Nithin Suvarna', 'Endodontist (root canal treatment)', 'NS'],
    rajesh: ['Dr. Rajesh Kashyap', 'Periodontist', 'RK'],
    jagdish: ['Dr. Jagdish Chandra', 'Oral and Maxillofacial Surgeon', 'JC'],
    devika: ['Dr. Devika N Shetty', 'Oral Medicine and Radiology, MDS, ILAMED Cert (Germany)', 'DS'],
    general: ['General dentists', 'Dr. Shivani Shetty, Dr. Vinisha, Dr. Anu Joseph', 'GD']
  };
  var TX = {
    restorative: { name: 'Restorative procedures', book: 'Restorative procedures', docs: ['nithin', 'general'], desc: 'Fillings, root canal treatment and crowns that repair teeth affected by decay, cracks or wear.', note: 'Root canal treatment is seen by Dr. Nithin Suvarna, the endodontist. Fillings and routine repairs are handled by the general dentists.' },
    prosthetic: { name: 'Prosthetic procedures', book: 'Prosthetic procedures', docs: ['rakshith'], desc: 'Crowns, bridges and dentures that replace missing teeth or rebuild badly damaged ones.' },
    surgical: { name: 'Surgical procedures', book: 'Surgical procedures', docs: ['jagdish'], desc: 'Tooth extractions, including wisdom teeth, and other minor surgery of the mouth and jaws.' },
    periodontal: { name: 'Periodontal procedures', book: 'Periodontal procedures', docs: ['rajesh'], desc: 'Diagnosis and treatment of gum conditions, including deep cleaning of the gums and the tissues that hold teeth in place.' },
    paediatric: { name: 'Paediatric and preventive care', book: 'Paediatric and preventive care', docs: ['sharan'], desc: 'Dental care for children, plus check-ups, cleaning and preventive steps that protect teeth at every age.' },
    orthodontics: { name: 'Orthodontics', book: 'Orthodontics', docs: ['nandish', 'neeraj'], desc: 'Braces and clear aligners that move teeth into line and correct how the upper and lower teeth meet.', note: 'Dr. Nandish Shetty is a certified Invisalign provider. Dr. Neeraj Sunil is a consultant orthodontist for clear aligners.' },
    implant: { name: 'Implant procedures', book: 'Implant procedures', docs: ['rakshith'], desc: 'Dental implants: a fixed post placed in the jaw that carries a crown, bridge or denture to replace missing teeth.' },
    cosmetic: { name: 'Cosmetic procedures', book: 'Cosmetic procedures', docs: ['devika'], desc: 'Treatments focused on how teeth look, such as tooth-coloured fillings, veneers and planning a change to the smile.', note: 'Dr. Devika N Shetty holds a Fellowship in Aesthetic Dentistry (ILAMED, University of Greifswald).' },
    radiographs: { name: 'Radiographs', book: 'Radiographs', docs: ['devika'], desc: 'Dental X-rays that show what cannot be seen in a routine examination, used to diagnose and plan treatment.', note: 'Dr. Devika N Shetty also diagnoses pre-cancerous oral conditions, oral cancer and TMJ disorders.' }
  };

  /* ---------- Treatment filter ---------- */
  var chips = $$('#tx-chips .chip'), cards = $$('#tx-grid .tx-card'), count = $('#tx-count');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter'), shown = 0;
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
      cards.forEach(function (card) {
        var match = f === 'all' || card.getAttribute('data-tags').split(' ').indexOf(f) > -1;
        card.hidden = !match;
        if (match) { anim(card, [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: shown * 55, easing: EASE, fill: 'backwards' }); shown++; }
      });
      count.textContent = f === 'all' ? 'Showing all 9 treatment areas' : 'Showing ' + shown + ' of 9 treatment areas for "' + chip.textContent + '"';
    });
  });

  /* ---------- Treatment sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null;
  function openSheet(id, trigger) {
    var t = TX[id]; if (!t) return;
    lastFocus = trigger || document.activeElement;
    // Reuse the card's own 3D picture, shown larger as the sheet's cover.
    var media = trigger && $('.tx-card__media', trigger), pic = '';
    if (media) { var m = media.cloneNode(true); m.className = 'sheet__media'; $('img', m).setAttribute('loading', 'eager'); pic = m.outerHTML; }
    body.innerHTML =
      '<div class="sheet__hero">' + pic + '<h2 class="sheet__title" id="sheet-title">' + esc(t.name) + '</h2><p class="sheet__desc">' + esc(t.desc) + '</p></div>' +
      '<p class="sheet__label">Who sees this</p><div class="sheet__docs">' +
      t.docs.map(function (k) { var d = DOCS[k]; return '<div class="sheet__doc"><span class="mono" aria-hidden="true">' + d[2] + '</span><div><strong>' + esc(d[0]) + '</strong><span>' + esc(d[1]) + '</span></div></div>'; }).join('') + '</div>' +
      (t.note ? '<p class="sheet__note">' + esc(t.note) + '</p>' : '') +
      '<div class="sheet__ctas"><button class="btn btn--ink" type="button" data-book="' + id + '">Book this treatment</button>' +
      '<a class="btn btn--ghost" href="' + wa('Hello Elite Dentistry, I have a question about ' + t.name.toLowerCase() + '.') + '" target="_blank" rel="noopener">Ask on WhatsApp</a></div>';
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    anim(panel, [{ opacity: 0, transform: mobile ? 'translateY(40px)' : 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 950, easing: EASE });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: EASE });
    var sm = $('.sheet__media img', panel); if (sm) anim(sm, [{ transform: 'scale(1.12)', filter: 'blur(5px)' }, { transform: 'none', filter: 'none' }], { duration: 1400, easing: 'cubic-bezier(.16,1,.3,1)' });
    panel.focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    // stop the slow opening animations first, so Close works even while the panel is still opening
    if (panel.getAnimations) panel.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var done = function () { sheet.hidden = true; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    var a = anim(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px)' }], { duration: 220, easing: 'cubic-bezier(.4,0,1,1)' });
    // fallback timer: the sheet always closes, even if a busy device delays the animation finishing
    var closed = false, once = function () { if (closed) return; closed = true; done(); };
    if (a) { a.onfinish = once; setTimeout(once, 300); } else once();
  }
  cards.forEach(function (card) { card.addEventListener('click', function () { openSheet(card.getAttribute('data-id'), card); }); });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeSheet();
    var b = e.target.closest('[data-book]');
    if (b) { var id = b.getAttribute('data-book'); closeSheet(); setTimeout(function () { bookTreatment(TX[id].book); }, 240); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Booking widget (sends nothing) ---------- */
  var form = $('#booker'), steps = $$('.step', form), inds = $$('.steps__item', form), cur = 1;
  var daysWrap = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go'), summary = $('#summary');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function buildDays() {
    var t = istNow(), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = MONTHS[dt.getUTCMonth()];
      var closed = wd === 0 || (i === 0 && t.mins >= E_CLOSE);
      var label = DAY_NAMES[wd] + ', ' + dd + ' ' + mo + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '');
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-today="' + (i === 0) + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (wd === 0 ? ', closed' : '') + '">' +
        '<span><span class="day__w">' + (i === 0 ? 'Today' : WD[wd]) + '</span><span class="day__d">' + dd + '</span><span class="day__m">' + mo + '</span></span></label>';
    }
    daysWrap.innerHTML = html;
  }
  buildDays();

  function sessionGuard() {
    var day = form.querySelector('input[name="day"]:checked'), t = istNow();
    var isToday = day && day.getAttribute('data-today') === 'true';
    $$('input[name="session"]', form).forEach(function (s, i) {
      var end = i === 0 ? M_CLOSE : E_CLOSE;
      s.disabled = !!(isToday && t.mins >= end);
      if (s.disabled && s.checked) s.checked = false;
    });
  }
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function phoneOk() { var d = phoneIn.value.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return /^[6-9]\d{9}$/.test(d); }
  function nameOk() { return nameIn.value.trim().length >= 2; }

  function updateNext() {
    var n1 = $('[data-step="1"] [data-next]', form), n2 = $('[data-step="2"] [data-next]', form);
    n1.disabled = !val('treatment');
    n2.disabled = !(val('day') && val('session'));
  }
  function message() {
    return 'Hello Elite Dentistry, I would like to book an appointment.\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Preferred day: ' + val('day') + '\n' +
      'Session: ' + val('session') + '\n' +
      'Name: ' + nameIn.value.trim() + '\n' +
      'Phone: ' + phoneIn.value.trim();
  }
  function updateFinal() {
    var ok = nameOk() && phoneOk();
    waGo.href = wa(message());
    waGo.setAttribute('aria-disabled', String(!ok));
    summary.innerHTML = '<dl><dt>Treatment</dt><dd>' + esc(val('treatment')) + '</dd><dt>Day</dt><dd>' + esc(val('day')) + '</dd><dt>Session</dt><dd>' + esc(val('session')) + '</dd>' +
      (nameIn.value.trim() ? '<dt>Name</dt><dd>' + esc(nameIn.value.trim()) + '</dd>' : '') +
      (phoneIn.value.trim() ? '<dt>Phone</dt><dd>' + esc(phoneIn.value.trim()) + '</dd>' : '') + '</dl>';
  }
  function go(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); });
    var active = $('.step.is-active', form);
    anim(active, [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
    if (n === 3) updateFinal();
  }
  form.addEventListener('change', function (e) {
    if (e.target.name === 'day') sessionGuard();
    updateNext();
  });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) { go(Math.min(3, cur + 1)); }
    if (e.target.closest('[data-back]')) { go(Math.max(1, cur - 1)); }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  [nameIn, phoneIn].forEach(function (inp) {
    inp.addEventListener('input', function () {
      if (inp.getAttribute('aria-invalid') === 'true') validate(inp);
      updateFinal();
    });
    inp.addEventListener('blur', function () { if (inp.value) validate(inp); });
  });
  function validate(inp) {
    var ok = inp === nameIn ? nameOk() : phoneOk();
    var err = document.getElementById(inp.id + '-err');
    inp.setAttribute('aria-invalid', String(!ok));
    if (ok) inp.removeAttribute('aria-describedby'); else inp.setAttribute('aria-describedby', err.id);
    err.hidden = ok;
    return ok;
  }
  waGo.addEventListener('click', function (e) {
    var a = validate(nameIn), b = validate(phoneIn);
    if (!(a && b)) { e.preventDefault(); (a ? phoneIn : nameIn).focus(); }
  });
  function bookTreatment(value) {
    var r = form.querySelector('input[name="treatment"][value="' + value + '"]');
    if (r) { r.checked = true; updateNext(); go(2); }
    document.getElementById('book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  go(1);
  updateNext();

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chatFab = $('#chat-fab'), chatPanel = $('#chat-panel'), chatX = $('#chat-x'), log = $('#chat-log'), chatForm = $('#chat-form'), chatIn = $('#chat-in');
  var greeted = false;
  function setChat(open) {
    chatPanel.hidden = !open;
    chatFab.setAttribute('aria-expanded', String(open));
    if (open) {
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
      if (!greeted) { greeted = true; bot("Hello, I'm the Elite Dentistry assistant. Ask me about timings, the address, treatments, which doctor to see, or how to book.", true); }
      setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 60);
    } else chatFab.focus({ preventScroll: true });
  }
  chatFab.addEventListener('click', function () { setChat(true); });
  // On phones, tuck the chat bubble away while the booking widget is on screen so it never covers the form buttons.
  var chatRoot = $('#chat');
  new IntersectionObserver(function (e) { chatRoot.classList.toggle('is-tucked', e[0].isIntersecting); }, { rootMargin: '-15% 0px -15% 0px' }).observe(form);
  chatX.addEventListener('click', function () { setChat(false); });

  function add(cls, html) {
    var el = document.createElement('div');
    el.className = 'msg ' + cls;
    el.innerHTML = html;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    anim(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    return el;
  }
  function bot(html, instant) {
    if (instant || reduced) { add('msg--bot', html); return; }
    var typing = add('msg--bot msg--typing', '<i></i><i></i><i></i>');
    typing.setAttribute('aria-label', 'Typing');
    setTimeout(function () { typing.remove(); add('msg--bot', html); }, 650);
  }
  var waLink = function (t, label) { return '<a href="' + wa(t) + '" target="_blank" rel="noopener">' + (label || 'WhatsApp the front desk') + '</a>'; };
  var docLine = function (k) { return '<strong>' + DOCS[k][0] + '</strong> (' + DOCS[k][1] + ')'; };
  var RULES = [
    { k: /\b(pain|ache|aching|swell|swelling|bleed|bleeding|emergenc|urgent|hurt|hurts|broken|injur)/, a: function () { return "I can't advise on symptoms here. Please call the clinic on <a href=\"tel:+" + PHONE + '">' + PHONE_LABEL + '</a> or ' + waLink('Hello Elite Dentistry, I need help with a dental problem.') + ' so the front desk can help you quickly.'; } },
    { k: /(price|cost|fee|fees|charge|rate|how much|insurance)/, a: function () { return "Fees aren't listed on this page. The front desk can help with that on <a href=\"tel:+" + PHONE + '">' + PHONE_LABEL + '</a>, or ' + waLink('Hello Elite Dentistry, I have a question about treatment fees.', 'tap WhatsApp') + '.'; } },
    { k: /(brace|aligner|invisalign|straight|crooked|orthodont|bite)/, a: function () { return 'Orthodontics (braces and clear aligners) is seen by ' + docLine('nandish') + ', a certified Invisalign provider, and ' + docLine('neeraj') + '.'; } },
    { k: /(implant|missing tooth|missing teeth|denture|bridge|crown|prosth)/, a: function () { return 'Implants, crowns, bridges and dentures are seen by ' + docLine('rakshith') + '.'; } },
    { k: /(kid|child|children|baby|son|daughter|paediatric|pediatric|toddler)/, a: function () { return "Children's dentistry and preventive care is seen by " + docLine('sharan') + '.'; } },
    { k: /(root canal|rct|endodont)/, a: function () { return 'Root canal treatment is seen by ' + docLine('nithin') + '.'; } },
    { k: /(gum|periodont|deep clean)/, a: function () { return 'Gum (periodontal) care is seen by ' + docLine('rajesh') + '.'; } },
    { k: /(extract|wisdom|surgery|surgical|remove a tooth|jaw)/, a: function () { return 'Extractions, wisdom teeth and other oral surgery are seen by ' + docLine('jagdish') + '.'; } },
    { k: /(x-ray|xray|x ray|radiograph|scan|oral cancer|tmj|ulcer|lesion|patch)/, a: function () { return 'X-rays and oral medicine are handled by ' + docLine('devika') + '. She diagnoses pre-cancerous oral conditions, oral cancer and TMJ disorders.'; } },
    { k: /(cosmetic|veneer|smile|whiten|aesthetic)/, a: function () { return 'Cosmetic procedures can be discussed with ' + docLine('devika') + ', who holds a Fellowship in Aesthetic Dentistry (ILAMED, University of Greifswald).'; } },
    { k: /(filling|cavity|decay|restor)/, a: function () { return 'Fillings and repairs are handled by the general dentists (Dr. Shivani Shetty, Dr. Vinisha, Dr. Anu Joseph), with ' + docLine('nithin') + ' for root canal treatment.'; } },
    { k: /(time|timing|hour|open|close|closing|when|today|sunday|saturday|morning|evening)/, a: function () { var s = status(); return 'We are open ' + HOURS_TEXT + '<br><strong>Right now:</strong> ' + s.text + ' (India time).'; } },
    { k: /(where|address|location|locate|direction|map|reach|find you|balmatta|collector)/, a: function () { return 'We are at ' + ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Get directions</a>'; } },
    { k: /(book|appointment|slot|visit|schedule|reserve)/, a: function () { return 'Use the <a href="#book" data-chat-book>three-step booking</a> on this page: pick a treatment, a day and a session, then continue on WhatsApp with your request written out. You can also call <a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>.'; } },
    { k: /(phone|call|number|contact|email|mail|whatsapp)/, a: function () { return 'Phone and WhatsApp: <a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>. Email: <a href="mailto:elitedentistrynd@gmail.com">elitedentistrynd@gmail.com</a>.'; } },
    { k: /(treatment|service|offer|procedure|do you do|what do you)/, a: function () { return 'Elite Dentistry offers:<ul><li>Restorative procedures</li><li>Prosthetic procedures</li><li>Surgical procedures</li><li>Periodontal procedures</li><li>Paediatric and preventive care</li><li>Orthodontics</li><li>Implant procedures</li><li>Cosmetic procedures</li><li>Radiographs</li></ul>'; } },
    { k: /(doctor|dentist|team|who|specialist|staff)/, a: function () { return 'The lead doctors are ' + docLine('nandish') + ' and ' + docLine('devika') + ', with six consultants and three general dentists. Ask me about a treatment and I will tell you who sees it.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! How can I help? You can ask about timings, the address, treatments or which doctor to see.'; } },
    { k: /(thank|thanks)/, a: function () { return 'You are welcome. ' + waLink('Hello Elite Dentistry, I would like to book an appointment.', 'Tap here to WhatsApp the clinic') + ' whenever you are ready.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return "I'll pass this to the front desk, or tap " + waLink('Hello Elite Dentistry, ' + q, 'WhatsApp') + ' to ask them directly.';
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add('msg--user', esc(q));
    bot(answer(q));
  }
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { if (e.target.closest('[data-chat-book]')) { if (window.matchMedia('(max-width: 767px)').matches) setChat(false); } });

  /* ---------- Clinic photos: lightbox (native <dialog>; Esc, the backdrop and the close button all close it) ---------- */
  var lb = $('#lightbox'), shots = $$('.shot__link');
  if (lb && lb.showModal && shots.length) {
    var lbFrame = $('#lb-frame'), lbCap = $('#lb-cap'), lbCount = $('#lb-count'), lbIdx = 0, lbFrom = null;
    var lbImg = document.createElement('img');
    lbImg.className = 'lightbox__img'; lbImg.width = 1600; lbImg.height = 570; lbImg.alt = '';
    var showShot = function (i) {
      lbIdx = (i + shots.length) % shots.length;
      var a = shots[lbIdx], img = $('img', a);
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      lbCap.textContent = $('.shot__cap span:last-child', a.parentNode).textContent;
      lbCount.textContent = (lbIdx + 1) + ' / ' + shots.length;
    };
    shots.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); lbFrom = a;
        if (!lbImg.parentNode) lbFrame.appendChild(lbImg);
        showShot(i); lb.showModal();
        anim(lbImg, [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE });
      });
    });
    lb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lb]');
      if (b) { var k = b.getAttribute('data-lb'); if (k === 'close') lb.close(); else showShot(lbIdx + (k === 'next' ? 1 : -1)); return; }
      if (e.target === lb) lb.close(); /* a click on the backdrop lands on the dialog itself */
    });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') e.stopPropagation(); /* the dialog closes itself; keep the sheet/chat handler out of it */
      else if (e.key === 'ArrowRight') showShot(lbIdx + 1);
      else if (e.key === 'ArrowLeft') showShot(lbIdx - 1);
    });
    lb.addEventListener('close', function () { if (lbFrom) lbFrom.focus(); });
  }
})();

/* Change 3 (King, 28 Dec 2026): scroll-linked horizontal strip for "Inside the clinic". One passive, rAF-throttled
   scroll listener; transform only; the wheel is never intercepted. Reduced motion keeps the plain swipe row. */
(function () {
  var sec = document.getElementById('clinic'), g = document.getElementById('gallery');
  var bar = document.querySelector('.clinic__bar span');
  if (!sec || !g || typeof requestAnimationFrame !== 'function') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    g.addEventListener('scroll', function () { var m = g.scrollWidth - g.clientWidth; if (bar) bar.style.transform = 'scaleX(' + (m > 0 ? g.scrollLeft / m : 0) + ')'; }, { passive: true });
    return;
  }
  sec.classList.add('is-pinned');
  var over = 0, ticking = 0;
  function update() {
    var r = sec.getBoundingClientRect();
    var p = over > 0 ? Math.min(1, Math.max(0, -r.top / over)) : 0;
    g.style.transform = 'translate3d(' + (-p * over).toFixed(1) + 'px,0,0)';
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
  }
  function size() {
    g.style.transform = '';
    var wrap = g.parentElement, cs = getComputedStyle(wrap);
    var inner = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    over = Math.max(0, g.scrollWidth - inner);
    sec.style.height = (window.innerHeight + over) + 'px';
    update();
  }
  window.addEventListener('scroll', function () { if (!ticking) ticking = requestAnimationFrame(function () { ticking = 0; update(); }); }, { passive: true });
  window.addEventListener('resize', size);
  window.addEventListener('load', size);
  size();
})();
