/* Dental Boutique & Implant Centre, Bejai: concept preview by Tayhami Labs.
   Vanilla JS, no network. Every piece of content is in the HTML, so the page reads fine with JS off.
   Motion uses the Web Animations API with fill "backwards": nothing is hidden in CSS, and every
   animation ends on the element's natural state. */
(function () {
  'use strict';

  var WA = '919074731577';
  var TEL = '+916360886892';
  var TEL_SHOW = '+91 63608 86892';
  var WA_SHOW = '+91 90747 31577';
  var ADDRESS = '2-8-614/1, Anegundi Residential Cross Road, Bejai, Mangaluru, Karnataka 575004';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=Dental%20Boutique%20%26%20Implant%20Centre%2C%20Anegundi%20Residential%20Cross%20Road%2C%20Bejai%2C%20Mangaluru%20575004';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22,.9,.24,1)';

  /* ---------- banner height + header state ---------- */
  var banner = document.querySelector('.preview-banner');
  function setBh() { document.documentElement.style.setProperty('--bh', banner.offsetHeight + 'px'); }
  setBh();
  window.addEventListener('resize', setBh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setBh);
  var header = document.querySelector('.site-header');
  var topSentinel = document.createElement('div');
  topSentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none';
  document.body.prepend(topSentinel);
  new IntersectionObserver(function (e) { header.classList.toggle('is-scrolled', !e[0].isIntersecting); }).observe(topSentinel);

  /* ---------- hours (Asia/Kolkata) ---------- */
  // minutes from midnight; Sunday = 0
  var WEEK = [[10.5, 13, 15.5, 19], [10, 13, 15.5, 20.5], [10, 13, 15.5, 20.5], [10, 13, 15.5, 20.5], [10, 13, 15.5, 20.5], [10, 13, 15.5, 20.5], [10.5, 13, 15.5, 19.5]]
    .map(function (d) { return [[d[0] * 60, d[1] * 60], [d[2] * 60, d[3] * 60]]; });
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function istNow() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var y = +o.year, m = +o.month - 1, d = +o.day;
    var dow = new Date(Date.UTC(y, m, d)).getUTCDay();
    return { y: y, m: m, d: d, dow: dow, min: (+o.hour % 24) * 60 + (+o.minute) };
  }
  function fmt(min) {
    var h = Math.floor(min / 60), mm = min % 60, ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap;
  }
  function statusText() {
    var n = istNow(), today = WEEK[n.dow];
    for (var i = 0; i < today.length; i++) {
      if (n.min >= today[i][0] && n.min < today[i][1]) return { open: true, t: 'Open now, until ' + fmt(today[i][1]), s: 'Open until ' + fmt(today[i][1]) };
    }
    for (var j = 0; j < today.length; j++) {
      if (n.min < today[j][0]) return { open: false, t: 'Closed, opens ' + fmt(today[j][0]), s: 'Opens ' + fmt(today[j][0]) };
    }
    var nx = fmt(WEEK[(n.dow + 1) % 7][0][0]);
    return { open: false, t: 'Closed, opens ' + nx + ' tomorrow', s: 'Opens ' + nx + ' tomorrow' };
  }
  function paintStatus() {
    var s = statusText();
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.innerHTML = '';
      var l = document.createElement('span'); l.className = 'st-l'; l.textContent = s.t;
      var sh = document.createElement('span'); sh.className = 'st-s'; sh.textContent = s.s; sh.setAttribute('aria-hidden', 'true');
      el.appendChild(l); el.appendChild(sh);
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
    var dow = istNow().dow;
    document.querySelectorAll('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.dataset.day === dow); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- motion helpers ---------- */
  function rise(el, delay, dist, dur) {
    if (reduce || !el.animate) return;
    var a = el.animate([{ opacity: 0, transform: 'translateY(' + (dist || 18) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: dur || 900, delay: delay || 0, easing: EASE, fill: 'backwards' });
    // safety net: never leave anything mid-animation
    setTimeout(function () { try { a.finish(); } catch (e) { /* already done */ } }, (delay || 0) + (dur || 900) + 2600);
  }
  // hero entrance
  document.querySelectorAll('[data-rise]').forEach(function (el, i) { rise(el, 120 + i * 140, 16, 1000); });
  var bandImg = document.querySelector('.band__pic img');
  if (!reduce && bandImg && bandImg.animate) {
    bandImg.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 2200, easing: EASE, fill: 'backwards' });
    var bandFrame = document.querySelector('.band__frame');
    bandFrame.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 1200, delay: 420, easing: EASE, fill: 'backwards' });
  }
  // scroll reveals
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      var sibs = Array.prototype.filter.call(en.target.parentElement.children, function (c) { return c.classList.contains('reveal'); });
      rise(en.target, Math.max(0, sibs.indexOf(en.target)) * 110, 20, 900);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // treatment tiles: rise in one by one (~260 ms stagger) when the grid scrolls in
  var grid = document.getElementById('tx-grid');
  var tilesDone = false;
  new IntersectionObserver(function (entries, obs) {
    if (!entries[0].isIntersecting || tilesDone) return;
    tilesDone = true; obs.disconnect();
    Array.prototype.forEach.call(grid.querySelectorAll('.tile:not([hidden])'), function (t, i) { rise(t, i * 260, 28, 950); });
  }, { threshold: 0.08 }).observe(grid);

  /* ---------- treatments: filter + sheet ---------- */
  var TX = {
    diagnostic: { name: 'Diagnostic procedures', group: 'Everyday care', book: 'Diagnostic procedures (check-up)',
      desc: 'The first step for most visits: a consultation and a careful look at your teeth and gums, with digital X-rays when a closer view is needed.',
      list: ['Consultation', 'Digital X-rays (RVG)', 'Oral cancer screening', 'Periodontal evaluation'] },
    preventive: { name: 'Preventive treatments', group: 'Everyday care', book: 'Preventive treatments',
      desc: 'Care that keeps teeth clean and protected: a professional clean to remove buildup, then fluoride and sealants to help protect the surface.',
      list: ['Professional scaling', 'Polishing', 'Fluoride treatment', 'Sealants'] },
    restorative: { name: 'Restorative care', group: 'Repair and replace', book: 'Restorative care',
      desc: 'Repairing teeth that are decayed or damaged, from a simple filling to root canal treatment and a crown.',
      list: ['Fillings', 'Root canal treatment (RCT)', 'Post and core', 'Crown placement'],
      extra: 'The clinic makes its crowns and veneers in European porcelain, tailored to look like natural teeth.' },
    prosthodontics: { name: 'Prosthodontics', group: 'Repair and replace', book: 'Prosthodontics',
      desc: 'Replacing missing teeth, with options from removable dentures to fixed bridges and dental implants.',
      list: ['Complete dentures', 'Partial dentures', 'Fixed bridges', 'Precision dental implants'] },
    surgery: { name: 'Oral surgery', group: 'Surgery and gums', book: 'Oral surgery',
      desc: 'Surgical care for teeth and the jaw bone, including removing teeth that cannot be saved and wisdom teeth.',
      list: ['Extractions', 'Wisdom tooth surgery', 'Bone grafting'] },
    gums: { name: 'Periodontal (gum) care', group: 'Surgery and gums', book: 'Periodontal (gum) care',
      desc: 'Treatment for the gums and the tissue that holds teeth in place, from a deep clean to gum surgery.',
      list: ['Deep cleaning', 'Flap surgery', 'Gum grafting'] },
    cosmetic: { name: 'Cosmetic dentistry', group: 'Smile and alignment', book: 'Cosmetic dentistry',
      desc: 'Changing how your teeth look: their colour, shape and the overall balance of your smile.',
      list: ['Teeth whitening', 'Porcelain veneers', 'Smile designing', 'Bonding'],
      extra: 'The clinic makes its veneers and crowns in European porcelain, tailored to look like natural teeth.' },
    orthodontics: { name: 'Orthodontics', group: 'Smile and alignment', book: 'Orthodontics',
      desc: 'Straightening teeth and correcting the bite with clear aligners or braces, then retainers to hold the result.',
      list: ['Clear aligners', 'Metal braces', 'Ceramic braces', 'Customised retainers'] },
    pediatric: { name: 'Pediatric dentistry', group: 'Children', book: 'Pediatric dentistry',
      desc: 'Dental care for children and their milk teeth, including fillings and keeping space for the adult teeth to come.',
      list: ['Milk tooth fillings', 'Pulpotomy', 'Space maintainers'] },
    nightguards: { name: 'Night guards', group: 'Everyday care', book: 'Night guards',
      desc: 'A custom guard worn at night to protect the teeth, along with help for sensitive teeth and treatment of oral infections.',
      list: ['Custom night guards', 'Sensitivity management', 'Oral infection treatments'] }
  };

  var chips = document.querySelectorAll('.chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.dataset.filter;
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on); });
      var shown = 0;
      grid.querySelectorAll('.tile').forEach(function (t) {
        var show = f === 'all' || t.dataset.group === f;
        t.hidden = !show;
        if (show) { rise(t, shown * 90, 12, 600); shown++; }
      });
    });
  });

  var sheet = document.getElementById('sheet');
  var panel = sheet.querySelector('.sheet__panel');
  var lastFocus = null, currentTx = null, sheetAnims = [];
  function openSheet(id, opener) {
    var t = TX[id]; if (!t) return;
    currentTx = id; lastFocus = opener || document.activeElement;
    document.getElementById('sheet-group').textContent = t.group;
    document.getElementById('sheet-title').textContent = t.name;
    document.getElementById('sheet-desc').textContent = t.desc;
    var ul = document.getElementById('sheet-list'); ul.innerHTML = '';
    t.list.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
    document.getElementById('sheet-extra').textContent = t.extra || '';
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    if (!reduce && panel.animate) {
      sheetAnims = [
        panel.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 520, easing: EASE }),
        sheet.querySelector('.sheet__backdrop').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: 'ease-out' })
      ];
    }
    sheet.querySelector('.sheet__close').focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheetAnims.forEach(function (a) { try { a.cancel(); } catch (e) { /* ignore */ } });
    sheetAnims = [];
    sheet.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  grid.addEventListener('click', function (e) {
    var tile = e.target.closest('.tile'); if (!tile) return;
    openSheet(tile.dataset.id, tile.querySelector('.tile__open'));
  });
  sheet.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) toggleChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = panel.querySelectorAll('button, a[href]'); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.getElementById('sheet-book').addEventListener('click', function () {
    var t = TX[currentTx]; closeSheet();
    var r = form.querySelector('input[name="treatment"][value="' + t.book + '"]');
    if (r) r.checked = true;
    goStep(2);
    document.getElementById('book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = document.getElementById('booker');
  var steps = form.querySelectorAll('.step');
  var dots = form.querySelectorAll('.booker__steps li');
  var daysBox = document.getElementById('days');
  var waGo = document.getElementById('wa-go');
  var err = document.getElementById('b-err');
  var step = 1;

  function goStep(n) {
    step = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.dataset.step === n); });
    dots.forEach(function (d) { var k = +d.dataset.dot; d.classList.toggle('is-current', k === n); d.classList.toggle('is-done', k < n); });
    var act = form.querySelector('.step.is-active');
    if (!reduce && act.animate) act.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
    if (n === 2) syncSessions();
    update();
  }

  // next 14 days in IST
  (function buildDays() {
    var n = istNow();
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(n.y, n.m, n.d + i));
      var dow = dt.getUTCDay(), day = dt.getUTCDate(), mon = MONTHS[dt.getUTCMonth()];
      var label = document.createElement('label');
      label.className = 'opt day';
      var inp = document.createElement('input');
      inp.type = 'radio'; inp.name = 'day'; inp.value = DAYS[dow] + ' ' + day + ' ' + mon; inp.dataset.dow = dow; inp.dataset.today = i === 0 ? '1' : '';
      if (i === 0) {
        var last = WEEK[dow][1][1];
        if (n.min >= last) inp.disabled = true;
      }
      var sp = document.createElement('span');
      sp.innerHTML = '<b>' + (i === 0 ? 'Today' : DAYS[dow].slice(0, 3)) + '</b><i>' + day + ' ' + mon.slice(0, 3) + '</i>';
      label.appendChild(inp); label.appendChild(sp);
      daysBox.appendChild(label);
    }
  })();

  function syncSessions() {
    var d = form.querySelector('input[name="day"]:checked');
    var dow = d ? +d.dataset.dow : istNow().dow;
    var w = WEEK[dow];
    form.querySelector('[data-session-time="am"]').textContent = fmt(w[0][0]) + ' to ' + fmt(w[0][1]);
    form.querySelector('[data-session-time="pm"]').textContent = fmt(w[1][0]) + ' to ' + fmt(w[1][1]);
    var nowMin = istNow().min, isToday = d && d.dataset.today === '1';
    form.querySelectorAll('input[name="session"]').forEach(function (s, i) {
      var past = isToday && nowMin >= w[i][1];
      s.disabled = past;
      if (past && s.checked) s.checked = false;
    });
  }

  function val(name) { var x = form.querySelector('input[name="' + name + '"]:checked'); return x ? x.value : ''; }
  function phoneOk(p) { var d = p.replace(/[^\d]/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return /^[6-9]\d{9}$/.test(d); }

  function message() {
    var d = form.querySelector('input[name="day"]:checked'), dow = d ? +d.dataset.dow : null;
    var sess = val('session'), times = '';
    if (sess && dow !== null) { var w = WEEK[dow][sess === 'Morning' ? 0 : 1]; times = ' (' + fmt(w[0]) + ' to ' + fmt(w[1]) + ')'; }
    var lines = ['Hello Dental Boutique & Implant Centre, I would like to book a visit.'];
    if (val('treatment')) lines.push('Treatment: ' + val('treatment'));
    if (val('day')) lines.push('Day: ' + val('day'));
    if (sess) lines.push('Session: ' + sess + times);
    var name = form.querySelector('#b-name').value.trim(), phone = form.querySelector('#b-phone').value.trim();
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    return lines.join('\n');
  }
  function update() {
    var msg = message();
    waGo.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    var sum = document.getElementById('b-summary');
    if (step === 3) {
      var bits = [val('treatment'), val('day'), val('session') && val('session').toLowerCase() + ' session'].filter(Boolean);
      sum.textContent = bits.length ? 'You are asking for: ' + bits.join(', ') + '. The clinic confirms the exact time on WhatsApp.' : '';
    } else sum.textContent = '';
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'day') syncSessions(); update(); });
  form.addEventListener('input', function () { err.textContent = ''; update(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.querySelectorAll('[data-next]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (step === 1 && !val('treatment')) { flash(form.querySelector('[data-step="1"] .opts')); return; }
      if (step === 2 && (!val('day') || !val('session'))) { flash(!val('day') ? daysBox : form.querySelector('.opts--two')); return; }
      goStep(step + 1);
    });
  });
  form.querySelectorAll('[data-back]').forEach(function (b) { b.addEventListener('click', function () { goStep(step - 1); }); });
  waGo.addEventListener('click', function (e) {
    var name = form.querySelector('#b-name').value.trim(), phone = form.querySelector('#b-phone').value.trim();
    if (!name || !phoneOk(phone)) {
      e.preventDefault();
      err.textContent = !name ? 'Please add your name so the clinic knows who to expect.' : 'Please enter a 10 digit mobile number starting with 6, 7, 8 or 9.';
      (!name ? form.querySelector('#b-name') : form.querySelector('#b-phone')).focus();
    }
  });
  function flash(el) {
    if (reduce || !el.animate) return;
    el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 320, easing: EASE });
  }
  goStep(1);

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chatFab = document.getElementById('chat-fab');
  var chatPanel = document.getElementById('chat-panel');
  var chatLog = document.getElementById('chat-log');
  var chatIn = document.getElementById('chat-in');
  function toggleChat(open) {
    chatPanel.hidden = !open;
    chatFab.setAttribute('aria-expanded', open);
    if (open) { if (!reduce && chatPanel.animate) chatPanel.animate([{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE }); chatIn.focus({ preventScroll: true }); }
    else chatFab.focus({ preventScroll: true });
  }
  chatFab.addEventListener('click', function () { toggleChat(chatPanel.hidden); });
  document.getElementById('chat-x').addEventListener('click', function () { toggleChat(false); });

  var HOURS_TXT = 'Clinic hours:\nMonday to Friday: 10:00 AM to 1:00 PM and 3:30 PM to 8:30 PM\nSaturday: 10:30 AM to 1:00 PM and 3:30 PM to 7:30 PM\nSunday: 10:30 AM to 1:00 PM and 3:30 PM to 7:00 PM';
  function txAnswer(id, lead) { var t = TX[id]; return (lead ? lead + ' ' : '') + t.name + ' at the clinic covers: ' + t.list.join(', ') + '. Would you like to book? Use the booking form on this page, or message the clinic on WhatsApp.'; }
  var INTENTS = [
    { k: /(hour|timing|time|open|close|when|sunday|saturday|today|tomorrow)/, a: function () { return HOURS_TXT + '\n\nRight now: ' + statusText().t + '.'; } },
    { k: /(where|address|location|locat|direction|map|reach|bejai|find)/, a: function () { return 'We are at ' + ADDRESS + '.\nDirections: [maps]'; } },
    { k: /(emergenc|urgent|severe|swelling|bleed)/, a: function () { return 'Please call the clinic straight away on ' + TEL_SHOW + ' so the team can guide you.'; } },
    { k: /(implant|missing tooth|missing teeth|denture|bridge)/, a: function () { return txAnswer('prosthodontics'); } },
    { k: /(root canal|rct|filling|crown|cavity|decay)/, a: function () { return txAnswer('restorative'); } },
    { k: /(brace|aligner|straight|crooked|retainer|ortho)/, a: function () { return txAnswer('orthodontics'); } },
    { k: /(whiten|veneer|smile design|cosmetic|bonding)/, a: function () { return txAnswer('cosmetic', 'Veneers and crowns here are made in European porcelain.'); } },
    { k: /(child|kid|baby|milk tooth|son|daughter|pediatric|paediatric)/, a: function () { return txAnswer('pediatric'); } },
    { k: /(gum|bleeding gum|periodont|deep clean)/, a: function () { return txAnswer('gums'); } },
    { k: /(extract|wisdom|remove|pull|bone graft)/, a: function () { return txAnswer('surgery'); } },
    { k: /(clean|scaling|polish|fluoride|sealant)/, a: function () { return txAnswer('preventive'); } },
    { k: /(night guard|grind|sensitiv|infection)/, a: function () { return txAnswer('nightguards'); } },
    { k: /(check ?up|checkup|consult|x-?ray|screening|exam)/, a: function () { return txAnswer('diagnostic'); } },
    { k: /(doctor|dentist|who|dr\.?|rakesh)/, a: function () { return 'The clinic is led by Dr. Rakesh Krishnan. For which doctor will see you for a specific treatment, I\'ll pass this to the front desk, or tap WhatsApp.'; } },
    { k: /(treatment|service|offer|do you do|procedure)/, a: function () { return 'The clinic offers: diagnostic procedures, preventive treatments, restorative care, prosthodontics (including implants), oral surgery, gum care, cosmetic dentistry, orthodontics, pediatric dentistry and night guards. Ask me about any of them.'; } },
    { k: /(book|appointment|slot|visit|schedule)/, a: function () { return 'You can book in three taps with the booking form on this page, or message the clinic on WhatsApp at ' + WA_SHOW + '. The team confirms the time with you.'; } },
    { k: /(phone|call|number|contact|whatsapp)/, a: function () { return 'Call ' + TEL_SHOW + ' or WhatsApp ' + WA_SHOW + '.'; } },
    { k: /(instagram|insta)/, a: function () { return 'The clinic is on Instagram as @dentalboutique_implantcentre.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! Ask me about timings, location, treatments or booking.'; } }
  ];
  var FALLBACK = 'I\'ll pass this to the front desk, or tap WhatsApp to ask the clinic directly.';
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i].k.test(s)) return INTENTS[i].a();
    return FALLBACK;
  }
  function addMsg(text, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (who === 'bot') {
      var parts = text.split('[maps]');
      m.appendChild(document.createTextNode(parts[0]));
      if (parts.length > 1) { var a = document.createElement('a'); a.href = MAPS; a.rel = 'noopener'; a.textContent = 'open Google Maps'; m.appendChild(a); }
      if (text === FALLBACK || /pass this to the front desk/.test(text)) {
        m.appendChild(document.createTextNode('\n'));
        var w = document.createElement('a'); w.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Dental Boutique, I have a question.'); w.rel = 'noopener'; w.textContent = 'WhatsApp the clinic';
        m.appendChild(w);
      }
    } else m.textContent = text;
    chatLog.appendChild(m);
    chatLog.scrollTop = chatLog.scrollHeight;
    if (!reduce && m.animate) m.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE });
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg(q, 'me');
    var typing = document.createElement('div'); typing.className = 'msg msg--bot'; typing.textContent = 'Typing...'; chatLog.appendChild(typing);
    setTimeout(function () { typing.remove(); addMsg(answer(q), 'bot'); }, 650);
  }
  document.getElementById('chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  document.getElementById('chat-quick').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) ask(b.dataset.q); });
})();
