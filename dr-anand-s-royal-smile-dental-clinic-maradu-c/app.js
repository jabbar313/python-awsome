/* Dr Anand's Royal Smile Dental Clinic, concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Every fact here comes from the clinic's current website. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var WA = '919207511121';
  var WA_PRETTY = '92075 11121';

  /* Web Animations helper with a force-show safety net: whatever happens, the element ends visible. */
  function anim(el, frames, opts) {
    if (!el || !el.animate || reduced) return null;
    var a = el.animate(frames, opts);
    setTimeout(function () { try { if (a.playState !== 'finished') a.finish(); } catch (e) { /* ignore */ } }, (opts.delay || 0) + (opts.duration || 0) + 2600);
    return a;
  }

  /* ---------- Fixed top bar height -> CSS var (no scroll listeners) ---------- */
  var topbar = $('#topbar');
  function setTop() { document.documentElement.style.setProperty('--top-h', Math.round(topbar.getBoundingClientRect().height) + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(topbar); else window.addEventListener('resize', setTop);

  /* ---------- Hours (Asia/Kolkata) ---------- */
  // Mon to Sat 10:00 AM to 7:00 PM, Sunday 10:00 AM to 2:00 PM (minutes from midnight).
  var HOURS = { 0: [600, 840], 1: [600, 1140], 2: [600, 1140], 3: [600, 1140], 4: [600, 1140], 5: [600, 1140], 6: [600, 1140] };
  var DOW = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function nowIST() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    return { y: +parts.year, m: +parts.month, d: +parts.day, dow: DOW[parts.weekday], mins: (+parts.hour % 24) * 60 + (+parts.minute) };
  }
  function fmt(mins) { var h = Math.floor(mins / 60), m = mins % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap; }
  function statusText() {
    var n = nowIST(), h = HOURS[n.dow];
    if (n.mins >= h[0] && n.mins < h[1]) return { open: true, text: 'Open now, until ' + fmt(h[1]) };
    if (n.mins < h[0]) return { open: false, text: 'Closed now, opens today at ' + fmt(h[0]) };
    return { open: false, text: 'Closed now, opens tomorrow at ' + fmt(HOURS[(n.dow + 1) % 7][0]) };
  }
  function renderStatus() {
    var s = statusText();
    $$('[data-status]').forEach(function (el) { el.textContent = s.text; el.classList.toggle('is-open', s.open); el.classList.toggle('is-closed', !s.open); });
    var dow = nowIST().dow;
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === dow); });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro: the name rises word by word, the smile line draws itself ---------- */
  $$('[data-word]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(38%) rotate(2deg)' }, { opacity: 1, transform: 'none' }], { duration: 1200, delay: 160 + i * 160, easing: EASE, fill: 'backwards' });
  });
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 150, easing: EASE, fill: 'backwards' });
  });
  anim($('.smile-arc'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1300, delay: 700, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'backwards' });
  anim($('.status-chip'), [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 40, easing: EASE, fill: 'backwards' });
  if (!reduced && $('.hero__glow') && $('.hero__glow').animate) {
    $('.hero__glow').animate([{ transform: 'translate3d(0, 0, 0) scale(1)' }, { transform: 'translate3d(-5vmax, 4vmax, 0) scale(1.08)' }], { duration: 16000, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
  }

  /* ---------- Scroll reveals (only for what starts below the fold, so nothing on screen blinks) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(sib, 4) * 90, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles rise in one by one, slowly (about 260 ms apart), as the grid scrolls in.
    var queue = 0, queueReset = 0;
    var tileIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var delay = queue * 260; queue++;
        clearTimeout(queueReset); queueReset = setTimeout(function () { queue = 0; }, 700);
        anim(en.target, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: delay, easing: EASE, fill: 'backwards' });
        tileIo.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    $$('.tx-card').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Treatments data ---------- */
  var TX = {
    general: { cat: 'Everyday care', name: 'General Dentistry', book: 'General Dentistry',
      desc: 'Your regular dental visit. Preventive care such as routine exams and cleanings helps keep teeth and gums healthy, and fillings repair teeth that are damaged.',
      covers: ['Routine exams', 'Cleanings', 'Fillings'] },
    rct: { cat: 'Restore and replace', name: 'Root Canal Treatment', book: 'Root Canal Treatment',
      desc: 'Endodontics is care for the inside of a tooth. Root canal therapy is one of the specialised services the clinic offers for more complex dental concerns, together with restorative dentistry that repairs damaged teeth.',
      covers: ['Root canal treatment', 'Endodontics', 'Restorative dentistry'] },
    perio: { cat: 'Everyday care', name: 'Periodontics and Laser Dentistry', book: 'Periodontics and Laser Dentistry',
      desc: 'Periodontal care looks after your gums. The clinic offers gum (periodontal) treatments, including gum disease treatment and laser dentistry.',
      covers: ['Gum treatments', 'Gum disease treatment', 'Laser dentistry'] },
    ortho: { cat: 'Straighten and smile', name: 'Orthodontics and Clear Aligners', book: 'Orthodontics and Clear Aligners',
      desc: 'Orthodontic treatment straightens misaligned teeth for better function and appearance. The clinic offers braces, and smile correction with clear aligners.',
      covers: ['Braces', 'Clear aligners', 'Smile correction'] },
    kids: { cat: 'Everyday care', name: 'Pedodontics', book: 'Pedodontics (kids dentistry)',
      desc: 'Pedodontics is dentistry for children. The clinic offers child-friendly dental care, as part of care for all age groups.',
      covers: ['Kids dentistry', 'Child-friendly dental care'] },
    surgery: { cat: 'Surgery', name: 'Oral Surgery', book: 'Oral Surgery',
      desc: 'When a tooth needs to be removed, or a concern needs a minor surgical procedure, it is handled under oral surgery.',
      covers: ['Extraction (tooth removal)', 'Minor oral surgery'] },
    cosmetic: { cat: 'Straighten and smile', name: 'Cosmetic Dentistry', book: 'Cosmetic Dentistry',
      desc: 'Cosmetic procedures improve the appearance of your smile. The clinic offers teeth whitening, veneers, bonding and hollywood smile.',
      covers: ['Teeth whitening', 'Veneers', 'Bonding', 'Hollywood smile'] },
    implants: { cat: 'Restore and replace', name: 'Dental Implants and Crowns', book: 'Dental Implants and Crowns',
      desc: 'Restorative treatments like crowns and dental implants repair damaged or missing teeth.',
      covers: ['Dental implants', 'Crowns'] },
    prostho: { cat: 'Restore and replace', name: 'Prosthodontics', book: 'Prosthodontics',
      desc: 'Prosthodontics restores and replaces teeth. The clinic offers crowns and bridges, and dentures.',
      covers: ['Crowns and bridges', 'Dentures'] },
    appliances: { cat: 'Restore and replace', name: 'Dental Appliances', book: 'Dental Appliances',
      desc: 'Dental appliances are one of the services the clinic lists. Call or WhatsApp the clinic to ask about the appliance you need.',
      covers: ['Dental appliances'] }
  };

  /* ---------- Filter chips ---------- */
  var grid = $('#tx-grid');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      grid.classList.toggle('is-filtered', f !== 'all');
      var shown = [];
      $$('.tx-card', grid).forEach(function (card) {
        var hit = f === 'all' || card.getAttribute('data-cat') === f;
        card.hidden = !hit;
        if (hit) shown.push(card);
      });
      shown.forEach(function (card, i) { anim(card, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 60, easing: EASE, fill: 'backwards' }); });
    });
  });

  /* ---------- Treatment side sheet (Esc, Close button, backdrop: all close it at any moment) ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, closeTimer = 0, openRaf = 0;
  function openSheet(id, opener) {
    var t = TX[id]; if (!t) return;
    clearTimeout(closeTimer); cancelAnimationFrame(openRaf);
    lastFocus = opener || document.activeElement;
    $('#sheet-cat').textContent = t.cat;
    $('#sheet-title').textContent = t.name;
    $('#sheet-desc').textContent = t.desc;
    $('#sheet-list').innerHTML = t.covers.map(function (c) { return '<li>' + c + '</li>'; }).join('');
    $('#sheet-book').setAttribute('data-book', id);
    $('#sheet-wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent("Hello Dr Anand's Royal Smile Dental Clinic, I have a question about " + t.name + '.');
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    openRaf = requestAnimationFrame(function () { openRaf = requestAnimationFrame(function () { sheet.classList.add('is-open'); }); });
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet(restore) {
    if (sheet.hidden) return;
    cancelAnimationFrame(openRaf);
    sheet.classList.remove('is-open');
    document.body.style.overflow = '';
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () { sheet.hidden = true; }, reduced ? 0 : 380);
    if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.tx-card').forEach(function (card) { card.addEventListener('click', function () { openSheet(card.getAttribute('data-id'), card); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) toggleChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Booking widget: builds a WhatsApp message, sends nothing ---------- */
  var form = $('#booker');
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SESSIONS = {
    week: [{ id: 'm', name: 'Morning', time: '10 AM to 1 PM', end: 780 }, { id: 'a', name: 'Afternoon', time: '1 PM to 4 PM', end: 960 }, { id: 'e', name: 'Evening', time: '4 PM to 7 PM', end: 1140 }],
    sun: [{ id: 'm', name: 'Morning', time: '10 AM to 12 PM', end: 720 }, { id: 'n', name: 'Midday', time: '12 PM to 2 PM', end: 840 }]
  };
  var state = { step: 1, dayIdx: -1, dow: -1 };
  var today = nowIST();
  var daysEl = $('#days'), sessEl = $('#sessions');
  var dayList = [];
  for (var i = 0; i < 14; i++) {
    var dt = new Date(Date.UTC(today.y, today.m - 1, today.d + i));
    var dow = dt.getUTCDay();
    var lastEnd = HOURS[dow][1];
    var full = DAYS[dow] + ' ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
    var closed = i === 0 && today.mins >= lastEnd - 30;
    dayList.push({ dow: dow, full: full, today: i === 0 });
    daysEl.insertAdjacentHTML('beforeend', '<label class="day"><input type="radio" name="day" value="' + full + '" data-idx="' + i + '"' + (closed ? ' disabled' : '') + '><span><small>' + (i === 0 ? 'Today' : i === 1 ? 'Tmrw' : DAYS[dow].slice(0, 3)) + '</small><b>' + dt.getUTCDate() + '</b><small>' + MONTHS[dt.getUTCMonth()].slice(0, 3) + '</small></span></label>');
  }
  function renderSessions() {
    var d = dayList[state.dayIdx];
    if (!d) { sessEl.innerHTML = ''; return; }
    var list = d.dow === 0 ? SESSIONS.sun : SESSIONS.week;
    var now = nowIST().mins;
    sessEl.innerHTML = list.map(function (s) {
      var gone = d.today && now >= s.end - 30;
      return '<label class="sess"><input type="radio" name="session" value="' + s.name + ' (' + s.time + ')"' + (gone ? ' disabled' : '') + '><span><b>' + s.name + '</b><small>' + s.time + '</small></span></label>';
    }).join('');
  }
  daysEl.addEventListener('change', function (e) {
    if (e.target.name !== 'day') return;
    state.dayIdx = +e.target.getAttribute('data-idx');
    renderSessions();
    err(2, '');
  });
  function val(name) { var c = form.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : ''; }
  function err(n, msg) { var el = form.querySelector('[data-err="' + n + '"]'); if (el) el.textContent = msg; }
  function go(step) {
    state.step = step;
    $$('.step', form).forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === step); });
    $$('.booker__progress li', form).forEach(function (li) { var n = +li.getAttribute('data-prog'); li.classList.toggle('is-active', n === step); li.classList.toggle('is-done', n < step); });
    var active = form.querySelector('.step.is-active');
    anim(active, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 550, easing: EASE, fill: 'backwards' });
    if (step === 3) updateWa();
  }
  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      if (state.step === 1) { if (!val('treatment')) return err(1, 'Choose a treatment first.'); err(1, ''); go(2); }
      else if (state.step === 2) { if (!val('day')) return err(2, 'Choose a day.'); if (!val('session')) return err(2, 'Choose a session.'); err(2, ''); go(3); }
    });
  });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { go(Math.max(1, state.step - 1)); }); });
  form.addEventListener('change', function (e) { if (e.target.name === 'treatment') err(1, ''); if (e.target.name === 'session') err(2, ''); });

  var waGo = $('#wa-go'), nameIn = $('#b-name'), phoneIn = $('#b-phone');
  function cleanPhone(p) { var d = (p || '').replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; }
  function validPhone(p) { return /^[6-9]\d{9}$/.test(cleanPhone(p)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function updateWa() {
    var t = val('treatment'), d = val('day'), s = val('session'), n = nameIn.value.trim(), p = phoneIn.value.trim();
    var ok = n.length > 1 && validPhone(p);
    var lines = ["Hello Dr Anand's Royal Smile Dental Clinic, I would like to book an appointment.", 'Treatment: ' + t, 'Day: ' + d, 'Session: ' + s, 'Name: ' + n, 'Phone: ' + p];
    waGo.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    waGo.setAttribute('aria-disabled', ok ? 'false' : 'true');
    $('#summary').innerHTML = '<span><b>Treatment:</b> ' + esc(t) + '</span><span><b>Day:</b> ' + esc(d) + '</span><span><b>Session:</b> ' + esc(s) + '</span>';
    return ok;
  }
  [nameIn, phoneIn].forEach(function (el) { el.addEventListener('input', function () { if (updateWa()) err(3, ''); }); });
  waGo.addEventListener('click', function (e) {
    if (!document.documentElement.classList.contains('js')) return;
    if (!updateWa()) {
      e.preventDefault();
      err(3, nameIn.value.trim().length < 2 ? 'Add your name.' : 'Add a 10-digit mobile number.');
    }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  // "Book this treatment" from the sheet: pre-select it and jump to day and session.
  $('#sheet-book').addEventListener('click', function () {
    var t = TX[this.getAttribute('data-book')];
    closeSheet(false);
    var r = t && form.querySelector('input[name="treatment"][value="' + t.book + '"]');
    if (r) r.checked = true;
    go(2);
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 60);
  });

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), chatIn = $('#chat-in');
  function toggleChat(open) {
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) { anim(chatPanel, [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE, fill: 'backwards' }); chatIn.focus({ preventScroll: true }); }
    else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { toggleChat(chatPanel.hidden); });
  $('#chat-x').addEventListener('click', function () { toggleChat(false); });

  var FRONT_DESK = "I'll pass this to the front desk, or tap WhatsApp to ask them directly: " + WA_PRETTY + '.';
  var LIST = 'General Dentistry, Root Canal Treatment, Periodontics and Laser Dentistry, Orthodontics and Clear Aligners, Pedodontics (kids dentistry), Oral Surgery, Cosmetic Dentistry, Dental Implants and Crowns, Prosthodontics and Dental Appliances.';
  var INTENTS = [
    [/price|cost|\bfees?\b|charge|\brates?\b|how much|expens|cheap|afford|discount|offer price/, "I can't share fees here. " + FRONT_DESK],
    [/insurance|emi|card|payment|pay /, FRONT_DESK],
    [/time|timing|hour|open|close|when|sunday|saturday|today|tomorrow/, function () { return 'The clinic is open Monday to Saturday, 10 AM to 7 PM, and Sunday, 10 AM to 2 PM.\nRight now: ' + statusText().text + '.'; }],
    [/where|address|location|locat|map|direction|reach|maradu|solomon|kochi/, "First floor, Solomon Tower, Maradu, Kochi, Ernakulam, Kerala 682304. Tap \"Open in Google Maps\" in the Visit section for directions."],
    [/e-?mail|\bmail\b/, "The clinic's website lists no email address. Please call or WhatsApp " + WA_PRETTY + ' or 92071 77123.'],
    [/phone|call|number|contact|whatsapp|mobile/, 'Call or WhatsApp ' + WA_PRETTY + ' or 92071 77123.'],
    [/doctor|dentist|\bdr\b|who will|who is/, "The clinic's doctors are Dr Anand Anil and Dr Arya Devi K N. For who will see you, " + FRONT_DESK.charAt(0).toLowerCase() + FRONT_DESK.slice(1)],
    [/implant|crown|bridge/, 'Yes. Dental Implants and Crowns are offered, and Prosthodontics covers crowns and bridges, and dentures. You can book it from the booking widget on this page.'],
    [/denture|prostho/, 'Yes. Prosthodontics at the clinic covers crowns and bridges, and dentures.'],
    [/root canal|rct|endo/, 'Yes. Root Canal Treatment (endodontics and restorative dentistry) is offered at the clinic.'],
    [/brace|aligner|ortho|straight|crooked|misalign/, 'Yes. Orthodontics is offered: braces, and smile correction with clear aligners.'],
    [/whiten|veneer|hollywood|cosmetic|bonding|smile design/, 'Yes. Cosmetic Dentistry at the clinic includes teeth whitening, veneers, bonding and hollywood smile.'],
    [/kid|child|children|baby|\bson\b|daughter|pedo|paedo|pedia/, 'Yes. Pedodontics (kids dentistry) is offered, with child-friendly dental care for younger patients.'],
    [/gum|laser|perio|bleed/, 'Yes. Periodontal (gum) treatments and laser dentistry are offered.'],
    [/extract|remov|pull|wisdom|surgery|surgical/, 'Yes. Extraction (tooth removal) and minor oral surgery are offered.'],
    [/clean|check|exam|filling|cavity|general/, 'Yes. General Dentistry covers routine exams, cleanings and fillings.'],
    [/appliance/, 'Yes. Dental appliances are one of the clinic\'s listed services. ' + FRONT_DESK],
    [/book|appoint|slot|schedule|visit|consult/, 'Use the booking widget on this page: choose a treatment, a day and a session, and it opens WhatsApp with your details filled in. Nothing is sent until you press send. Or call ' + WA_PRETTY + '.'],
    [/treatment|service|speciali|what do you do|procedure/, 'The clinic offers ' + LIST],
    [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, 'Hello! Ask me about timings, location, treatments, doctors or booking.'],
    [/thank/, 'You are welcome. See you at Solomon Tower, Maradu.']
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var k = 0; k < INTENTS.length; k++) if (INTENTS[k][0].test(s)) { var a = INTENTS[k][1]; return typeof a === 'function' ? a() : a; }
    return FRONT_DESK;
  }
  function addMsg(text, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    m.textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg(q, 'user');
    var typing = document.createElement('div');
    typing.className = 'msg msg--bot msg--typing';
    typing.setAttribute('aria-label', 'Typing');
    typing.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    setTimeout(function () { typing.remove(); addMsg(answer(q), 'bot'); }, reduced ? 150 : 650);
  }
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });

  // Tuck the chat bubble away on small screens while the booking form is on screen, so it never covers the WhatsApp button.
  if ('IntersectionObserver' in window && window.matchMedia('(max-width: 900px)').matches) {
    new IntersectionObserver(function (e) { if (chatPanel.hidden) chat.classList.toggle('is-tucked', e[0].isIntersecting); }, { rootMargin: '-10% 0px -10% 0px' }).observe(form);
  }
})();
