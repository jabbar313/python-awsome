/* Dentcraft Multispecialty Dental Clinic, Paramelpady: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '919037214726';
  var PHONE_LABEL = '+91 90372 14726';
  var EMAIL = 'dentcraftotp@gmail.com';
  var ADDRESS = 'Ground Floor, Guru Complex, Main Road, Paramelpady, Thrissur, Kerala 679106';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Dentcraft Multispecialty Dental Clinic, Guru Complex, Main Road, Paramelpady, Thrissur 679106');
  var HOURS_TEXT = 'Monday to Saturday, 9:30 AM to 6 PM, and Sunday, 3 PM to 6 PM.';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Fixed top offset ---------- */
  var top = $('#site-top'), bbar = $('.bbar');
  function barH() { return bbar && getComputedStyle(bbar).display !== 'none' ? bbar.offsetHeight : 0; }
  function setTop() {
    document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px');
    document.documentElement.style.setProperty('--bar-h', barH() + 'px');
  }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header condense ---------- */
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

  /* ---------- Time in Asia/Kolkata + live status ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  var WK_OPEN = 570, SUN_OPEN = 900, CLOSE = 1080; // 9:30 AM, 3 PM, 6 PM
  function openAt(d) { return d === 0 ? SUN_OPEN : WK_OPEN; }
  function status() {
    var t = istNow(), d = t.day, m = t.mins, o = openAt(d);
    if (m >= o && m < CLOSE) return { open: true, text: 'Open now, until 6 PM', short: 'Open until 6 PM' };
    if (m < o) return { open: false, text: 'Closed now, opens today at ' + (d === 0 ? '3 PM' : '9:30 AM'), short: 'Opens ' + (d === 0 ? '3 PM' : '9:30 AM') };
    var nd = (d + 1) % 7;
    return { open: false, text: 'Closed now, opens tomorrow at ' + (nd === 0 ? '3 PM' : '9:30 AM'), short: 'Opens ' + (nd === 0 ? 'Sun 3 PM' : '9:30 AM') };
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

  /* ---------- Hero intro + scroll reveal (nothing hidden in CSS; WAAPI fill backwards only) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 60 + i * 110, easing: EASE, fill: 'backwards' });
  });
  anim($('.hero__art'), [{ opacity: 0, transform: 'translateY(30px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 1200, delay: 250, easing: EASE, fill: 'backwards' });
  $$('.hero__chip').forEach(function (el, i) { anim(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 900 + i * 200, easing: EASE, fill: 'backwards' }); });

  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(sib, 5) * 70, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles: slow opener (STD-29DEC). Each tile rises, then a royal curtain lifts off its 3D picture,
    // then the text settles; tiles open one after another (180 ms apart), once, only if still below the fold.
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        var el = en.target, delay = i * 180;
        el.style.setProperty('--tile-delay', (delay + 220) + 'ms');
        anim(el, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: delay, easing: EASE, fill: 'backwards' });
        el.classList.add('is-opening');
        tileIo.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.tile').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Treatment sheet (opens slowly, closes at any time) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null, openId = null;
  var tiles = $$('#tx-grid .tile');
  function tileById(id) { return $('#tx-grid .tile[data-id="' + id + '"]'); }
  function openSheet(id, trigger) {
    var tile = tileById(id); if (!tile) return;
    openId = id;
    lastFocus = trigger || document.activeElement;
    var name = $('.tile__title', tile).textContent;
    var desc = $('.tile__more p', tile).textContent;
    var media = $('.tile__media', tile).cloneNode(true);
    media.className = 'sheet__media';
    $('img', media).setAttribute('loading', 'eager');
    body.innerHTML = media.outerHTML +
      '<div class="sheet__inner"><p class="sheet__kicker">Treatment guide</p><h2 class="sheet__title" id="sheet-title">' + esc(name) + '</h2>' +
      '<p class="sheet__desc">' + esc(desc) + '</p>' +
      '<div class="sheet__who"><span class="mono" aria-hidden="true">AV</span><div><strong>Who you see</strong>Dr. Arun V. and the Dentcraft team. Ask whether this treatment is right for you.</div></div>' +
      '<div class="sheet__ctas"><a class="btn btn--wa" data-sheet-wa href="' + wa('Hello Dentcraft, I would like to ask about ' + name.toLowerCase() + '.') + '" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg>Ask about this on WhatsApp</a>' +
      '<button class="btn btn--quiet" type="button" data-book="' + esc(id) + '">Book a visit</button></div>' +
      '<p class="sheet__fine">General information, not medical advice. The dentist explains your options at the visit.</p></div>';
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 720px)').matches;
    anim(panel, [{ opacity: 0, transform: mobile ? 'translateY(48px)' : 'translateX(48px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: EASE });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: EASE });
    var sm = $('.sheet__media img', panel); if (sm) anim(sm, [{ transform: 'scale(1.1)', filter: 'blur(4px)' }, { transform: 'none', filter: 'none' }], { duration: 900, easing: EASE });
    $$('.sheet__inner > *', panel).forEach(function (el, i) { anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 160 + i * 60, easing: EASE, fill: 'backwards' }); });
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    if (panel.getAnimations) panel.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var done = function () { sheet.hidden = true; openId = null; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    var a = anim(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px)' }], { duration: 220, easing: 'cubic-bezier(.4,0,1,1)' });
    var closed = false, once = function () { if (closed) return; closed = true; done(); };
    if (a) { a.onfinish = once; setTimeout(once, 320); } else once();
  }
  tiles.forEach(function (tile) { $('.tile__btn', tile).addEventListener('click', function (e) { openSheet(tile.getAttribute('data-id'), e.currentTarget); }); });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeSheet();
    var b = e.target.closest('[data-book]');
    if (b) { var id = b.getAttribute('data-book'); closeSheet(); setTimeout(function () { bookTreatment(BOOK_MAP[id]); }, 260); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.dcOpenTreatment = openSheet;

  /* ---------- Booking widget (sends nothing) ---------- */
  var BOOK_MAP = { checkup: 'Check-up and cleaning', fillings: 'Tooth pain or a filling', rootcanal: 'Root canal treatment', crowns: 'Crowns and bridges', implants: 'Dental implants',
    removal: 'Tooth removal', gums: 'Gum care', braces: 'Braces and aligners', kids: "Children's dental care" };
  var form = $('#booker'), steps = $$('.step', form), inds = $$('.steps__item', form), cur = 1;
  var daysWrap = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go'), summary = $('#summary');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function buildDays() {
    var t = istNow(), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = MONTHS[dt.getUTCMonth()];
      var closed = i === 0 && t.mins >= CLOSE;
      var label = DAY_NAMES[wd] + ', ' + dd + ' ' + mo + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '');
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-wd="' + wd + '" data-today="' + (i === 0) + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (wd === 0 ? ', 3 PM to 6 PM only' : '') + '">' +
        '<span><span class="day__w">' + (i === 0 ? 'Today' : WD[wd]) + '</span><span class="day__d">' + dd + '</span><span class="day__m">' + mo + '</span></span></label>';
    }
    daysWrap.innerHTML = html;
  }
  buildDays();
  var SESSION_END = [750, 900, 1080], SESSION_START = [570, 750, 900];
  function sessionGuard() {
    var day = form.querySelector('input[name="day"]:checked'), t = istNow();
    var isToday = day && day.getAttribute('data-today') === 'true', isSun = day && day.getAttribute('data-wd') === '0';
    $$('input[name="session"]', form).forEach(function (s, i) {
      s.disabled = !!((isSun && SESSION_START[i] < SUN_OPEN) || (isToday && t.mins >= SESSION_END[i]));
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
    return 'Hello Dentcraft, I would like to book an appointment.\n' +
      'For: ' + val('treatment') + '\n' + 'Preferred day: ' + val('day') + '\n' + 'Time of day: ' + val('session') + '\n' +
      'Name: ' + nameIn.value.trim() + '\n' + 'Mobile: ' + phoneIn.value.trim();
  }
  function updateFinal() {
    var ok = nameOk() && phoneOk();
    waGo.href = wa(message());
    waGo.setAttribute('aria-disabled', String(!ok));
    summary.innerHTML = '<dl><dt>For</dt><dd>' + esc(val('treatment')) + '</dd><dt>Day</dt><dd>' + esc(val('day')) + '</dd><dt>Time</dt><dd>' + esc(val('session')) + '</dd>' +
      (nameIn.value.trim() ? '<dt>Name</dt><dd>' + esc(nameIn.value.trim()) + '</dd>' : '') + (phoneIn.value.trim() ? '<dt>Mobile</dt><dd>' + esc(phoneIn.value.trim()) + '</dd>' : '') + '</dl>';
  }
  function go(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); });
    anim($('.step.is-active', form), [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: EASE });
    if (n === 3) updateFinal();
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'day') sessionGuard(); updateNext(); });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) go(Math.min(3, cur + 1));
    if (e.target.closest('[data-back]')) go(Math.max(1, cur - 1));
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
  waGo.addEventListener('click', function (e) { var a = validate(nameIn), b = validate(phoneIn); if (!(a && b)) { e.preventDefault(); (a ? phoneIn : nameIn).focus(); } });
  function bookTreatment(value) {
    var r = value && form.querySelector('input[name="treatment"][value="' + value.replace(/"/g, '\\"') + '"]');
    if (r) { r.checked = true; updateNext(); go(2); }
    document.getElementById('book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  go(1); updateNext();

  /* ---------- AI receptionist demo (scripted, offline, facts only) ---------- */
  var chatFab = $('#chat-fab'), chatAsk = $('#bbar-ask'), chatPanel = $('#chat-panel'), chatX = $('#chat-x'), log = $('#chat-log'), chatForm = $('#chat-form'), chatIn = $('#chat-in'), greeted = false;
  var chatRoot = $('#chat'), chatOpener = chatFab;
  function setChat(open, opener) {
    if (open && opener) chatOpener = opener;
    chatPanel.hidden = !open;
    chatRoot.classList.toggle('is-open', open);
    chatFab.setAttribute('aria-expanded', String(open));
    chatAsk.setAttribute('aria-expanded', String(open));
    if (open) {
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: EASE });
      if (!greeted) { greeted = true; bot("Hello, I'm the Dentcraft front desk assistant. Ask me about timings, Sunday hours, the address or how to book.", true); }
      setTimeout(function () { chatIn.focus({ preventScroll: true }); }, 60);
    } else if (chatOpener && chatOpener.offsetParent) chatOpener.focus({ preventScroll: true });
  }
  chatFab.addEventListener('click', function () { setChat(chatPanel.hidden, chatFab); });
  chatAsk.addEventListener('click', function () { setChat(chatPanel.hidden, chatAsk); });
  chatX.addEventListener('click', function () { setChat(false); });
  var tuck = { form: false, strip: false };
  function setTuck(key, on) { tuck[key] = on; chatRoot.classList.toggle('is-tucked', tuck.form || tuck.strip); }
  new IntersectionObserver(function (e) { setTuck('form', e[0].isIntersecting); }, { rootMargin: '-15% 0px -15% 0px' }).observe(form);
  function add(cls, html) {
    var el = document.createElement('div'); el.className = 'msg ' + cls; el.innerHTML = html; log.appendChild(el); log.scrollTop = log.scrollHeight;
    anim(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE });
    return el;
  }
  function bot(html, instant) {
    if (instant || reduced) { add('msg--bot', html); return; }
    var typing = add('msg--bot msg--typing', '<i></i><i></i><i></i>'); typing.setAttribute('aria-label', 'Typing');
    setTimeout(function () { typing.remove(); add('msg--bot', html); }, 620);
  }
  var tel = '<a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>';
  var waLink = function (t, label) { return '<a href="' + wa(t) + '" target="_blank" rel="noopener">' + (label || 'WhatsApp the clinic') + '</a>'; };
  var RULES = [
    { k: /\b(pain|ache|aching|swell|swelling|bleed|bleeding|emergenc|urgent|hurt|hurts|broken|injur)/, a: function () { return "I can't advise on symptoms here. Please call the clinic on " + tel + ' or ' + waLink('Hello Dentcraft, I need help with a dental problem.') + ' so they can help you.'; } },
    { k: /(price|cost|fee|fees|charge|rate|how much|insurance)/, a: function () { return "Fees aren't listed on this page. The clinic can answer that on " + tel + ' or on ' + waLink('Hello Dentcraft, I have a question about treatment fees.', 'WhatsApp') + '.'; } },
    { k: /(sunday|weekend)/, a: function () { return 'Yes. On Sunday the clinic is open from 3 PM to 6 PM. Monday to Saturday it is 9:30 AM to 6 PM.'; } },
    { k: /(time|timing|hour|open|close|closing|when|today|saturday|morning|evening)/, a: function () { var s = status(); return 'The clinic is open ' + HOURS_TEXT + '<br><strong>Right now:</strong> ' + s.text + ' (India time).'; } },
    { k: /(where|address|location|locate|direction|map|reach|find you|paramelpady|guru)/, a: function () { return 'Dentcraft is at ' + ADDRESS + '. Look for the blue boards. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>'; } },
    { k: /(book|appointment|slot|visit|schedule|reserve)/, a: function () { return 'Use the <a href="#book" data-chat-book>three-step booking</a> on this page: choose what the visit is for, a day and a time of day, then send the ready message on WhatsApp. Or call ' + tel + '.'; } },
    { k: /(phone|call|number|contact|email|mail|whatsapp)/, a: function () { return 'Mobile and WhatsApp: ' + tel + '. Email: <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.'; } },
    { k: /(doctor|dentist|who|arun|staff)/, a: function () { return 'Your dentist is <strong>Dr. Arun V.</strong> The clinic shared on Facebook in October 2026 that he is a faculty member for IDA CANWIN (Indian Dental Association).'; } },
    { k: /(treatment|service|offer|procedure|do you do|what do you|implant|root canal|brace|filling|clean|extract|gum|child|kid)/, a: function () { return "The treatment guide on this page explains common treatments in plain words. To confirm a specific treatment, please " + waLink('Hello Dentcraft, I would like to ask about a treatment.', 'ask the clinic on WhatsApp') + '.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! How can I help? Ask about timings, Sunday hours, the address or booking.'; } },
    { k: /(thank|thanks)/, a: function () { return 'You are welcome. ' + waLink('Hello Dentcraft, I would like to book an appointment.', 'Tap here to WhatsApp the clinic') + ' whenever you are ready.'; } }
  ];
  function answer(q) { var s = q.toLowerCase(); for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a(); return "I can only answer about timings, the address and booking in this demo. For anything else, " + waLink('Hello Dentcraft, ' + q, 'WhatsApp the clinic') + '.'; }
  function ask(q) { q = q.trim(); if (!q) return; add('msg--user', esc(q)); bot(answer(q)); }
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { if (e.target.closest('[data-chat-book]') && window.matchMedia('(max-width: 720px)').matches) setChat(false); });

  /* ---------- Horizontal slides: scroll-linked carousel (STD-29DEC) ----------
     The stage is pinned; page scroll drives the track sideways (down = forward, up = back). Prev/next, dots, keys,
     drag and a slow autoplay add an offset on top of the scroll position. rAF, passive listeners, transform only.
     Reduced motion or no JS: a plain swipeable snap row. */
  var sec = $('#slides'), vp = $('#car-viewport'), track = $('#car-track'), slides = $$('.slide', track), dots = $$('.car-dot');
  var prevB = $('#car-prev'), nextB = $('#car-next'), toggle = $('#car-toggle'), live = $('#car-status');
  var N = slides.length, paused = reduced, lastIdx = -1;
  function announce(i) {
    if (i === lastIdx) return; lastIdx = i;
    dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    prevB.setAttribute('aria-disabled', String(i === 0));
    nextB.setAttribute('aria-disabled', String(i === N - 1));
    live.textContent = 'Slide ' + (i + 1) + ' of ' + N + ': ' + $('h3', slides[i]).textContent;
  }
  function setPaused(p) {
    paused = p;
    toggle.setAttribute('aria-pressed', String(p));
    $('.car-toggle__label', toggle).textContent = p ? 'Play' : 'Pause';
    $('use', toggle).setAttribute('href', p ? '#i-play' : '#i-pause');
  }
  if (reduced) {
    setPaused(true); toggle.disabled = true;
    var step = function () { return slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth; };
    var idxNative = function () { return Math.round(track.scrollLeft / step()); };
    prevB.addEventListener('click', function () { track.scrollLeft -= step(); });
    nextB.addEventListener('click', function () { track.scrollLeft += step(); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { track.scrollLeft = i * step(); }); });
    track.addEventListener('scroll', function () { announce(Math.max(0, Math.min(N - 1, idxNative()))); }, { passive: true });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollLeft += step(); } if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollLeft -= step(); } });
    announce(0);
  } else {
    sec.classList.add('is-pinned');
    var max = 0, stepW = 0, runway = 0, offset = 0, x = 0, target = 0, raf = 0, p = 0;
    var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    var stage = $('.slides__stage', sec), head = $('.slides__head', sec), foot = $('.slides__foot', sec), pic0 = $('.slide__pic', slides[0]);
    // Fit the pinned slide to the screen: everything from the title to the dots must end 8 px above the visible bottom
    // (the screen bottom, or the top of the phone bottom bar). The picture gives up height first (down to 150 px);
    // if that would crop it wider than 1.9:1 the card gets narrower instead, so the 3D object stays whole.
    var MIN_PIC = 150, MAX_CROP = 1.9;
    var fit = function () {
      sec.classList.remove('is-fit', 'no-note');
      sec.style.removeProperty('--fit-h'); sec.style.removeProperty('--fit-w');
      var avail = window.innerHeight - top.offsetHeight - barH() - 8;
      var natW = slides[0].getBoundingClientRect().width, natH = natW * 2 / 3;
      var chrome = function () {
        var cs = getComputedStyle(stage);
        return foot.getBoundingClientRect().bottom - head.getBoundingClientRect().top - pic0.getBoundingClientRect().height + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      };
      var room = avail - chrome();
      if (room >= natH) return;
      // the strip note drops first when it sits on its own line (phones) and the picture would go under the minimum
      var note = $('.slides__note', sec);
      if (room < MIN_PIC && note.offsetTop > $('.car-dots', sec).offsetTop + 4) { sec.classList.add('no-note'); room = avail - chrome(); if (room >= natH) return; }
      sec.classList.add('is-fit');
      var w = natW, h = natH;
      for (var i = 0; i < 4; i++) {
        h = clamp(room, MIN_PIC, w * 2 / 3);
        w = Math.max(Math.min(natW, 400), Math.min(natW, Math.round(h * MAX_CROP)));   // never narrower than 400 px (phones keep their width)
        sec.style.setProperty('--fit-w', w + 'px');
        sec.style.setProperty('--fit-h', Math.floor(h) + 'px');
        room = avail - chrome();   // a narrower card can wrap its caption onto more lines
      }
      if (room < h) sec.style.setProperty('--fit-h', Math.max(MIN_PIC, Math.floor(room)) + 'px');
    };
    var size = function () {
      track.style.transform = '';
      fit();
      var vw = vp.clientWidth - parseFloat(getComputedStyle(vp).paddingLeft) - parseFloat(getComputedStyle(vp).paddingRight);
      max = Math.max(0, track.scrollWidth - vw);
      stepW = slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : vw;
      // runway: how much page scroll moves the strip from first to last slide (shorter on phones)
      runway = Math.round(max * (window.innerWidth < 721 ? 1.1 : 1.0));
      var stage = $('.slides__stage', sec);
      sec.style.height = (stage.offsetHeight + runway) + 'px';
      measure(); x = target; paint();
    };
    var measure = function (fromScroll) {
      var r = sec.getBoundingClientRect(), topH = top.offsetHeight;
      var np = runway > 0 ? clamp((topH - r.top) / runway, 0, 1) : 0;
      if (fromScroll) {
        // page scroll always takes back control: the manual offset (arrows, dots, drag, autoplay) shrinks on every scroll,
        // and is scaled to zero at the ends, so scrolling to the end shows the last slide and scrolling back the first
        offset *= 0.85;
        if (np > p && offset < 0 && p < 1) offset *= (1 - np) / (1 - p);
        if (np < p && offset > 0 && p > 0) offset *= np / p;
      }
      p = np;
      offset = clamp(offset, -p * max, max - p * max);
      target = clamp(p * max + offset, 0, max);
    };
    var paint = function () {
      track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
      announce(idxOf(x));
    };
    var loop = function () {
      raf = 0;
      var d = target - x;
      x = Math.abs(d) < 0.5 ? target : x + d * (dragging ? 1 : 0.16);
      paint();
      if (x !== target) raf = requestAnimationFrame(loop);
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(loop); };
    // each slide index maps to an even share of the travel, so every dot is its own stop and the last dot shows the last slide
    var posOf = function (i) { return N > 1 ? max * i / (N - 1) : 0; };
    var idxOf = function (v) { return max > 0 ? clamp(Math.round(v / max * (N - 1)), 0, N - 1) : 0; };
    var goTo = function (i) {
      i = clamp(i, 0, N - 1);
      offset = posOf(i) - p * max;
      target = clamp(p * max + offset, 0, max); kick();
    };
    var curSlide = function () { return idxOf(target); };
    window.addEventListener('scroll', function () { measure(true); kick(); }, { passive: true });
    window.addEventListener('resize', size);
    window.addEventListener('load', size);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    size();
    prevB.addEventListener('click', function () { setPaused(true); goTo(curSlide() - 1); });
    // no wrap in pinned mode: at the last slide Next stays put (scrolling on is the way forward)
    nextB.addEventListener('click', function () { setPaused(true); if (curSlide() < N - 1) goTo(curSlide() + 1); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { setPaused(true); goTo(i); }); });
    toggle.addEventListener('click', function () { var play = paused; setPaused(!paused); if (play && curSlide() >= N - 1) goTo(0); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); setPaused(true); goTo(curSlide() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setPaused(true); goTo(curSlide() - 1); }
    });
    // drag / swipe (horizontal intent only; vertical swipes keep scrolling the page)
    var dragging = false, sx = 0, sy = 0, so = 0, moved = false, pid = null, decided = false;
    track.addEventListener('pointerdown', function (e) { if (e.button !== 0) return; pid = e.pointerId; sx = e.clientX; sy = e.clientY; so = offset; moved = false; decided = false; });
    track.addEventListener('pointermove', function (e) {
      if (pid !== e.pointerId) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!decided) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; decided = true; if (Math.abs(dy) > Math.abs(dx)) { pid = null; return; } dragging = true; track.classList.add('is-dragging'); try { track.setPointerCapture(e.pointerId); } catch (err) {} setPaused(true); }
      moved = true;
      offset = clamp(so - dx, -p * max, max - p * max); target = clamp(p * max + offset, 0, max); kick();
    });
    var endDrag = function () {
      if (!dragging) { pid = null; return; }
      dragging = false; pid = null; track.classList.remove('is-dragging');
      goTo(idxOf(target));
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    // slow autoplay: one slide every 5.5 s while the strip is on screen; pauses on hover, focus or any manual move
    var inView = false, hover = false;
    new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }, { threshold: 0.35 }).observe(vp);
    vp.addEventListener('pointerenter', function () { hover = true; });
    vp.addEventListener('pointerleave', function () { hover = false; });
    setInterval(function () {
      if (paused || !inView || hover || dragging || !sheet.hidden || vp.contains(document.activeElement)) return;
      if (curSlide() >= N - 1) { setPaused(true); return; }   // autoplay stops at the last slide, it never wraps
      goTo(curSlide() + 1);
    }, 5500);
    // the desktop chat button steps aside while the strip is pinned, so it never covers the dots or the note
    new IntersectionObserver(function (e) { setTuck('strip', e[0].isIntersecting); }).observe(stage);
  }
  $$('.slide__more').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open'), b); }); });
})();
