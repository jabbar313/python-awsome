/* Dental Care Centre, Giri Nagar, Kadavanthra: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '919847019785';
  var PHONE_LABEL = '+91 98470 19785';
  var EMAIL = 'jkumar269@yahoo.com';
  var ADDRESS = 'House no. 269, Giri Nagar Housing Colony, Giri Nagar Housing Society, Giri Nagar, Kadavanthra, Kochi, Ernakulam, Keralam 682020';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Dental Care Centre, Giri Nagar Housing Colony, Kadavanthra, Kochi 682020');
  var HOURS_TEXT = 'Monday to Saturday, 9 AM to 8 PM. Sunday closed.';
  var OPEN_MIN = 9 * 60, CLOSE_MIN = 20 * 60;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // Web Animations only, with fill "backwards": nothing is hidden by CSS, and a 2.6 s safety net finishes every animation.
  function anim(el, frames, opts) {
    if (reduced || !el || !el.animate) return null;
    var a = el.animate(frames, opts);
    setTimeout(function () { try { if (a.playState !== 'finished') a.finish(); } catch (e) { /* already gone */ } }, 2600);
    return a;
  }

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
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:60px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Time in Asia/Kolkata + open/closed badge ---------- */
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
    if (d !== 0 && m >= OPEN_MIN && m < CLOSE_MIN) return { open: true, text: 'Open now, until 8 PM', short: 'Open now, until 8 PM' };
    if (d !== 0 && m < OPEN_MIN) return { open: false, text: 'Closed now, opens today at 9 AM', short: 'Closed, opens 9 AM' };
    if (d === 6 || d === 0) return { open: false, text: 'Closed now, opens Monday at 9 AM', short: 'Closed, opens Mon 9 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 9 AM', short: 'Closed, opens 9 AM' };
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

  /* ---------- Hero intro (individual `translate` so the cards keep their CSS tilt) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 900, delay: 80 + i * 110, easing: EASE, fill: 'backwards' });
  });
  $$('.deck .card').forEach(function (el, i) {
    anim(el, [{ opacity: 0, translate: '0 56px' }, { opacity: 1, translate: '0 0' }], { duration: 1200, delay: 260 + i * 180, easing: EASE, fill: 'backwards' });
  });

  /* ---------- Card stack: gentle pointer parallax (desktop, fine pointer, motion allowed) ---------- */
  var deck = $('#deck');
  if (!reduced && deck && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)').matches) {
    var hero = $('.hero'), raf = 0, px = 0, py = 0;
    var paint = function () { raf = 0; deck.style.setProperty('--px', px.toFixed(3)); deck.style.setProperty('--py', py.toFixed(3)); };
    hero.addEventListener('pointermove', function (e) {
      var r = deck.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * .9)));
      py = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height * .9)));
      if (!raf) raf = requestAnimationFrame(paint);
    });
    hero.addEventListener('pointerleave', function () { px = py = 0; if (!raf) raf = requestAnimationFrame(paint); });
  }

  /* ---------- Scroll reveals + treatment tiles one by one (260 ms stagger) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, translate: '0 28px' }, { opacity: 1, translate: '0 0' }], { duration: 900, delay: Math.min(sib, 4) * 80, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    // Only what is still below the fold animates, so nothing on screen ever blinks.
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        anim(en.target, [{ opacity: 0, translate: '0 44px', scale: '.97' }, { opacity: 1, translate: '0 0', scale: '1' }],
             { duration: 1100, delay: i * 260, easing: EASE, fill: 'backwards' });
        tileIo.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.tx').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Treatment filter chips ---------- */
  var grid = $('#tx-grid');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      grid.classList.toggle('is-filtered', f !== 'all');
      $$('.tx', grid).forEach(function (t, i) {
        var show = f === 'all' || t.getAttribute('data-group') === f;
        t.hidden = !show;
        if (show) anim(t, [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 600, delay: i * 50, easing: EASE, fill: 'backwards' });
      });
    });
  });

  /* ---------- Side sheet (Esc, Close button, backdrop; closes instantly at any moment) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, sheetAnims = [];
  function openSheet(tile) {
    var id = tile.getAttribute('data-id');
    var title = $('.tx__open', tile).textContent.trim();
    $('#sheet-title').textContent = title;
    $('.sheet__line', sheet).textContent = $('.tx__line', tile).textContent.trim();
    $('.sheet__body', sheet).innerHTML = $('.tx__more', tile).innerHTML;
    var g = $('.sheet__glyph', sheet), src = $('.tx__glyph', tile);
    g.className = 'sheet__glyph ' + src.className;
    $('[data-book]', sheet).setAttribute('data-book', id);
    $('.sheet__wa', sheet).href = wa('Hello Dental Care Centre, I would like to ask about: ' + title + '.');
    lastFocus = document.activeElement;
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 760px)').matches;
    sheetAnims = [
      anim($('.sheet__backdrop', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out', fill: 'backwards' }),
      anim(panel, mobile ? [{ transform: 'translateY(100%)' }, { transform: 'none' }] : [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 650, easing: EASE, fill: 'backwards' })
    ];
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheetAnims.forEach(function (a) { if (a) a.cancel(); });
    sheetAnims = [];
    sheet.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.tx__open').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.closest('.tx')); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); closeChat(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Booking widget (3 steps, ends in wa.me, sends nothing) ---------- */
  var form = $('#booker'), steps = $$('.step', form), prog = $$('.booker__progress li'), cur = 1;
  var TX_BY_ID = { checkup: 'Routine check-up', pain: 'Tooth pain or sensitivity', gums: 'Sore or bleeding gums', chipped: 'A chipped or broken tooth', second: 'A second opinion', other: 'Something else' };

  // Next 14 days from today (IST). Sundays closed; today drops off once it is past 7 PM.
  var days = $('#days'), t0 = istNow(), base = new Date(Date.UTC(t0.y, t0.m - 1, t0.d)), html = '';
  for (var i = 0; i < 14; i++) {
    var dt = new Date(base.getTime() + i * 86400000), wd = dt.getUTCDay();
    var label = DAY_NAMES[wd] + ', ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
    var off = wd === 0 || (i === 0 && t0.mins >= CLOSE_MIN - 60);
    html += '<label class="day"><input type="radio" name="day" value="' + label + '"' + (off ? ' disabled' : '') + ' aria-label="' + label + (wd === 0 ? ', closed' : '') + '">' +
      '<span>' + (i === 0 ? 'Today' : DAY_NAMES[wd].slice(0, 3)) + '</span><b>' + dt.getUTCDate() + '</b><span>' + MONTHS[dt.getUTCMonth()].slice(0, 3) + '</span></label>';
  }
  days.innerHTML = html;

  function val(name) { var el = $('input[name="' + name + '"]:checked', form); return el ? el.value : ''; }
  function digits() { var d = $('#b-phone').value.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; }
  function message() {
    return 'Hello Dental Care Centre, I would like to book a visit.\n' +
      'Treatment: ' + (val('treatment') || 'Not chosen') + '\n' +
      'Day: ' + (val('day') || 'Not chosen') + '\n' +
      'Session: ' + (val('session') || 'Not chosen') + '\n' +
      'Name: ' + ($('#b-name').value.trim() || 'Not given') + '\n' +
      'Phone: ' + ($('#b-phone').value.trim() || 'Not given');
  }
  function refresh() {
    $('#wa-go').href = wa(message());
    var s = $('#b-summary');
    s.innerHTML = '<span><b>Reason:</b> ' + esc(val('treatment')) + '</span><span><b>Day:</b> ' + esc(val('day')) + '</span><span><b>Time of day:</b> ' + esc(val('session')) + '</span>';
    s.classList.toggle('has-data', !!val('treatment'));
  }
  function err(step, text) { $('.step__err', steps[step - 1]).textContent = text || ''; }
  function go(n, focus) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    prog.forEach(function (p, i) { p.classList.toggle('is-on', i < n); });
    var active = steps[n - 1];
    anim(active, [{ opacity: 0, translate: '14px 0' }, { opacity: 1, translate: '0 0' }], { duration: 500, easing: EASE, fill: 'backwards' });
    if (focus) { var l = $('legend', active); l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true }); }
    refresh();
  }
  function check(n) {
    if (n === 1 && !val('treatment')) { err(1, 'Choose what brings you in.'); return false; }
    if (n === 2 && !val('day')) { err(2, 'Pick a day.'); return false; }
    if (n === 2 && !val('session')) { err(2, 'Pick a time of day.'); return false; }
    err(n, ''); return true;
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { if (check(cur)) go(cur + 1, true); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { go(cur - 1, true); }); });
  form.addEventListener('change', function () { err(cur, ''); refresh(); });
  form.addEventListener('input', refresh);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('#wa-go').addEventListener('click', function (e) {
    if (!$('#b-name').value.trim()) { e.preventDefault(); err(3, 'Add your name.'); $('#b-name').focus(); return; }
    if (!/^[6-9]\d{9}$/.test(digits())) { e.preventDefault(); err(3, 'Add a 10 digit mobile number.'); $('#b-phone').focus(); return; }
    err(3, '');
    refresh();
  });
  refresh();

  // Sheet "Book this visit": pre-fill the reason and jump to step 2.
  $('[data-book]', sheet).addEventListener('click', function () {
    var id = this.getAttribute('data-book'), input = $('input[name="treatment"][value="' + TX_BY_ID[id] + '"]', form);
    if (input) input.checked = true;
    closeSheet();
    go(2, false);
    $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- AI receptionist demo (scripted, answers only from the facts) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), cin = $('#chat-in'), greeted = false;
  var FRONT_DESK = 'I\'ll pass this to the front desk, or tap <a href="' + wa('Hello Dental Care Centre, I have a question.') + '" target="_blank" rel="noopener">WhatsApp</a> to ask them directly.';
  function add(html, who) { var m = document.createElement('div'); m.className = 'msg msg--' + who; m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function answer(q) {
    var s = q.toLowerCase();
    var has = function (re) { return re.test(s); };
    if (has(/\b(hi|hello|hey|namaskaram|good (morning|evening|afternoon))\b/) && s.length < 24) return 'Hello! I can help with timings, the address, or booking a visit.';
    if (has(/\b(thank|thanks|ok|okay)\b/) && s.length < 20) return 'You\'re welcome. Anything else about your visit?';
    if (has(/\b(cost|costs|fee|fees|charge|charges|price|prices|rate|rates|how much|insurance)\b/)) return 'Fees aren\'t listed on this page. ' + FRONT_DESK;
    if (has(/\b(doctor|doctors|dentist|dentists|dr|who)\b/)) return 'The dentist\'s details aren\'t on this page yet. ' + FRONT_DESK;
    if (has(/\b(brace|braces|aligner|implant|implants|root canal|rct|clean|cleaning|whiten|whitening|filling|fillings|crown|crowns|extraction|denture|dentures|scaling|treatment|treatments|service|services|kids|child|children)\b/))
      return 'The clinic\'s own treatment list isn\'t on this page yet. ' + FRONT_DESK;
    if (has(/\b(open|close|closed|timing|timings|time|hours|hour|sunday|today|tomorrow|when|saturday|weekend)\b/)) {
      var st = status();
      return 'We\'re open Monday to Saturday, 9 AM to 8 PM. Sunday closed.<br>Right now: <b>' + esc(st.text) + '</b> (India time).';
    }
    if (has(/\b(where|address|location|located|direction|directions|map|maps|reach|route|landmark|kadavanthra|giri)\b/))
      return 'We\'re at ' + esc(ADDRESS) + '. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>.';
    if (has(/\b(book|booking|appointment|appoint|slot|visit|consult|consultation)\b/))
      return 'Use the booking form on this page: pick a reason, a day and a time of day, and WhatsApp opens with your details filled in. Nothing is sent until you press send in WhatsApp. <a href="#book">Go to booking</a>.';
    if (has(/\b(phone|call|number|contact|mobile|whatsapp)\b/))
      return 'Call or WhatsApp the clinic on <a href="tel:+' + PHONE + '">' + PHONE_LABEL + '</a>.';
    if (has(/\b(email|mail)\b/)) return 'The clinic\'s email is <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.';
    if (has(/\b(experience|years|old|since|how long)\b/)) return 'The practice is listed with 28 years of experience.';
    return FRONT_DESK;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add(esc(q), 'me');
    var typing = add('Typing', 'bot msg--typing');
    setTimeout(function () { typing.remove(); add(answer(q), 'bot'); }, reduced ? 150 : 650);
  }
  function openChat() {
    cpanel.hidden = false; fab.setAttribute('aria-expanded', 'true');
    anim(cpanel, [{ opacity: 0, translate: '0 16px', scale: '.97' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 450, easing: EASE, fill: 'backwards' });
    if (!greeted) { greeted = true; add('Hello! I\'m the front desk assistant for Dental Care Centre, Giri Nagar. Ask about timings, the address or booking a visit.', 'bot'); }
    cin.focus({ preventScroll: true });
  }
  function closeChat() { if (cpanel.hidden) return; cpanel.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
  fab.addEventListener('click', function () { if (cpanel.hidden) openChat(); else closeChat(); });
  $('#chat-x').addEventListener('click', function () { closeChat(); fab.focus({ preventScroll: true }); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(cin.value); cin.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { var a = e.target.closest('a[href="#book"]'); if (a) closeChat(); });

  // On phones, tuck the bubble away over the hero and the booking form so it never covers their buttons.
  if ('IntersectionObserver' in window) {
    var mq = window.matchMedia('(max-width: 760px)'), over = {};
    var tuck = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { over[en.target.id || 'hero'] = en.isIntersecting; });
      chat.classList.toggle('is-tucked', mq.matches && cpanel.hidden && (over.hero || over.book));
    }, { threshold: 0.35 });
    tuck.observe($('.hero')); tuck.observe($('#book'));
  }
})();
