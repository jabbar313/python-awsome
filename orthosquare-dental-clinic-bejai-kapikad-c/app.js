/* OrthoSquare Dental Clinic, Bejai: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '919892325392';
  var PHONE_LABEL = '+91 98923 25392';
  var OTHER = '+918071820887', OTHER_LABEL = '+91 80718 20887';
  var EMAIL = 'marketing@orthosquare.com';
  var NAME = 'OrthoSquare Dental Clinic (Bejai)';
  var ADDRESS = 'No. 12, Ground Floor, Poojan Palace Building, Kapikad, Kavoor Road, opposite Kottara Cross, Bejai, Mangaluru, Karnataka 575004';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('OrthoSquare Dental Clinic, Poojan Palace Building, Kapikad, Kavoor Road, Bejai, Mangaluru 575004');
  var HOURS_TEXT = 'Monday to Sunday, 10:00 AM to 7:00 PM (India time).';
  var OPEN = 600, CLOSE = 1140; /* minutes after midnight, every day */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Fixed top offset ---------- */
  var top = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header hairline once the page moves (IntersectionObserver, no scroll listener) ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:60px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Time in Asia/Kolkata ---------- */
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  function status() {
    var m = istNow().mins;
    if (m >= OPEN && m < CLOSE) return { open: true, text: 'Open now, until 7:00 PM', short: 'Open until 7:00 PM' };
    if (m < OPEN) return { open: false, text: 'Closed now, opens today at 10:00 AM', short: 'Opens 10:00 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 10:00 AM', short: 'Opens 10:00 AM' };
  }
  function renderStatus() {
    var s = status(), today = istNow().day;
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = el.classList.contains('status--sm') ? s.short : s.text;
    });
    $$('.hours__table tr').forEach(function (tr) {
      var on = +tr.getAttribute('data-day') === today;
      tr.classList.toggle('is-today', on);
      if (on) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
    $$('.week li').forEach(function (li) { li.classList.toggle('is-today', +li.getAttribute('data-wd') === today); });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro + scroll reveals (nothing is hidden in CSS; animations only fill backwards) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 80 + i * 120, easing: EASE, fill: 'backwards' });
  });
  $$('.hero__shapes .blob').forEach(function (el, i) {
    anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 1400, delay: i * 140, easing: EASE, fill: 'backwards' });
  });

  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(sib, 4) * 80, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    // Only animate what is still below the fold, so nothing already on screen ever blinks.
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Tiles rise in one by one as the section scrolls in: slow, 260 ms apart.
    var queue = 0, queueReset = 0;
    var tileIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var delay = queue++ * 260;
        clearTimeout(queueReset); queueReset = setTimeout(function () { queue = 0; }, 400);
        anim(en.target, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1200, delay: delay, easing: EASE, fill: 'backwards' });
        tileIo.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    $$('.tile').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Tile filter ---------- */
  var chips = $$('#tx-chips .chip'), tiles = $$('#tiles .tile'), count = $('#tx-count');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter'), shown = 0;
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
      tiles.forEach(function (t) {
        var match = f === 'all' || t.getAttribute('data-tags').split(' ').indexOf(f) > -1;
        t.hidden = !match;
        if (match) { anim(t, [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: shown * 60, easing: EASE, fill: 'backwards' }); shown++; }
      });
      count.textContent = f === 'all' ? 'Showing all ' + tiles.length + ' tiles' : 'Showing ' + shown + ' of ' + tiles.length + ' tiles for "' + chip.textContent + '"';
    });
  });

  /* ---------- Side sheet (Esc, Close button and backdrop close it at any moment) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null;
  var CTAS = {
    hours: '<button class="btn btn--accent" type="button" data-book>Book a visit</button><a class="btn btn--ghost" href="tel:+' + PHONE + '">Call the clinic</a>',
    landmark: '<a class="btn btn--accent" href="' + MAPS + '" target="_blank" rel="noopener">Get directions</a><button class="btn btn--ghost" type="button" data-book>Book a visit</button>',
    floor: '<a class="btn btn--accent" href="' + MAPS + '" target="_blank" rel="noopener">Get directions</a><button class="btn btn--ghost" type="button" data-book>Book a visit</button>',
    whatsapp: '<a class="btn btn--accent" href="' + wa('Hello ' + NAME + ', I have a question.') + '" target="_blank" rel="noopener">Open WhatsApp</a><button class="btn btn--ghost" type="button" data-book>Book a visit</button>',
    call: '<a class="btn btn--accent" href="tel:+' + PHONE + '">Call ' + PHONE_LABEL + '</a>',
    email: '<a class="btn btn--accent" href="mailto:' + EMAIL + '">Write an email</a>',
    chain: '<button class="btn btn--accent" type="button" data-book>Book a visit</button>',
    'treatment-list': '<a class="btn btn--accent" href="' + wa('Hello ' + NAME + ', which treatments do you offer at the Bejai clinic?') + '" target="_blank" rel="noopener">Ask on WhatsApp</a>'
  };
  function openSheet(tile) {
    var id = tile.getAttribute('data-id');
    lastFocus = tile;
    var icon = $('.tile__icon', tile).outerHTML;
    body.innerHTML =
      '<div class="sheet__art" aria-hidden="true">' + icon + '</div>' +
      '<h2 class="sheet__title" id="sheet-title">' + esc($('.tile__title', tile).textContent) + '</h2>' +
      '<div class="sheet__text">' + $('.tile__more', tile).innerHTML + '</div>' +
      (id === 'hours' ? '<p class="status sheet__status" data-status><span class="status__dot" aria-hidden="true"></span><span class="status__text"></span></p>' : '') +
      '<div class="sheet__ctas">' + (CTAS[id] || '') + '</div>';
    if (id === 'hours') renderStatus();
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    anim(panel, [{ opacity: 0, transform: mobile ? 'translateY(48px)' : 'translateX(48px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: EASE });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: EASE });
    anim($('.sheet__art', panel), [{ transform: 'scale(1.06)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: 120, easing: EASE, fill: 'backwards' });
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    // Cancel the opening animation first, so Close works even while the panel is still sliding in.
    if (panel.getAnimations) panel.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var closed = false, done = function () {
      if (closed) return; closed = true;
      sheet.hidden = true; document.documentElement.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    var a = anim(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px)' }], { duration: 200, easing: 'cubic-bezier(.4, 0, 1, 1)' });
    if (a) { a.onfinish = done; setTimeout(done, 280); } else done();
  }
  tiles.forEach(function (t) {
    t.addEventListener('click', function (e) { if (!e.target.closest('a')) openSheet(t); });
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSheet(t); } });
  });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
    if (e.target.closest('[data-book]')) { closeSheet(); setTimeout(function () { document.getElementById('book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 240); }
  });

  /* ---------- Booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), steps = $$('.step', form), inds = $$('.steps__item', form), cur = 1;
  var daysWrap = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go'), summary = $('#summary');
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SESSION_END = [780, 960, 1140];

  function buildDays() {
    var t = istNow(), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = MONTHS[dt.getUTCMonth()];
      var closed = i === 0 && t.mins >= CLOSE;
      var label = DAY_NAMES[wd] + ', ' + dd + ' ' + mo + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '');
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-today="' + (i === 0) + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (closed ? ', closed for today' : '') + '">' +
        '<span><span class="day__w">' + (i === 0 ? 'Today' : WD[wd]) + '</span><span class="day__d">' + dd + '</span><span class="day__m">' + mo + '</span></span></label>';
    }
    daysWrap.innerHTML = html;
  }
  buildDays();

  function sessionGuard() {
    var day = form.querySelector('input[name="day"]:checked'), t = istNow();
    var isToday = day && day.getAttribute('data-today') === 'true';
    $$('input[name="session"]', form).forEach(function (s, i) {
      s.disabled = !!(isToday && t.mins >= SESSION_END[i]);
      if (s.disabled && s.checked) s.checked = false;
    });
  }
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function phoneOk() { var d = phoneIn.value.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return /^[6-9]\d{9}$/.test(d); }
  function nameOk() { return nameIn.value.trim().length >= 2; }
  function updateNext() {
    $('[data-step="1"] [data-next]', form).disabled = !val('visit');
    $('[data-step="2"] [data-next]', form).disabled = !(val('day') && val('session'));
  }
  function message() {
    return 'Hello ' + NAME + ', I would like to book a visit.\n' +
      'Visit: ' + val('visit') + '\n' +
      'Preferred day: ' + val('day') + '\n' +
      'Preferred time: ' + val('session') + '\n' +
      'Name: ' + nameIn.value.trim() + '\n' +
      'Phone: ' + phoneIn.value.trim();
  }
  function updateFinal() {
    waGo.href = wa(message());
    waGo.setAttribute('aria-disabled', String(!(nameOk() && phoneOk())));
    summary.innerHTML = '<dl><dt>Visit</dt><dd>' + esc(val('visit')) + '</dd><dt>Day</dt><dd>' + esc(val('day')) + '</dd><dt>Time</dt><dd>' + esc(val('session')) + '</dd>' +
      (nameIn.value.trim() ? '<dt>Name</dt><dd>' + esc(nameIn.value.trim()) + '</dd>' : '') +
      (phoneIn.value.trim() ? '<dt>Phone</dt><dd>' + esc(phoneIn.value.trim()) + '</dd>' : '') + '</dl>';
  }
  function go(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); });
    anim($('.step.is-active', form), [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
    if (n === 3) updateFinal();
  }
  function validate(inp) {
    var ok = inp === nameIn ? nameOk() : phoneOk();
    var err = document.getElementById(inp.id + '-err');
    inp.setAttribute('aria-invalid', String(!ok));
    if (ok) inp.removeAttribute('aria-describedby'); else inp.setAttribute('aria-describedby', err.id);
    err.hidden = ok;
    return ok;
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'day') sessionGuard(); updateNext(); });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) go(Math.min(3, cur + 1));
    if (e.target.closest('[data-back]')) go(Math.max(1, cur - 1));
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  [nameIn, phoneIn].forEach(function (inp) {
    inp.addEventListener('input', function () { if (inp.getAttribute('aria-invalid') === 'true') validate(inp); updateFinal(); });
    inp.addEventListener('blur', function () { if (inp.value) validate(inp); });
  });
  waGo.addEventListener('click', function (e) {
    var a = validate(nameIn), b = validate(phoneIn);
    if (!(a && b)) { e.preventDefault(); (a ? phoneIn : nameIn).focus(); }
  });
  go(1);
  updateNext();

  /* ---------- AI receptionist demo (scripted, offline, facts only) ---------- */
  var chatRoot = $('#chat'), chatFab = $('#chat-fab'), chatPanel = $('#chat-panel'), chatX = $('#chat-x'), log = $('#chat-log'), chatForm = $('#chat-form'), chatIn = $('#chat-in');
  var greeted = false;
  function setChat(open) {
    chatPanel.hidden = !open;
    chatFab.setAttribute('aria-expanded', String(open));
    if (open) {
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
      if (!greeted) { greeted = true; bot('Hello, I am the OrthoSquare Bejai assistant. Ask me about timings, the address, phone numbers or how to book.', true); }
      setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 60);
    } else chatFab.focus({ preventScroll: true });
  }
  chatFab.addEventListener('click', function () { setChat(true); });
  chatX.addEventListener('click', function () { setChat(false); });
  // On phones, tuck the bubble away while the booking form is on screen so it never covers the form buttons.
  new IntersectionObserver(function (e) { chatRoot.classList.toggle('is-tucked', e[0].isIntersecting); }, { rootMargin: '-15% 0px -15% 0px' }).observe(form);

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
  var waLink = function (t, label) { return '<a href="' + wa(t) + '" target="_blank" rel="noopener">' + (label || 'WhatsApp') + '</a>'; };
  var frontDesk = function (q) { return "I'll pass this to the front desk, or tap " + waLink('Hello ' + NAME + ', ' + q) + ' to ask them directly.'; };
  var RULES = [
    { k: /\b(pain|ache|aching|swell|swelling|bleed|bleeding|emergenc|urgent|hurt|hurts|broken|injur)/, a: function () { return 'I cannot advise on symptoms here. Please call the clinic on <a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a> or ' + waLink('Hello ' + NAME + ', I need help with a dental problem.', 'message on WhatsApp') + ' so the front desk can help you.'; } },
    { k: /(time|timing|hour|open|close|closing|when|today|sunday|saturday|weekend|morning|evening|holiday)/, a: function () { var s = status(); return 'The clinic is open ' + HOURS_TEXT + '<br><strong>Right now:</strong> ' + s.text + '.'; } },
    { k: /(where|address|location|locate|direction|map|reach|find you|bejai|kapikad|kottara|kavoor|poojan|floor)/, a: function () { return 'The clinic is at ' + ADDRESS + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Get directions</a>'; } },
    { k: /(book|appointment|slot|visit|schedule|reserve)/, a: function () { return 'Use the <a href="#book" data-chat-book>three-step booking</a> on this page: choose the visit, a day and a time of day, then continue on WhatsApp with your request written out. You can also call <a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>.'; } },
    { k: /(phone|call|number|contact|email|mail|whatsapp)/, a: function () { return 'Mobile and WhatsApp: <a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>. Other phone: <a href="tel:' + OTHER + '">' + OTHER_LABEL + '</a>. Email: <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! How can I help? You can ask about timings, the address, phone numbers or booking.'; } },
    { k: /(thank|thanks)/, a: function () { return 'You are welcome. ' + waLink('Hello ' + NAME + ', I would like to book a visit.', 'Tap here to WhatsApp the clinic') + ' whenever you are ready.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return frontDesk(q);
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add('msg--user', esc(q));
    bot(answer(q));
  }
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { if (e.target.closest('[data-chat-book]') && window.matchMedia('(max-width: 767px)').matches) setChat(false); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
})();
