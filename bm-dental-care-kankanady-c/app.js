/* BM Dental Care, Kankanady: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '919148176076';
  var PHONE_LABEL = '+91 91481 76076';
  var EMAIL = 'rbmdentalcare@gmail.com';
  var ADDRESS = '1st Floor, Millennium Towers, Falnir Road, opposite Highland Hospital, Kankanady, Mangaluru, Karnataka 575002';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('BM Dental Care, Millennium Towers, Falnir Rd, Kankanady, Mangaluru 575002');
  var HOURS_TEXT = 'Monday to Saturday, 9:00 AM to 8:00 PM. Sunday, 9:00 AM to 5:00 PM.';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Top offset (banner + header height) for anchor scrolling ---------- */
  var top = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);

  /* ---------- Header condense (IntersectionObserver, no scroll listener) ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:120px;pointer-events:none';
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

  /* ---------- Time in Asia/Kolkata + live open status ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  var OPEN = 540; /* 9:00 AM every day */
  function closeAt(day) { return day === 0 ? 1020 : 1200; } /* Sunday 5:00 PM, otherwise 8:00 PM */
  function status() {
    var t = istNow(), c = closeAt(t.day), label = t.day === 0 ? '5:00 PM' : '8:00 PM';
    if (t.mins >= OPEN && t.mins < c) return { open: true, text: 'Open now, until ' + label, short: 'Open until ' + label };
    if (t.mins < OPEN) return { open: false, text: 'Closed now, opens today at 9:00 AM', short: 'Opens 9:00 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 9:00 AM', short: 'Opens 9:00 AM' };
  }
  function renderStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = el.classList.contains('status--sm') ? s.short : s.text;
    });
    var today = istNow().day;
    $$('.week li').forEach(function (li) {
      var on = +li.getAttribute('data-day') === today;
      li.classList.toggle('is-today', on);
      if (on) li.setAttribute('aria-current', 'date'); else li.removeAttribute('aria-current');
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro + scroll reveals (nothing hidden in CSS; animations fill backwards only) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 60 + i * 120, easing: EASE, fill: 'backwards' });
  });
  anim($('.hero__bm'), [{ letterSpacing: '.08em', opacity: 0 }, { letterSpacing: '-.035em', opacity: 1 }], { duration: 1400, delay: 160, easing: EASE, fill: 'backwards' });
  anim($('.hero__sun'), [{ transform: 'translateY(40px) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1600, delay: 300, easing: EASE, fill: 'backwards' });

  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(sib, 4) * 90, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    /* Treatment tiles: slow rise, one after another (~260 ms stagger), once per tile, only below the fold. */
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        anim(en.target, [{ opacity: 0, transform: 'translateY(46px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: i * 260, easing: EASE, fill: 'backwards' });
        tileIo.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.tile').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });

    /* Opening-hours bars grow from 9 AM when the card comes into view. */
    var barIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$('.week__bar i', en.target).forEach(function (b, i) {
          anim(b, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(' + getComputedStyle(b.parentElement).getPropertyValue('--end').trim() + ')' }], { duration: 1100, delay: 200 + i * 70, easing: EASE, fill: 'backwards' });
        });
        barIo.unobserve(en.target);
      });
    }, { threshold: 0.25 });
    var hoursCard = $('.hours'); if (hoursCard && hoursCard.getBoundingClientRect().top > window.innerHeight) barIo.observe(hoursCard);
  }

  /* ---------- Visit reasons (no treatment list in the sources; see the note under the grid) ---------- */
  var TX = {
    checkup: { name: 'A routine check-up', glyph: 'g-check', desc: 'If it has been a while since your last dental visit, a check-up is a good place to start. The dentist looks at your teeth and gums and talks you through anything worth knowing.',
      tell: ['Roughly when your last dental visit was', 'Any medicines you take regularly', 'Anything that has been bothering you, however small'] },
    pain: { name: 'Tooth pain or sensitivity', glyph: 'g-pain', desc: 'An ache that will not settle, or a sharp twinge with hot, cold or sweet things. Let the clinic know when you book so they can plan your visit.',
      tell: ['When the pain started', 'What sets it off: hot, cold, sweet or biting', 'Whether there is any swelling'] },
    gums: { name: 'Sore or bleeding gums', glyph: 'g-gums', desc: 'Gums that bleed when you brush or floss, or feel tender and puffy. It is worth mentioning to a dentist rather than waiting.',
      tell: ['How long you have noticed it', 'Whether it is one area or all over', 'Any medicines you take regularly'] },
    broken: { name: 'A chipped or broken tooth', glyph: 'g-chip', desc: 'A tooth that has cracked or chipped, or a filling that has come out. Call or WhatsApp the clinic and tell them what happened.',
      tell: ['When it happened', 'Whether the tooth hurts or feels sharp', 'If you still have the broken piece'] },
    second: { name: 'A second opinion', glyph: 'g-second', desc: 'You already have a treatment plan from another dentist and would like to talk it through before you decide.',
      tell: ['What you were advised', 'Any notes or reports you have, to bring along', 'The questions you would like answered'] },
    other: { name: 'Something else', glyph: 'g-else', desc: 'Not sure what you need? Describe it in your own words on WhatsApp and the front desk will guide you to the right visit.',
      tell: ['What you have noticed, in your own words', 'How long it has been going on', 'The days that suit you'] }
  };

  /* ---------- Filter chips ---------- */
  var chips = $$('#tx-chips .chip'), tiles = $$('#tx-grid .tile'), count = $('#tx-count');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter'), shown = 0;
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
      tiles.forEach(function (t) {
        var match = f === 'all' || t.getAttribute('data-tags').split(' ').indexOf(f) > -1;
        t.hidden = !match;
        if (match) { anim(t, [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: shown * 70, easing: EASE, fill: 'backwards' }); shown++; }
      });
      count.textContent = f === 'all' ? 'Showing all 6 visit reasons' : 'Showing ' + shown + ' of 6 for "' + chip.textContent + '"';
    });
  });

  /* ---------- Side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null;
  function openSheet(id, trigger) {
    var t = TX[id]; if (!t) return;
    lastFocus = trigger || document.activeElement;
    body.innerHTML =
      '<svg class="sheet__glyph" aria-hidden="true"><use href="#' + t.glyph + '"/></svg>' +
      '<h2 class="sheet__title" id="sheet-title">' + esc(t.name) + '</h2>' +
      '<p class="sheet__desc">' + esc(t.desc) + '</p>' +
      '<p class="sheet__label">Useful to mention when you book</p>' +
      '<ul class="sheet__list">' + t.tell.map(function (x) { return '<li><svg aria-hidden="true"><use href="#i-check"/></svg>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<p class="sheet__note">If something feels urgent, call the clinic on <a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>.</p>' +
      '<div class="sheet__ctas"><button class="btn btn--ocean" type="button" data-book="' + id + '"><svg aria-hidden="true"><use href="#i-cal"/></svg>Book this visit</button>' +
      '<a class="btn btn--ghost" href="' + wa('Hello BM Dental Care, I have a question about ' + t.name.toLowerCase() + '.') + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Ask on WhatsApp</a></div>';
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    anim(panel, [{ opacity: 0, transform: mobile ? 'translateY(48px)' : 'translateX(48px)' }, { opacity: 1, transform: 'none' }], { duration: 800, easing: EASE });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: EASE });
    $$('.sheet__body > *', panel).forEach(function (el, i) { anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 120 + i * 50, easing: EASE, fill: 'backwards' }); });
    panel.focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    /* stop opening animations first, so Close works at any moment */
    if (panel.getAnimations) panel.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var closed = false;
    var done = function () { if (closed) return; closed = true; sheet.hidden = true; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    var a = anim(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px)' }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)' });
    if (a) { a.onfinish = done; setTimeout(done, 280); } else done();
  }
  tiles.forEach(function (t) { t.addEventListener('click', function () { openSheet(t.getAttribute('data-id'), t); }); });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
    var b = e.target.closest('[data-book]');
    if (b) { var id = b.getAttribute('data-book'); closeSheet(); setTimeout(function () { bookTreatment(TX[id].name); }, 240); }
  });

  /* ---------- Booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), steps = $$('.step', form), inds = $$('.steps__item', form), cur = 1;
  var daysWrap = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go'), summary = $('#summary');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SESSION_END = [780, 1020, 1200]; /* morning ends 1 PM, afternoon 5 PM, evening 8 PM */

  function buildDays() {
    var t = istNow(), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = MONTHS[dt.getUTCMonth()];
      var closed = i === 0 && t.mins >= closeAt(wd);
      var label = DAY_NAMES[wd] + ', ' + dd + ' ' + mo + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '');
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-wd="' + wd + '" data-today="' + (i === 0) + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (closed ? ', closed for today' : '') + '">' +
        '<span><span class="day__w">' + (i === 0 ? 'Today' : WD[wd]) + '</span><span class="day__d">' + dd + '</span><span class="day__m">' + mo + '</span></span></label>';
    }
    daysWrap.innerHTML = html;
  }
  buildDays();

  function sessionGuard() {
    var day = form.querySelector('input[name="day"]:checked'), t = istNow();
    var isToday = day && day.getAttribute('data-today') === 'true', isSun = day && day.getAttribute('data-wd') === '0';
    $$('input[name="session"]', form).forEach(function (s, i) {
      s.disabled = !!((isToday && t.mins >= SESSION_END[i]) || (isSun && i === 2));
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
    return 'Hello BM Dental Care, I would like to book a visit.\n' +
      'Reason: ' + val('treatment') + '\n' +
      'Preferred day: ' + val('day') + '\n' +
      'Time of day: ' + val('session') + '\n' +
      'Name: ' + nameIn.value.trim() + '\n' +
      'Phone: ' + phoneIn.value.trim();
  }
  function updateFinal() {
    var ok = nameOk() && phoneOk();
    waGo.href = wa(message());
    waGo.setAttribute('aria-disabled', String(!ok));
    summary.innerHTML = '<dl><dt>Reason</dt><dd>' + esc(val('treatment')) + '</dd><dt>Day</dt><dd>' + esc(val('day')) + '</dd><dt>Time</dt><dd>' + esc(val('session')) + '</dd>' +
      (nameIn.value.trim() ? '<dt>Name</dt><dd>' + esc(nameIn.value.trim()) + '</dd>' : '') +
      (phoneIn.value.trim() ? '<dt>Phone</dt><dd>' + esc(phoneIn.value.trim()) + '</dd>' : '') + '</dl>';
  }
  function go(n, focus) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    var active = $('.step.is-active', form);
    anim(active, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
    if (n === 3) updateFinal();
    if (focus) { var f = $('input:not(:disabled)', active); if (f) f.focus({ preventScroll: true }); }
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'day') sessionGuard(); updateNext(); });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) go(Math.min(3, cur + 1), true);
    if (e.target.closest('[data-back]')) go(Math.max(1, cur - 1), true);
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
    if (r) { r.checked = true; updateNext(); go(2); }
    document.getElementById('book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  go(1);
  updateNext();

  /* ---------- AI receptionist demo (scripted, offline, facts only) ---------- */
  var chatRoot = $('#chat'), chatFab = $('#chat-fab'), chatPanel = $('#chat-panel'), chatX = $('#chat-x'), log = $('#chat-log'), chatForm = $('#chat-form'), chatIn = $('#chat-in');
  var greeted = false;
  function setChat(open) {
    chatPanel.hidden = !open;
    chatFab.setAttribute('aria-expanded', String(open));
    if (open) {
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: EASE });
      if (!greeted) { greeted = true; bot("Hello, I'm the BM Dental Care assistant. Ask me about timings, the address, the dentist or how to book.", true); }
      setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 60);
    } else chatFab.focus({ preventScroll: true });
  }
  chatFab.addEventListener('click', function () { setChat(true); });
  chatX.addEventListener('click', function () { setChat(false); });
  /* On phones, tuck the bubble away while the hero or the booking form is on screen so it never covers their buttons. */
  var tuck = { hero: false, form: false };
  function setTuck(k, v) { tuck[k] = v; chatRoot.classList.toggle('is-tucked', tuck.hero || tuck.form); }
  new IntersectionObserver(function (e) { setTuck('form', e[0].isIntersecting); }, { rootMargin: '-15% 0px -15% 0px' }).observe(form);
  new IntersectionObserver(function (e) { setTuck('hero', e[0].isIntersecting); }, { rootMargin: '0px 0px -10% 0px', threshold: 0.35 }).observe($('.hero'));

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); else if (nav.classList.contains('is-open')) setMenu(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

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
    var typing = add('msg--bot msg--typing', '<i></i><i></i><i></i>');
    typing.setAttribute('aria-label', 'Typing');
    setTimeout(function () { typing.remove(); add('msg--bot', html); }, 650);
  }
  var tel = '<a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>';
  var waLink = function (t, label) { return '<a href="' + wa(t) + '" target="_blank" rel="noopener">' + (label || 'WhatsApp the front desk') + '</a>'; };
  var desk = function (q) { return "I'll pass this to the front desk, or tap " + waLink('Hello BM Dental Care, ' + q, 'WhatsApp') + ' to ask them directly.'; };
  var RULES = [
    { k: /\b(pain|ache|aching|swell|swelling|swollen|bleed|bleeding|emergenc|urgent|hurt|hurts|broken|injur)/, a: function () { return "I can't advise on symptoms here. Please call the clinic on " + tel + ' or ' + waLink('Hello BM Dental Care, I need help with a dental problem.') + ' so the front desk can help you.'; } },
    { k: /(price|cost|fee|fees|charge|rate|how much|insurance)/, a: function (q) { return "Fees aren't listed on this page. " + desk(q); } },
    { k: /(treatment|service|offer|procedure|do you do|brace|aligner|implant|root canal|whiten|clean|filling|extract|crown|denture)/, a: function (q) { return "The clinic's treatment list isn't on this page yet, so I can't confirm that. " + desk(q); } },
    { k: /(time|timing|hour|open|close|closing|when|today|sunday|saturday|morning|evening|weekend)/, a: function () { var s = status(); return 'BM Dental Care is open ' + HOURS_TEXT + '<br><strong>Right now:</strong> ' + s.text + ' (India time).'; } },
    { k: /(where|address|location|locate|direction|map|reach|find you|kankanady|falnir|highland|millennium)/, a: function () { return 'The clinic is at ' + ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>'; } },
    { k: /(book|appointment|slot|visit|schedule|reserve)/, a: function () { return 'Use the <a href="#book" data-chat-book>three-step booking</a> on this page: pick a reason, a day and a time of day, then continue on WhatsApp with your request written out. You can also call ' + tel + '.'; } },
    { k: /(doctor|dentist|who|staff|team|rihal)/, a: function () { return 'The dentist is <strong>Dr. Rihal BM</strong>. For anything about the doctor\'s availability, ' + waLink('Hello BM Dental Care, I would like to see Dr. Rihal BM.', 'WhatsApp the front desk') + '.'; } },
    { k: /(phone|call|number|contact|email|mail|whatsapp)/, a: function () { return 'Phone and WhatsApp: ' + tel + '. Email: <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.'; } },
    { k: /^(hi|hello|hey|namaste|namaskara|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! How can I help? You can ask about timings, the address, the dentist or booking.'; } },
    { k: /(thank|thanks)/, a: function () { return 'You are welcome. ' + waLink('Hello BM Dental Care, I would like to book a visit.', 'Tap here to WhatsApp the clinic') + ' whenever you are ready.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a(q);
    return desk(q);
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add('msg--user', esc(q));
    bot(answer(q));
  }
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { if (e.target.closest('[data-chat-book]') && window.matchMedia('(max-width: 767px)').matches) setChat(false); });
})();
