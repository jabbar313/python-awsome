/* Galaxy Dental Care concept preview. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var WA = '918123996838';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hours (SRM Road clinic), Asia/Kolkata ---------- */
  // minutes from midnight; 0 = Sunday
  var HOURS = { 0: [600, 840], 1: [600, 1140], 2: [600, 1140], 3: [600, 1140], 4: [600, 1140], 5: [600, 1140], 6: [600, 1140] };
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function istNow() {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' }).formatToParts(new Date());
    var g = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ''; };
    var h = +g('hour'); if (h === 24) h = 0;
    return { y: +g('year'), m: +g('month'), d: +g('day'), dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), min: h * 60 + (+g('minute')) };
  }
  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap;
  }
  function statusInfo() {
    var n = istNow(), t = HOURS[n.dow];
    if (n.min >= t[0] && n.min < t[1]) return { open: true, text: 'Open now, until ' + fmt(t[1]) };
    if (n.min < t[0]) return { open: false, text: 'Closed, opens today at ' + fmt(t[0]) };
    var nd = (n.dow + 1) % 7;
    return { open: false, text: 'Closed, opens tomorrow at ' + fmt(HOURS[nd][0]) };
  }
  function paintStatus() {
    var s = statusInfo();
    $$('[data-status]').forEach(function (el) {
      el.textContent = s.text;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
    var dow = istNow().dow;
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === dow); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- mobile menu ---------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  function setMenu(open) { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- scroll reveals: only below-the-fold items get a pre state ---------- */
  var revealItems = $$('.reveal, .tile');
  if (!reduce && 'IntersectionObserver' in window) {
    var vh = window.innerHeight;
    revealItems.forEach(function (el) { if (el.getBoundingClientRect().top > vh * 0.92) el.classList.add('pre'); });
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, delay = el.classList.contains('tile') ? n++ * 260 : 0;
        el.style.transitionDelay = delay + 'ms';
        el.setAttribute('data-delay', delay);
        el.classList.remove('pre');
        io.unobserve(el);
        setTimeout(function () { el.style.transitionDelay = ''; }, delay + 1000);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    revealItems.forEach(function (el) { if (el.classList.contains('pre')) io.observe(el); });
    // safety net: anything on screen after 2.6 s is shown, whatever the observer did
    setTimeout(function () {
      revealItems.forEach(function (el) { if (el.classList.contains('pre') && el.getBoundingClientRect().top < window.innerHeight) el.classList.remove('pre'); });
    }, 2600);
  }

  /* ---------- treatment filter ---------- */
  var tiles = $$('.tile');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      tiles.forEach(function (t) { t.hidden = !(f === 'all' || t.getAttribute('data-cat') === f); });
    });
  });

  /* ---------- side sheet ---------- */
  var sheetWrap = $('#sheet'), sheet = $('.sheet', sheetWrap), lastFocus = null, closeTimer = null, currentTx = null;
  function openSheet(tile) {
    clearTimeout(closeTimer);
    currentTx = tile;
    $('#sheet-cat').textContent = $('.tile__cat', tile).textContent;
    $('#sheet-title').textContent = $('.tile__name', tile).textContent;
    $('#sheet-body').innerHTML = $('.tile__more', tile).innerHTML;
    lastFocus = document.activeElement;
    sheetWrap.hidden = false;
    sheetWrap.classList.add('is-entering');
    void sheetWrap.offsetWidth;
    sheetWrap.classList.remove('is-entering');
    document.documentElement.style.overflow = 'hidden';
    sheet.scrollTop = 0;
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet(restore) {
    if (sheetWrap.hidden) return;
    sheetWrap.classList.add('is-entering');
    document.documentElement.style.overflow = '';
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () { sheetWrap.hidden = true; sheetWrap.classList.remove('is-entering'); }, reduce ? 0 : 380);
    if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  tiles.forEach(function (t) { $('.tile__btn', t).addEventListener('click', function () { openSheet(t); }); });
  $$('[data-close]', sheetWrap).forEach(function (b) { b.addEventListener('click', function () { closeSheet(); }); });
  sheetWrap.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = $$('button, a[href]', sheet), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  $('#sheet-book').addEventListener('click', function () {
    var name = currentTx ? $('.tile__name', currentTx).textContent : '';
    closeSheet(false);
    var input = $$('#tx-opts input').filter(function (i) { return i.value === name; })[0];
    if (input) { input.checked = true; goStep(2); }
    var book = $('#book');
    setTimeout(function () { book.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, 60);
  });

  /* ---------- booking widget ---------- */
  var form = $('#booker'), steps = $$('.step', form), prog = $$('.booker__progress li', form), step = 1;
  var optsBox = $('#tx-opts');
  tiles.map(function (t) { return $('.tile__name', t).textContent; }).concat(['Not sure yet, I need advice']).forEach(function (name) {
    var l = document.createElement('label'); l.className = 'opt';
    var i = document.createElement('input'); i.type = 'radio'; i.name = 'treatment'; i.value = name;
    var s = document.createElement('span'); s.textContent = name;
    l.appendChild(i); l.appendChild(s); optsBox.appendChild(l);
  });

  var SESSIONS = [
    { id: 'Morning', range: [600, 780], label: '10 AM to 1 PM' },
    { id: 'Afternoon', range: [780, 960], label: '1 PM to 4 PM' },
    { id: 'Evening', range: [960, 1140], label: '4 PM to 7 PM' }
  ];
  var daysBox = $('#days'), sessBox = $('#sessions');
  var now = istNow(), dayList = [];
  for (var i = 0; i < 14; i++) {
    var dt = new Date(Date.UTC(now.y, now.m - 1, now.d + i));
    var dow = dt.getUTCDay();
    var full = DAY_NAMES[dow] + ' ' + dt.getUTCDate() + ' ' + dt.toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' });
    var closedToday = i === 0 && now.min >= HOURS[dow][1] - 60;
    dayList.push({ dow: dow, full: full, today: i === 0, disabled: closedToday });
    var l = document.createElement('label'); l.className = 'day';
    var inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'day'; inp.value = full; inp.disabled = closedToday; inp.setAttribute('data-dow', dow); inp.setAttribute('data-today', i === 0 ? '1' : '0');
    var sp = document.createElement('span');
    sp.innerHTML = '<small>' + (i === 0 ? 'Today' : DAY_NAMES[dow].slice(0, 3)) + '</small><b>' + dt.getUTCDate() + '</b><small>' + dt.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }) + '</small>';
    l.appendChild(inp); l.appendChild(sp); daysBox.appendChild(l);
  }
  function renderSessions() {
    var day = $('input[name="day"]:checked', daysBox);
    var dow = day ? +day.getAttribute('data-dow') : 1, isToday = day && day.getAttribute('data-today') === '1';
    var prev = ($('input[name="session"]:checked', sessBox) || {}).value;
    sessBox.innerHTML = '';
    SESSIONS.forEach(function (s) {
      var sunday = dow === 0, label = sunday && s.id === 'Morning' ? '10 AM to 2 PM' : s.label;
      var off = (sunday && s.id !== 'Morning') || (isToday && istNow().min >= s.range[1] - 30);
      var l = document.createElement('label'); l.className = 'session';
      var inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'session'; inp.value = s.id + ' (' + label + ')'; inp.disabled = off;
      if (!off && prev && prev.indexOf(s.id) === 0) inp.checked = true;
      var sp = document.createElement('span'); sp.innerHTML = s.id + '<small>' + (off && sunday ? 'Closed on Sunday' : label) + '</small>';
      l.appendChild(inp); l.appendChild(sp); sessBox.appendChild(l);
    });
  }
  renderSessions();
  daysBox.addEventListener('change', renderSessions);

  function goStep(n) {
    step = n;
    steps.forEach(function (s) { var on = +s.getAttribute('data-step') === n; s.hidden = !on; s.classList.toggle('is-active', on); });
    prog.forEach(function (p, idx) { p.classList.toggle('is-on', idx < n); });
    $$('.step__err', form).forEach(function (e) { e.textContent = ''; });
    if (n === 3) updateWa();
  }
  function val(name) { var c = $('input[name="' + name + '"]:checked', form); return c ? c.value : ''; }
  function cleanPhone(v) {
    var d = v.replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d : '';
  }
  function message() {
    return 'Hello Galaxy Dental Care, I would like to book a visit.\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Day: ' + val('day') + '\n' +
      'Session: ' + val('session') + '\n' +
      'Clinic: ' + $('#b-clinic').value + '\n' +
      'Name: ' + $('#b-name').value.trim() + '\n' +
      'Phone: ' + $('#b-phone').value.trim();
  }
  var waGo = $('#wa-go');
  function updateWa() {
    var ok = $('#b-name').value.trim().length > 1 && !!cleanPhone($('#b-phone').value);
    var sum = $('#summary');
    sum.innerHTML = '';
    [['Treatment', val('treatment')], ['Day', val('day')], ['Session', val('session')], ['Clinic', $('#b-clinic').value]].forEach(function (r) {
      var p = document.createElement('p'); var b = document.createElement('b'); b.textContent = r[0] + ': '; p.appendChild(b); p.appendChild(document.createTextNode(r[1])); sum.appendChild(p);
    });
    waGo.setAttribute('aria-disabled', ok ? 'false' : 'true');
    waGo.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(message());
    return ok;
  }
  form.addEventListener('input', function () { if (step === 3) updateWa(); });
  form.addEventListener('change', function () { if (step === 3) updateWa(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      if (step === 1 && !val('treatment')) { $('#err-1').textContent = 'Please choose a treatment, or "Not sure yet".'; return; }
      if (step === 2 && (!val('day') || !val('session'))) { $('#err-2').textContent = 'Please pick a day and a session.'; return; }
      goStep(step + 1);
    });
  });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(step - 1); }); });
  waGo.addEventListener('click', function (e) {
    if (!updateWa()) {
      e.preventDefault();
      $('#err-3').textContent = $('#b-name').value.trim().length < 2 ? 'Please add your name.' : 'Please enter a 10-digit mobile number.';
    }
  });

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), panel = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');
  var waLink = '<a href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Galaxy Dental Care, I have a question.') + '" target="_blank" rel="noopener">WhatsApp</a>';
  var FALLBACK = "I'll pass this to the front desk, or tap " + waLink + ' to ask the team directly.';
  var KB = [
    [/(root ?canal|rct|endodont)/, 'Root canal treatment relieves the pain of an infected tooth and keeps your natural tooth. Dr. Maria Xavior, BDS, MDS (Endodontics), is on the team.'],
    [/(aligner|invisalign|brace|crooked|straight|orthodont)/, 'For braces and clear aligners (including Invisalign), Dr. Bibin Paily, Orthodontist, BDS, MDS (Invisalign and Orthodontic Treatments), sees patients.'],
    [/(implant|missing tooth|missing teeth)/, 'Dental implants replace one tooth, several, or a whole jaw. Dr. Faiz, Implantologist, BDS, MDS, is on the team. The full process can take several months while the bone heals.'],
    [/(child|\bkids?\b|baby|\bson\b|daughter|pedo|paedo)/, 'Kids dentistry (pedodontics) is for children aged 0 to 13. Dr. Gayathri, Pedodontist, BDS, MDS (Child Specialist), sees children.'],
    [/(wisdom|extract|surgery|surgeon)/, 'Wisdom tooth removal and oral surgery are handled by Dr. Basil, BDS, MDS (Oral Maxillofacial Surgery).'],
    [/(gum|laser|periodont|bleed)/, 'Gum care (periodontics) and laser treatments are with Dr. Reshma, BDS, MDS.'],
    [/(whiten|stain|yellow)/, 'Yes, teeth whitening is offered, to remove stains and discolouration.'],
    [/(veneer|smile makeover|aesthetic|cosmetic)/, 'Aesthetic dentistry, veneers and smile makeovers are offered. The team can explain the options at a visit.'],
    [/(denture)/, 'Yes, custom dentures are made to restore your smile and oral function.'],
    [/(crown|bridge|\bcaps?\b)/, 'Yes, crowns and bridges are offered to restore the function and look of your teeth.'],
    [/(filling|cavity|cavities|decay|broken)/, 'Yes, fillings are offered for cavities and damaged teeth.'],
    [/(x-?ray|scan)/, 'Digital X-rays are available, to find decay or gum disease that is invisible to the naked eye.'],
    [/(mouthguard|guard|grind|bruxism|sport)/, 'Custom mouthguards are made for sports or for teeth grinding.'],
    [/(emergency|urgent|pain|toothache|swelling|accident)/, 'For urgent dental needs, please call <a href="tel:+918123996838">81239 96838</a> or <a href="tel:+919947414999">99474 14999</a> to schedule an appointment.'],
    [/\b(price|prices|cost|costs|fee|fees|charge|charges|how much|rates?|discount|emi|insurance)\b/, FALLBACK],
    [/(time|timing|hour|open|close|when|sunday|today|tomorrow)/, function () { return 'SRM Road clinic: Monday to Saturday 10 AM to 7 PM, Sunday 10 AM to 2 PM. Right now: ' + statusInfo().text + '. For the Padamugal clinic, please call to confirm timings.'; }],
    [/(where|address|location|locate|direction|map|reach|kaloor|kacheripady|srm|padamugal|kakkanad|branch)/, 'SRM Road clinic: Amina Building, SRM Road, opposite State Bank of India, Ernakulam North, Kaloor, Kochi 682018. Padamugal clinic: near Padamugal Bus Stop, Civil Line Road, Kakkanad. <a href="#visit">See directions</a>.'],
    [/(phone|call|number|contact|mobile)/, 'Call <a href="tel:+918123996838">81239 96838</a> or <a href="tel:+919947414999">99474 14999</a>, or message on ' + waLink + '.'],
    [/(whatsapp)/, 'You can message the clinic on ' + waLink + ' at 81239 96838.'],
    [/(mail|email)/, 'Email: <a href="mailto:galaxydentalcare23@gmail.com">galaxydentalcare23@gmail.com</a>'],
    [/(book|appointment|appoint|slot|visit|consult)/, 'Use the <a href="#book">booking form</a> on this page: pick a treatment, a day and a session, and it opens WhatsApp with your details filled in.'],
    [/(doctor|dentist|dr\b|specialist|team|who)/, 'The team: Dr. Ashmy M Varghese and Dr. Maria Xavior (Chief Dental Surgeons), Dr. Arya Devi, Dr. Bibin Paily (Orthodontist), Dr. Basil (Oral Maxillofacial Surgery), Dr. Gayathri (Pedodontist), Dr. Reshma (Periodontist, laser treatments) and Dr. Faiz (Implantologist).'],
    [/(treatment|service|offer|do you do|procedure)/, 'Treatments include clear aligners and braces, root canal treatment, fillings, crowns and bridges, implants, dentures, whitening, veneers, aesthetic dentistry, wisdom tooth extraction, oral surgery, kids dentistry, digital X-rays, mouthguards, gum care and laser treatments.'],
    [/^(hi|hello|hey|good (morning|afternoon|evening)|namaskaram)\b/, 'Hello! I can help with timings, the address, treatments, doctors and booking.']
  ];
  function addMsg(html, who) {
    var m = document.createElement('div'); m.className = 'msg msg--' + who;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  function answer(q) {
    var t = q.toLowerCase();
    for (var k = 0; k < KB.length; k++) if (KB[k][0].test(t)) return typeof KB[k][1] === 'function' ? KB[k][1]() : KB[k][1];
    return FALLBACK;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg(q, 'me');
    var typing = addMsg('Typing', 'bot'); typing.classList.add('msg--typing');
    setTimeout(function () { typing.remove(); addMsg(answer(q), 'bot'); }, reduce ? 150 : 550);
  }
  var greeted = false;
  function setChat(open) {
    panel.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && !greeted) { greeted = true; addMsg('Hello! I can answer questions about timings, the address, treatments, doctors and booking. What would you like to know?', 'bot'); }
    if (open) input.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { setChat(panel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); fab.focus(); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a && window.innerWidth < 761) setChat(false); });

  // keep the bubble out of the way of the booking form on phones
  if ('IntersectionObserver' in window) {
    var over = { book: false, home: false };
    var tuck = function () { chat.classList.toggle('is-tucked', window.innerWidth < 761 && panel.hidden && (over.book || over.home)); };
    var watch = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.target.id === 'home') over.home = e.intersectionRatio > 0.45; else over.book = e.intersectionRatio > 0.15; });
      tuck();
    }, { threshold: [0, 0.1, 0.15, 0.2, 0.45, 0.6] });
    watch.observe($('.booker-shell')); watch.observe($('#home'));
  }

  /* ---------- Esc closes whatever is open ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!sheetWrap.hidden) closeSheet();
    else if (!panel.hidden) { setChat(false); fab.focus(); }
    else if (nav.classList.contains('is-open')) setMenu(false);
  });
})();
