/* Dental Point concept preview. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var WA_NUMBER = '919744020555';
  var PHONE_DISPLAY = '+91 97440 20555';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- banner height drives header offset (banner wraps on small screens) ---------- */
  var bannerEl = $('.concept-banner');
  var fitBanner = function () { document.documentElement.style.setProperty('--banner-h', bannerEl.offsetHeight + 'px'); };
  fitBanner();
  window.addEventListener('resize', fitBanner);

  /* ---------- sticky header shadow ---------- */
  var head = $('#siteHead');
  var onScroll = function () { head.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- hours + open badge (Asia/Kolkata) ---------- */
  // Kadavanthra hours from their website: Mon to Sat 9:00 to 20:00, Sun 10:00 to 20:00.
  var HOURS = { 0: [10, 20], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 20] };
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var fmtHour = function (h) { var ap = h >= 12 ? 'PM' : 'AM'; var x = h % 12 || 12; return x + ' ' + ap; };

  function kolkataNow() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    var h = parseInt(o.hour, 10) % 24, m = parseInt(o.minute, 10);
    return { day: wd, mins: h * 60 + m };
  }

  function openStatus() {
    var n = kolkataNow(), today = HOURS[n.day];
    var openM = today[0] * 60, closeM = today[1] * 60;
    if (n.mins >= openM && n.mins < closeM) {
      return { open: true, text: 'Open now · until ' + fmtHour(today[1]) };
    }
    if (n.mins < openM) return { open: false, text: 'Closed · opens today at ' + fmtHour(today[0]) };
    var next = (n.day + 1) % 7;
    return { open: false, text: 'Closed · opens tomorrow at ' + fmtHour(HOURS[next][0]) };
  }

  function paintBadges() {
    var s = openStatus();
    $$('[data-open-badge]').forEach(function (b) {
      b.classList.toggle('is-open', s.open);
      b.classList.toggle('is-closed', !s.open);
      $('[data-open-text]', b).textContent = s.text;
    });
    var d = kolkataNow().day;
    $$('[data-hours] tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === d); });
    return s;
  }
  paintBadges();
  setInterval(paintBadges, 60000);

  /* ---------- scroll reveals (no opacity baked into CSS; WAAPI + safety net) ---------- */
  var revealed = new WeakSet();
  function reveal(el, delay) {
    if (revealed.has(el) || reduceMotion || !el.animate) return;
    revealed.add(el);
    var a = el.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }],
      { duration: 820, delay: delay || 0, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'backwards' });
    setTimeout(function () { try { if (a.playState !== 'finished') a.finish(); } catch (e) {} }, (delay || 0) + 2600);
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        if (el.hasAttribute('data-tx-grid')) {
          // treatments rise in one by one, ~260 ms apart
          $$('.tx:not([hidden])', el).forEach(function (t, i) { reveal(t, i * 260); });
        } else if (el.hasAttribute('data-reveal-group')) {
          $$('[data-reveal]', el).forEach(function (c, i) { revealed.has(c) || reveal(c, i * 120); });
        } else {
          reveal(el, 0);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    $$('[data-tx-grid], [data-reveal-group]').forEach(function (g) { io.observe(g); });
    $$('[data-reveal]').forEach(function (el) { if (!el.closest('[data-reveal-group]')) io.observe(el); });
  }

  /* ---------- treatments: filter chips ---------- */
  var grid = $('[data-tx-grid]');
  var tiles = $$('.tx', grid);
  $$('[data-chips] .chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('[data-chips] .chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show && !reduceMotion && t.animate) {
          t.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: shown * 60, easing: 'ease-out', fill: 'backwards' });
          shown++;
        }
      });
    });
  });

  /* ---------- treatments: side sheet ---------- */
  var sheet = $('[data-sheet]'), backdrop = $('[data-sheet-backdrop]');
  var lastFocus = null, currentKey = '';
  function openSheet(tile) {
    lastFocus = document.activeElement;
    currentKey = tile.getAttribute('data-key');
    $('[data-sheet-cat]').textContent = $('.tx-cat', tile).textContent;
    $('[data-sheet-title]').textContent = $('h3', tile).textContent;
    $('[data-sheet-lede]').textContent = $('.tx-lede', tile).textContent;
    $('[data-sheet-body]').innerHTML = $('.tx-body', tile).innerHTML;
    sheet.hidden = false; backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    if (!reduceMotion && sheet.animate) {
      sheet.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.1,1)' });
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
    $('[data-sheet-close]').focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.getAnimations && sheet.getAnimations().forEach(function (a) { a.cancel(); });
    sheet.hidden = true; backdrop.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  tiles.forEach(function (t) {
    t.addEventListener('click', function () { openSheet(t); });
  });
  $('[data-sheet-close]').addEventListener('click', closeSheet);
  backdrop.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); closeChat(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', sheet); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('[data-sheet-plan]').addEventListener('click', function () {
    var key = currentKey;
    closeSheet();
    selectTreatment(key);
    $('#book').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- booking planner (sends nothing; ends in a wa.me link) ---------- */
  var form = $('[data-planner-form]');
  var state = { tx: '', day: '', dayLabel: '', sess: '' };
  var TX_OPTIONS = ['Dental checkup and cleaning', 'Root canal treatment', 'Invisalign and clear aligners', 'Dental implants', 'Pediatric dentistry',
    'Laminate veneers', 'Smile design', 'Zoom whitening', 'Gum contouring', 'Full mouth rehabilitation', 'Dentures and overdentures', 'Teeth jewellery', 'Not sure yet, I need advice'];
  var optWrap = $('[data-tx-options]');
  TX_OPTIONS.forEach(function (t, i) {
    var l = document.createElement('label'); l.className = 'opt';
    l.innerHTML = '<input type="radio" name="tx" value="' + t + '" id="tx' + i + '"><span>' + t + '</span>';
    optWrap.appendChild(l);
  });

  var dayWrap = $('[data-days]');
  (function buildDays() {
    var base = new Date();
    var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' });
    var wdFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long' });
    for (var i = 0; i < 8; i++) {
      var d = new Date(base.getTime() + i * 86400000);
      var parts = fmt.formatToParts(d), o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : o.weekday;
      var full = wdFmt.format(d) + ' ' + o.day + ' ' + o.month;
      var l = document.createElement('label'); l.className = 'day';
      l.innerHTML = '<input type="radio" name="day" value="' + full + '" data-wd="' + wdFmt.format(d) + '"><span><b>' + label + '</b><small>' + o.day + ' ' + o.month + '</small></span>';
      dayWrap.appendChild(l);
    }
  })();

  var SESSIONS = [
    { v: 'Morning', s: 'from opening to 12 PM' },
    { v: 'Afternoon', s: '12 PM to 4 PM' },
    { v: 'Evening', s: '4 PM to 8 PM' }
  ];
  var sessWrap = $('[data-sessions]');
  SESSIONS.forEach(function (s) {
    var l = document.createElement('label'); l.className = 'sess';
    l.innerHTML = '<input type="radio" name="sess" value="' + s.v + '"><span><b>' + s.v + '</b><small>' + s.s + '</small></span>';
    sessWrap.appendChild(l);
  });

  var steps = $$('.pstep', form), prog = $$('[data-prog]');
  function goStep(n) {
    steps.forEach(function (s) { s.classList.toggle('is-on', +s.getAttribute('data-step') === n); });
    prog.forEach(function (p) { var k = +p.getAttribute('data-prog'); p.classList.toggle('is-on', k === n); p.classList.toggle('is-done', k < n); });
    var first = $('.pstep.is-on input, .pstep.is-on button', form);
    if (first && document.activeElement && form.contains(document.activeElement)) first.focus({ preventScroll: true });
    if (n === 3) updateSummary();
  }
  function selectTreatment(key) {
    var r = $$('input[name=tx]', form).filter(function (x) { return x.value === key; })[0];
    if (r) { r.checked = true; state.tx = key; $('[data-step="1"] [data-next]').disabled = false; }
    goStep(1);
  }

  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'tx') { state.tx = t.value; $('[data-step="1"] [data-next]').disabled = false; }
    if (t.name === 'day') { state.day = t.value; state.wd = t.getAttribute('data-wd'); }
    if (t.name === 'sess') state.sess = t.value;
    if (t.name === 'day' || t.name === 'sess') {
      $('[data-step="2"] [data-next]').disabled = !(state.day && state.sess);
      if (state.wd) {
        var h = HOURS[DAY_NAMES.indexOf(state.wd)];
        $('[data-day-hint]').textContent = state.wd + ' hours at Kadavanthra: ' + fmtHour(h[0]) + ' to ' + fmtHour(h[1]) + '. The clinic confirms the exact time.';
      }
    }
  });
  form.addEventListener('input', function (e) { if (e.target.name === 'name' || e.target.name === 'phone') updateSummary(); });
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(+b.closest('.pstep').getAttribute('data-step') + 1); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(+b.closest('.pstep').getAttribute('data-step') - 1); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  var wa = $('[data-wa]');
  function validPhone(p) { var d = p.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return /^[6-9]\d{9}$/.test(d); }
  function updateSummary() {
    var name = form.elements.name.value.trim(), phone = form.elements.phone.value.trim();
    $('[data-summary]').innerHTML = '<span><b>Treatment:</b> ' + esc(state.tx || 'not chosen') + '</span><span><b>When:</b> ' + esc((state.day || 'no day') + ', ' + (state.sess || 'no session')) + '</span>';
    var ok = name.length >= 2 && validPhone(phone) && state.tx && state.day && state.sess;
    var err = '';
    if (phone && !validPhone(phone)) err = 'Please enter a 10-digit mobile number.';
    $('[data-err]').textContent = err;
    var msg = 'Hello Dental Point, I would like to book a visit at Kadavanthra.\n' +
      'Treatment: ' + state.tx + '\nPreferred day: ' + state.day + '\nSession: ' + state.sess +
      '\nName: ' + name + '\nPhone: ' + phone + '\n(Sent from the concept preview planner)';
    wa.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
    wa.classList.toggle('is-disabled', !ok);
    wa.setAttribute('aria-disabled', ok ? 'false' : 'true');
  }
  wa.addEventListener('click', function (e) {
    if (wa.classList.contains('is-disabled')) { e.preventDefault(); updateSummary(); if (!$('[data-err]').textContent) $('[data-err]').textContent = 'Please add your name and a 10-digit mobile number.'; }
  });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('[data-chat]'), panel = $('[data-chat-panel]'), log = $('[data-chat-log]'), toggle = $('[data-chat-toggle]');
  var FALLBACK = 'I\'ll pass this to the front desk, or tap <a href="https://wa.me/' + WA_NUMBER + '" target="_blank" rel="noopener">WhatsApp</a>.';
  var RULES = [
    { k: ['open', 'hour', 'timing', 'time', 'sunday', 'today', 'close'], a: function () { return 'Kadavanthra is open Monday to Saturday, 9 AM to 8 PM, and Sunday, 10 AM to 8 PM. Right now: ' + openStatus().text + '.'; } },
    { k: ['emergency', 'urgent', 'pain', 'swelling', 'walk-in', 'walk in'], a: 'There is a dedicated treatment room for walk-in and emergency appointments. For urgent concerns, call <a href="tel:+919744020555">' + PHONE_DISPLAY + '</a>.' },
    { k: ['cost', 'price', 'fee', 'charge', 'emi', 'how much', 'payment', 'rate'], a: 'Costs depend on your assessment: the clinic gives an itemised estimate after it, and flexible EMI options are available. For a figure, I\'ll pass this to the front desk, or tap <a href="https://wa.me/' + WA_NUMBER + '" target="_blank" rel="noopener">WhatsApp</a>.' },
    { k: ['where', 'address', 'location', 'locate', 'direction', 'map', 'reach'], a: 'Metro Pillar 779, GCDA Junction, Sahodaran Ayyappan Rd, near Medilab, Kadavanthra, Kochi 682020. There are also Dental Point clinics in Mulanthuruthy and Thrippunithura.' },
    { k: ['park', 'car', 'wheelchair', 'access', 'elderly', 'ground floor'], a: 'The clinic is on the ground floor and wheelchair friendly, with parking space for 10+ cars.' },
    { k: ['invisalign', 'aligner', 'brace', 'straight', 'ortho', 'crooked'], a: 'Dental Point is a certified Invisalign provider. The clinic\'s orthodontist is Dr. Meenu Mohan, MDS.' },
    { k: ['root canal', 'rct', 'infect', 'decay'], a: 'Root canal treatment helps save a tooth that is badly infected or decayed. The root canal specialist is Dr. Akhil Karickal Mohan, MDS, founder of Dental Point.' },
    { k: ['implant', 'missing', 'all-on-4', 'all on 4', 'denture', 'replace'], a: 'Dental Point offers single implants, All-on-4 and full mouth implants, plus dentures and overdentures. A CBCT scan and OPG are taken first to check the bone.' },
    { k: ['child', 'kid', 'son', 'daughter', 'baby', 'pediatric', 'paediatric'], a: 'Dr. Aswani Anil is the clinic\'s pediatric dentist. Children\'s check-ups are suggested at least every six months.' },
    { k: ['whiten', 'veneer', 'smile', 'cosmetic', 'gum', 'jewel'], a: 'Cosmetic care includes Zoom whitening, home whitening, laminate and composite veneers, smile design, gum contouring and teeth jewellery.' },
    { k: ['doctor', 'dentist', 'team', 'who', 'specialist', 'akhil', 'meenu'], a: 'The team is led by Dr. Akhil Karickal Mohan, MDS (Root Canal specialist, Founder &amp; CEO) and Dr. Meenu Mohan, MDS (Orthodontist), with Dr. Anu (Dental Surgeon), Dr. Aswani Anil (Pediatric Dentist) and a specialist panel.' },
    { k: ['cbct', 'x-ray', 'xray', 'scan', 'technology', 'equipment', 'steril'], a: 'The clinic has an in-house CBCT scanner, full mouth X-ray, an iTero Lumina scanner and a B-class autoclave.' },
    { k: ['book', 'appointment', 'slot', 'visit', 'schedule'], a: 'Use the planner on this page: it opens WhatsApp with your details filled in. Or call <a href="tel:+919744020555">' + PHONE_DISPLAY + '</a>.' },
    { k: ['phone', 'call', 'number', 'contact', 'email', 'mail', 'whatsapp'], a: 'Call or WhatsApp <a href="tel:+919744020555">' + PHONE_DISPLAY + '</a>, or email <a href="mailto:contact@dentalpoint.in">contact@dentalpoint.in</a>.' },
    { k: ['hello', 'hi', 'hey', 'namaste'], a: 'Hello! Ask me about timings, location, parking, treatments or the doctors.' }
  ];
  function answer(q) {
    var s = ' ' + q.toLowerCase() + ' ';
    for (var i = 0; i < RULES.length; i++) {
      for (var j = 0; j < RULES[i].k.length; j++) {
        var key = RULES[i].k[j];
        var hit = key.length <= 3 ? new RegExp('(^|[^a-z])' + key + '([^a-z]|$)').test(s) : s.indexOf(key) !== -1;
        if (hit) { var a = RULES[i].a; return typeof a === 'function' ? a() : a; }
      }
    }
    return FALLBACK;
  }
  function addMsg(html, who) {
    var m = document.createElement('div'); m.className = 'msg ' + who;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  function ask(q) {
    if (!q) return;
    addMsg(q, 'me');
    var typing = document.createElement('div'); typing.className = 'msg bot'; typing.textContent = '…'; log.appendChild(typing);
    setTimeout(function () { typing.remove(); addMsg(answer(q), 'bot'); }, reduceMotion ? 50 : 450);
  }
  var greeted = false;
  function openChat() {
    panel.hidden = false; toggle.setAttribute('aria-expanded', 'true');
    if (!greeted) { greeted = true; addMsg('Hello, this is the Dental Point front desk demo. I can answer questions about timings, location, treatments and the team.', 'bot'); }
    if (!reduceMotion && panel.animate) panel.animate([{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    $('#chatInput').focus({ preventScroll: true });
  }
  function closeChat() { if (panel.hidden) return; panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', function () { panel.hidden ? openChat() : closeChat(); });
  $('[data-chat-close]').addEventListener('click', function () { closeChat(); toggle.focus(); });
  $$('[data-chat-quick] button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  $('[data-chat-form]').addEventListener('submit', function (e) {
    e.preventDefault();
    var inp = $('#chatInput'); var q = inp.value.trim(); inp.value = ''; ask(q);
  });

  // test hook for the self-check script
  window.__dp = { answer: answer, openStatus: openStatus };
})();
