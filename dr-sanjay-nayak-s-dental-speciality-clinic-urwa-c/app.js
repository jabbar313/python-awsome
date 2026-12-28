/* Dr. Sanjay Nayak's Dental Speciality Clinic: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Everything on the page is readable without it. */
(function () {
  'use strict';

  var WA = '919845085835';
  var CLINIC = "Dr. Sanjay Nayak's Dental Speciality Clinic";
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Hours (from the clinic's website), minutes after midnight, Asia/Kolkata ---------- */
  var SESSIONS = [[540, 780], [960, 1140]]; // 9 AM to 1 PM, 4 PM to 7 PM
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var isOpenDay = function (d) { return d !== 0; };
  var fmt = function (m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ' ' + ap; };

  function kolkataNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    return { day: wd, mins: (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10), y: +parts.year, m: +parts.month, d: +parts.day };
  }

  function status() {
    var n = kolkataNow();
    if (isOpenDay(n.day)) {
      for (var i = 0; i < SESSIONS.length; i++) {
        var s = SESSIONS[i];
        if (n.mins >= s[0] && n.mins < s[1]) return { open: true, text: 'Open now · until ' + fmt(s[1]), next: i === 0 ? 'Evening session 4 PM to 7 PM. By appointment only.' : 'Last session of the day. By appointment only.' };
        if (n.mins < s[0]) return { open: false, text: 'Closed now · opens ' + fmt(s[0]) + ' today', next: 'Book ahead: consultations are strictly by appointment.' };
      }
    }
    for (var k = 1; k <= 7; k++) {
      var d = (n.day + k) % 7;
      if (isOpenDay(d)) return { open: false, text: 'Closed now · opens ' + (k === 1 ? 'tomorrow' : DAYS[d]) + ' ' + fmt(SESSIONS[0][0]), next: n.day === 0 ? 'Sunday closed. Send a WhatsApp request for the week ahead.' : 'Consultations strictly by appointment only.' };
    }
  }

  function paintStatus() {
    var st = status(), n = kolkataNow();
    $$('[data-status]').forEach(function (el) {
      el.textContent = st.text;
      el.classList.toggle('is-open', st.open);
      el.classList.toggle('is-closed', !st.open);
    });
    var next = $('#status-next'); if (next) next.textContent = st.next;
    $$('#week li').forEach(function (li) { li.classList.toggle('is-today', +li.dataset.day === n.day); });
    $$('.hours tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.dataset.day === n.day); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Header shadow once the page scrolls ---------- */
  var header = $('#site-header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Reveals: Web Animations with fill "backwards", so nothing is hidden by CSS ---------- */
  var running = [];
  function rise(el, delay) {
    if (reduced || !el.animate) return;
    var a = el.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }],
      { duration: 760, delay: delay || 0, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    running.push(a);
    // safety net: whatever happens (hidden tab, throttled timers) it is fully shown within 2.6 s
    setTimeout(function () { try { a.finish(); } catch (e) { /* already done */ } }, 2600 + (delay || 0));
  }
  if (!reduced && 'IntersectionObserver' in window) {
    // Hero tiles: one gentle cascade on load
    $$('.bento .tile').forEach(function (t, i) { rise(t, 80 + i * 90); });

    var revealIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { rise(e.target, 0); revealIo.unobserve(e.target); } });
    }, { rootMargin: '0px 0px 8% 0px' });
    $$('.reveal').forEach(function (el) { revealIo.observe(el); });

    // Treatment tiles rise one by one (~260 ms stagger) as the grid scrolls in
    var batch = [], flushT = null;
    var txIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { batch.push(e.target); txIo.unobserve(e.target); } });
      clearTimeout(flushT);
      flushT = setTimeout(function () {
        batch.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
        batch.forEach(function (el, i) { rise(el, i * 260); });
        batch = [];
      }, 16);
    }, { rootMargin: '0px 0px 6% 0px' });
    $$('.tx').forEach(function (el) { txIo.observe(el); });
  }

  /* ---------- Treatment filter ---------- */
  var chips = $$('.chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.dataset.filter;
      chips.forEach(function (o) { var on = o === c; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      $$('.tx').forEach(function (t) {
        var show = f === 'all' || t.dataset.tags.split(' ').indexOf(f) > -1;
        t.hidden = !show;
        if (show) { if (!reduced && t.animate) t.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: shown * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); shown++; }
      });
    });
  });

  /* ---------- Side sheet (close works at any moment: Esc, Close, backdrop) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, closeTimer = null, currentTx = null;
  var TX_NAMES = { 'root-canal': 'Root Canal Treatment', extraction: 'Tooth Extraction', orthodontic: 'Orthodontic', implants: 'Dental Implants', bleaching: 'Teeth Bleaching', cosmetic: 'Cosmetic Dentistry' };

  function openSheet(id, opener) {
    var card = $('.tx[data-id="' + id + '"]'); if (!card) return;
    currentTx = id;
    clearTimeout(closeTimer);
    lastFocus = opener || document.activeElement;
    $('#sheet-n').textContent = 'Treatment ' + $('.tx__n', card).textContent + ' of 06';
    $('#sheet-title').textContent = $('.tx__title', card).textContent;
    var body = $('#sheet-body'); body.innerHTML = '';
    var more = $('.tx__more', card).cloneNode(true);
    $$('img', more).forEach(function (im) { im.loading = 'eager'; });
    body.appendChild(more);
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('is-open'); }); });
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.body.style.overflow = '';
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () { sheet.hidden = true; }, reduced ? 0 : 420);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.dataset.open, b); }); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) toggleChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === panel)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var name = TX_NAMES[currentTx];
    var input = $('input[name="treatment"][value="' + name + '"]');
    if (input) input.checked = true;
    closeSheet();
    goStep(2);
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 60);
  });

  /* ---------- Booking widget: builds a wa.me link, sends nothing ---------- */
  var form = $('#book-form'), stepNow = 1;
  function goStep(n) {
    stepNow = n;
    $$('.step', form).forEach(function (s) { s.classList.toggle('is-active', +s.dataset.step === n); });
    $$('.booker__steps li').forEach(function (li) { li.classList.toggle('is-on', +li.dataset.dot <= n); });
    var active = $('.step.is-active', form);
    if (active && !reduced && active.animate) active.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    updateWa();
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.min(3, stepNow + 1)); if (stepNow === 3) $('#b-name').focus({ preventScroll: true }); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.max(1, stepNow - 1)); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  // Next 14 days in Asia/Kolkata; Sundays disabled; today disabled once the evening session has ended
  (function buildDays() {
    var n = kolkataNow(), wrap = $('#days'); wrap.innerHTML = '';
    var base = new Date(Date.UTC(n.y, n.m - 1, n.d, 12));
    var firstChecked = false;
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base.getTime() + i * 86400000), wd = dt.getUTCDay();
      var label = DAYS[wd] + ', ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      var dis = !isOpenDay(wd) || (i === 0 && n.mins >= SESSIONS[1][1] - 30);
      var l = document.createElement('label'); l.className = 'day';
      var inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'day'; inp.value = label; inp.disabled = dis;
      if (!dis && !firstChecked) { inp.checked = true; firstChecked = true; }
      var sp = document.createElement('span');
      sp.innerHTML = DAYS[wd].slice(0, 3) + '<b>' + dt.getUTCDate() + '</b>' + MONTHS[dt.getUTCMonth()].slice(0, 3);
      l.title = dis ? label + ' (closed)' : label;
      l.appendChild(inp); l.appendChild(sp); wrap.appendChild(l);
    }
  })();

  var nameIn = $('#b-name'), phoneIn = $('#b-phone'), hint = $('#b-hint'), waGo = $('#wa-go');
  function cleanPhone(v) { var d = v.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; }
  function val(name) { var c = $('input[name="' + name + '"]:checked', form); return c ? c.value : ''; }
  function updateWa() {
    var nm = nameIn.value.trim(), ph = cleanPhone(phoneIn.value), okPhone = /^[6-9]\d{9}$/.test(ph), ok = nm.length >= 2 && okPhone;
    var msg = 'Hello ' + CLINIC + ', I would like to book an appointment.\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Day: ' + val('day') + '\n' +
      'Session: ' + val('session') + '\n' +
      'Name: ' + (nm || '-') + '\n' +
      'Phone: ' + (phoneIn.value.trim() || '-');
    waGo.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    waGo.setAttribute('aria-disabled', ok ? 'false' : 'true');
    hint.classList.toggle('is-ok', ok);
    hint.textContent = ok ? 'Ready. WhatsApp opens with your request filled in; you press send.' :
      (nm.length < 2 ? 'Add your name and a 10-digit mobile number.' : 'Add a 10-digit mobile number starting with 6, 7, 8 or 9.');
  }
  form.addEventListener('input', updateWa);
  form.addEventListener('change', updateWa);
  waGo.addEventListener('click', function (e) {
    if (waGo.getAttribute('aria-disabled') === 'true') { e.preventDefault(); (nameIn.value.trim().length < 2 ? nameIn : phoneIn).focus(); }
  });
  updateWa();

  /* ---------- AI receptionist demo: scripted, offline, facts only ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), chatIn = $('#chat-in');
  var greeted = false;
  var FALLBACK = "I'll pass this to the front desk, or tap WhatsApp to ask them directly: wa.me/919845085835";
  var KB = [
    { k: /(timing|hour|open|close|when|time|morning|evening|today|sunday|saturday)/, a: 'The clinic is open Monday to Saturday, 9 AM to 1 PM and 4 PM to 7 PM. Sunday closed.\nConsultations are strictly by appointment only.' },
    { k: /(where|address|location|locat|direction|map|reach|urwa|ladyhill|temple)/, a: "Ashok Nagar Rd, opposite Marigudi Temple, Urwa Market, Ladyhill, Mangaluru, Karnataka 575003.\nThe Visit section has a Google Maps link." },
    { k: /(root ?canal|rct)/, a: 'Yes, the clinic does root canal treatment. It can save a natural tooth that is damaged, infected or badly decayed.' },
    { k: /(extract|remove|pull|wisdom)/, a: 'Yes, tooth extraction is offered, done carefully with your comfort in mind. For anything specific, the front desk can advise.' },
    { k: /(brace|align|ortho|crooked|retainer|straight)/, a: 'Yes, orthodontic treatment is offered: retainers, aligners and braces for crooked and misaligned teeth.' },
    { k: /(implant|missing|replace|tooth loss)/, a: 'Yes, the clinic provides dental implants for replacing missing teeth. Treating tooth loss is one of its focus areas.' },
    { k: /(bleach|whiten|white|stain|yellow)/, a: 'Yes, teeth bleaching is offered to remove stains and discolouration.' },
    { k: /(cosmetic|smile|gap|chip|reshap)/, a: 'Yes, cosmetic dentistry: whitening, reshaping teeth, closing gaps, filling cavities and repairing chips and rough spots.' },
    { k: /(treatment|service|offer|do you do|procedure)/, a: 'The clinic offers: Root Canal Treatment, Tooth Extraction, Orthodontic, Dental Implants, Teeth Bleaching and Cosmetic Dentistry, along with general and family dentistry.' },
    { k: /(book|appoint|slot|visit|consult)/, a: 'Consultations are strictly by appointment. Use the 3-step booking above to prepare a WhatsApp request, or WhatsApp +91 98450 85835 directly.' },
    { k: /(phone|call|number|contact|whatsapp|mobile|landline)/, a: 'Mobile and WhatsApp: +91 98450 85835\nClinic landline: 0824 245 6835' },
    { k: /(email|mail)/, a: 'Email: sujirnayak@gmail.com' },
    { k: /(doctor|dentist|who|sanjay|nayak|experience)/, a: "The clinic is run by Dr. Sanjay Nayak Sujir, with over 25 years of training and experience." },
    { k: /^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, a: 'Hello! Ask me about timings, location, treatments or booking.' }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    if (/(price|cost|fee|charge|rate|how much|insurance|emi|discount)/.test(s)) return FALLBACK;
    for (var i = 0; i < KB.length; i++) if (KB[i].k.test(s)) return KB[i].a;
    return FALLBACK;
  }
  function add(text, who) {
    var m = document.createElement('div'); m.className = 'msg msg--' + who; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  function ask(q) {
    q = (q || '').trim(); if (!q) return;
    add(q, 'me');
    var t = add('Typing...', 'bot'); t.classList.add('msg--typing');
    setTimeout(function () { t.classList.remove('msg--typing'); t.textContent = answer(q); log.scrollTop = log.scrollHeight; }, reduced ? 120 : 650);
  }
  function toggleChat(open) {
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && !greeted) { greeted = true; add("Hello, I'm the front desk assistant for " + CLINIC + ". Ask me about timings, location, treatments or booking.", 'bot'); }
    if (open) chatIn.focus({ preventScroll: true }); else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { toggleChat(chatPanel.hidden); });
  $('#chat-x').addEventListener('click', function () { toggleChat(false); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.dataset.q); }); });

  // On phones, tuck the bubble away while the booking form is on screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { chat.classList.toggle('is-tucked', e[0].isIntersecting && chatPanel.hidden); }, { rootMargin: '-20% 0px -20% 0px' }).observe($('#booker'));
  }
})();
