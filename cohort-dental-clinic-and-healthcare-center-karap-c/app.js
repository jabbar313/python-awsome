/* Cohort Dental Clinic and Healthcare Center: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '918714563997';
  var PHONE_LABEL = '+91 87145 63997';
  var EMAIL = 'cohortngo@gmail.com';
  var ADDRESS = 'First Floor, Lesley Building, Balusseri Road, near Karaparamba Post Office, Karaparamba, Kozhikode, Kerala 673010';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Cohort Dental Clinic and Healthcare Center, Lesley Building, Balusseri Road, Karaparamba, Kozhikode 673010');
  var HOURS_TEXT = 'Monday to Saturday, 9:30 AM to 6:30 PM. Sunday closed.';
  var OPEN = 570, CLOSE = 1110; /* 9:30 AM and 6:30 PM, minutes after midnight (IST) */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el.animate) return null; return el.animate(frames, opts); }
  var running = [];
  function track(a) { if (a) running.push(a); return a; }

  /* ---------- Fixed top offset ---------- */
  var top = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header shadow once the page moves (IntersectionObserver, no scroll listener) ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:60px;pointer-events:none';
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
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  function status() {
    var t = istNow(), d = t.day, m = t.mins;
    if (d !== 0 && m >= OPEN && m < CLOSE) return { open: true, text: 'Open now, until 6:30 PM', short: 'Open until 6:30 PM' };
    if (d !== 0 && m < OPEN) return { open: false, text: 'Closed now, opens today at 9:30 AM', short: 'Opens 9:30 AM' };
    if (d === 6 || d === 0) return { open: false, text: 'Closed now, opens Monday at 9:30 AM', short: 'Opens Mon 9:30 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 9:30 AM', short: 'Opens 9:30 AM' };
  }
  function renderStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = el.classList.contains('status--sm') || el.classList.contains('status--card') ? s.short : s.text;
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

  /* ---------- Hero intro + scroll reveal (nothing hidden in CSS; WAAPI 'backwards' fill only) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    track(anim(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 80 + i * 110, easing: EASE, fill: 'backwards' }));
  });
  var rings = $('.hero__rings');
  if (rings) track(anim(rings, [{ opacity: 0, transform: 'translateY(-50%) scale(.9)' }, { opacity: 1, transform: 'translateY(-50%) scale(1)' }], { duration: 1600, easing: EASE, fill: 'backwards' }));

  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var sibs = $$('.reveal', en.target.parentElement);
        var idx = Math.max(0, sibs.indexOf(en.target));
        track(anim(en.target, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(idx, 4) * 90, easing: EASE, fill: 'backwards' }));
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });

    /* Treatment tiles rise in one by one, 260 ms apart */
    var grid = $('#tx-grid');
    var tio = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      tio.disconnect();
      $$('.tile', grid).forEach(function (t, i) {
        track(anim(t, [{ opacity: 0, transform: 'translateY(48px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: i * 260, easing: EASE, fill: 'backwards' }));
      });
    }, { threshold: 0.15 });
    tio.observe(grid);
  }
  /* Safety net: whatever is still mid-animation after 2.6 s is shown in full */
  setTimeout(function () { running.forEach(function (a) { if (a.playState === 'running' && a.currentTime < 200) a.finish(); }); }, 2600);

  /* ---------- Treatment side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), backdrop = $('.sheet__backdrop', sheet);
  var TX = {
    aligners: { title: 'Clear aligners', book: 'Clear aligners', ask: 'Hello Cohort Dental Clinic, I have a question about clear aligners.' },
    implants: { title: 'Dental implants', book: 'Dental implants', ask: 'Hello Cohort Dental Clinic, I have a question about dental implants.' },
    ask: { title: 'Something else on your mind?', book: 'Consultation or another question', ask: 'Hello Cohort Dental Clinic, I have a question.' }
  };
  var lastFocus = null, sheetAnims = [], currentTx = null;
  function openSheet(id, opener) {
    var t = TX[id], tile = $('.tile[data-id="' + id + '"]');
    if (!t || !tile) return;
    currentTx = id;
    lastFocus = opener || document.activeElement;
    $('#sheet-title').textContent = t.title;
    $('#sheet-art').innerHTML = $('.tile__art', tile).innerHTML;
    $('#sheet-body').innerHTML = $('.tile__detail', tile).innerHTML;
    $('#sheet-wa').href = wa(t.ask);
    $('#sheet-book').textContent = id === 'ask' ? 'Book a consultation' : 'Book this treatment';
    sheetAnims.forEach(function (a) { a.cancel(); });
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    sheetAnims = [anim(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 560, easing: EASE }),
      anim(backdrop, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' })].filter(Boolean);
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet(restore) {
    if (sheet.hidden) return;
    sheetAnims.forEach(function (a) { a.cancel(); });
    var done = function () { sheet.hidden = true; document.documentElement.style.overflow = ''; };
    var out = anim(panel, [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 260, easing: 'cubic-bezier(.4, 0, 1, 1)' });
    anim(backdrop, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in' });
    if (out) { sheetAnims = [out]; out.onfinish = done; setTimeout(done, 320); } else done();
    if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open'), b); }); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!sheet.hidden) { e.preventDefault(); closeSheet(); return; }
      if (chatOpen) { setChat(false); return; }
      if (nav.classList.contains('is-open')) setMenu(false);
    }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var t = TX[currentTx];
    closeSheet(false);
    var input = $('input[name="treatment"][value="' + t.book + '"]');
    if (input) input.checked = true;
    goStep(2);
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 60);
  });

  /* ---------- Booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), daysBox = $('#days'), waGo = $('#wa-go');
  (function buildDays() {
    var t = istNow(), html = '';
    var base = Date.UTC(t.y, t.m - 1, t.d);
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base + i * 86400000), wd = dt.getUTCDay();
      var closed = wd === 0 || (i === 0 && t.mins >= CLOSE - 30);
      var value = DAY_NAMES[wd] + ', ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      var label = i === 0 ? 'Today' : DAY_NAMES[wd].slice(0, 3);
      html += '<label class="day"><input type="radio" name="day" value="' + esc(value) + '"' + (closed ? ' disabled' : '') + '>' +
        '<span><small>' + label + '</small><b>' + dt.getUTCDate() + '</b></span><span class="sr-only">' + esc(value) + (closed ? ', closed' : '') + '</span></label>';
    }
    daysBox.innerHTML = html;
    $$('.day > span.sr-only', daysBox).forEach(function (s) { s.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'; });
  })();

  var step = 1;
  function goStep(n) {
    step = n;
    $$('.step', form).forEach(function (s) {
      var on = +s.getAttribute('data-step') === n;
      s.classList.toggle('is-active', on);
      if (on) anim(s, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE, fill: 'backwards' });
    });
    $$('.steps__item', form).forEach(function (li) {
      var k = +li.getAttribute('data-step-ind');
      li.classList.toggle('is-current', k === n);
      li.classList.toggle('is-done', k < n);
      if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $$('.step__err', form).forEach(function (e) { e.textContent = ''; });
  }
  function val(name) { var i = $('input[name="' + name + '"]:checked', form); return i ? i.value : ''; }
  function digits(s) { return String(s).replace(/\D/g, ''); }
  function phoneOk(p) { var d = digits(p); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d.length === 10; }
  function message() {
    return ['Hello Cohort Dental Clinic, I would like to book a visit.',
      'Treatment: ' + (val('treatment') || '-'),
      'Day: ' + (val('day') || '-'),
      'Session: ' + (val('session') || '-'),
      'Name: ' + ($('#b-name').value.trim() || '-'),
      'Phone: ' + ($('#b-phone').value.trim() || '-')].join('\n');
  }
  function updateLink() { waGo.href = wa(message()); }
  function check(n) {
    if (n === 1 && !val('treatment')) return 'Please choose a treatment, or "Consultation or another question".';
    if (n === 2 && !val('day')) return 'Please pick a day. Sundays are closed.';
    if (n === 2 && !val('session')) return 'Please pick a morning, afternoon or evening session.';
    if (n === 3 && !$('#b-name').value.trim()) return 'Please add your name.';
    if (n === 3 && !phoneOk($('#b-phone').value)) return 'Please add a 10 digit phone number.';
    return '';
  }
  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      var err = check(step);
      if (err) { $('#err-' + step).textContent = err; return; }
      goStep(step + 1);
    });
  });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.max(1, step - 1)); }); });
  form.addEventListener('change', updateLink);
  form.addEventListener('input', updateLink);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  waGo.addEventListener('click', function (e) {
    updateLink();
    var err = check(3);
    if (err) { e.preventDefault(); $('#err-3').textContent = err; }
  });
  updateLink();

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), chatIn = $('#chat-in');
  var chatOpen = false, greeted = false;
  function say(html, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    m.innerHTML = html;
    log.appendChild(m);
    anim(m, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE, fill: 'backwards' });
    log.scrollTop = log.scrollHeight;
  }
  var waLink = function (label) { return '<a href="' + wa('Hello Cohort Dental Clinic, I have a question.') + '" target="_blank" rel="noopener">' + (label || 'WhatsApp') + '</a>'; };
  var RULES = [
    [/\b(cost|costs|price|prices|pricing|fee|fees|charge|charges|rate|rates|rating|ratings|review|reviews|discount|discounts)\b/, function () { return null; }],
    [/\b(time|timing|timings|hour|hours|open|opening|close|closing|closed|when|today|sunday|saturday)\b/, function () { return 'Cohort is open ' + HOURS_TEXT + ' Right now: ' + status().text.toLowerCase() + '. For a late visit, please call to confirm timings.'; }],
    [/\b(where|address|location|located|direction|directions|map|maps|reach|route|karaparamba|landmark)\b/, function () { return 'The clinic is at ' + ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>'; }],
    [/\b(aligner|aligners|invisible|straighten|straight|crooked)\b/, function () { return 'Yes, Cohort posts about clear aligner treatment. The doctor checks at a visit whether aligners suit you. You can book in the form on this page or on ' + waLink() + '.'; }],
    [/\b(implant|implants|missing)\b/, function () { return 'Yes, Cohort posts about dental implant treatment. Whether an implant suits you is decided after the doctor examines you. You can book in the form on this page or on ' + waLink() + '.'; }],
    [/\b(treatment|treatments|service|services|procedure|procedures|dental work)\b/, function () { return 'Cohort posts about clear aligners and dental implants. For anything else, ask the front desk on ' + waLink() + ' or call ' + PHONE_LABEL + '.'; }],
    [/\b(doctor|doctors|dentist|dr|who)\b/, function () { return 'The doctor at Cohort is Dr. Ranju Muralidharan.'; }],
    [/\b(book|booking|appointment|appoint|visit|slot|consult|consultation)\b/, function () { return 'Bookings are made on WhatsApp. Use the three step form on this page, or message ' + waLink(PHONE_LABEL) + ' directly.'; }],
    [/\b(phone|call|number|contact|mobile|whatsapp)\b/, function () { return 'Call or WhatsApp ' + PHONE_LABEL + '. <a href="tel:+' + PHONE + '">Tap to call</a>'; }],
    [/\b(email|mail|gmail)\b/, function () { return 'The clinic email is <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.'; }],
    [/\b(instagram|insta|facebook|social)\b/, function () { return 'Cohort is on Instagram as <a href="https://www.instagram.com/cohorthealthcare" target="_blank" rel="noopener">@cohorthealthcare</a>.'; }],
    [/\b(since|established|new|opened|old|year)\b/, function () { return 'Cohort opened in 2023.'; }],
    [/^(hi|hello|hey|namaste|good morning|good afternoon|good evening)\b/, function () { return 'Hello! I can help with timings, the address, the treatments Cohort posts about, and booking.'; }]
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(s)) { var a = RULES[i][1](); if (a) return a; break; }
    }
    return "I'll pass this to the front desk, or tap " + waLink() + ' to ask them directly.';
  }
  function ask(q) {
    q = q.trim();
    if (!q) return;
    say(esc(q), 'user');
    setTimeout(function () { say(answer(q), 'bot'); }, reduced ? 50 : 420);
  }
  function setChat(open) {
    chatOpen = open;
    chat.classList.toggle('is-open', open);
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!greeted) { greeted = true; say('Hello, I am the demo assistant for Cohort Dental Clinic. Ask me about timings, location or booking.', 'bot'); }
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE, fill: 'backwards' });
      chatIn.focus({ preventScroll: true });
    } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { setChat(true); });
  $('#chat-x').addEventListener('click', function () { setChat(false); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });

  /* On phones, tuck the bubble away while the booking form is on screen */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      chat.classList.toggle('is-tucked', e[0].isIntersecting && !chatOpen);
    }, { threshold: 0.2 }).observe(form);
  }
})();
