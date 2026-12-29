/* Dr. Gisha's Dental Clinic: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Everything here is enhancement: the page reads fully without it. */
(function () {
  'use strict';

  var WA = '919496068470';
  var TEL = '+919496068470';
  var PHONE_TXT = '+91 94960 68470';
  var doc = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- banner height -> header offset ---------- */
  var banner = $('.preview-wrap');
  function setBH() { doc.style.setProperty('--bh', banner.offsetHeight + 'px'); }
  setBH();
  window.addEventListener('resize', setBH);
  if (window.ResizeObserver) new ResizeObserver(setBH).observe(banner);

  /* ---------- mobile menu ---------- */
  var burger = $('.nav__burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) { menu.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('is-open'); }); }); }
    else { menu.classList.remove('is-open'); menu.hidden = true; }
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- clinic hours, Asia/Kolkata ---------- */
  // minutes from midnight; Sunday = evening consultation by appointment (6 PM to 7 PM)
  var HOURS = { 0: [1080, 1140], 1: [600, 1260], 2: [600, 1260], 3: [600, 1260], 4: [600, 1260], 5: [600, 1260], 6: [600, 1260] };
  var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function nowIST() {
    var o = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    return { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), min: (+o.hour % 24) * 60 + (+o.minute), y: +o.year, m: +o.month, d: +o.day };
  }
  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM', hh = h % 12 || 12;
    return hh + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap;
  }
  function status() {
    var n = nowIST(), today = HOURS[n.wd];
    if (n.min >= today[0] && n.min < today[1]) {
      return { open: true, text: n.wd === 0 ? 'Open now · by appointment until ' + fmt(today[1]) : 'Open now · until ' + fmt(today[1]) };
    }
    for (var i = 0; i < 8; i++) {
      var wd = (n.wd + i) % 7, h = HOURS[wd];
      if (i === 0 && n.min >= h[0]) continue;
      var when = i === 0 ? 'today ' : i === 1 ? 'tomorrow ' : DAY[wd] + ' ';
      return { open: false, text: 'Closed · opens ' + when + fmt(h[0]) + (wd === 0 ? ', by appointment' : '') };
    }
  }
  function paintStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      var parts = s.text.split(' · ');
      $('.status__text', el).innerHTML = '<span class="status__head">' + parts[0] + '</span><span class="status__sep"> · </span><span class="status__tail">' + parts.slice(1).join(' · ') + '</span>';
    });
    var wd = nowIST().wd;
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === wd); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- hero entrance (transform only) ---------- */
  $('.bento').classList.add('is-ready');

  /* ---------- scroll reveals ---------- */
  var hasIO = 'IntersectionObserver' in window;
  var below = function (el) { return el.getBoundingClientRect().top > window.innerHeight * 0.92; };
  var reveals = $$('.reveal');
  if (hasIO && !reduced) {
    reveals.forEach(function (el) { if (below(el)) el.classList.add('pre'); });
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) {
        e.target.style.transitionDelay = (i * 90) + 'ms';
        e.target.classList.remove('pre');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { if (el.classList.contains('pre')) io.observe(el); });
  }

  /* ---------- treatments: staggered rise, filter, side sheet ---------- */
  var grid = $('#tx-grid'), tiles = $$('.tx', grid);
  function showTiles() { tiles.forEach(function (t) { t.classList.remove('pre'); t.style.transitionDelay = ''; }); }
  if (hasIO && !reduced && below(grid)) {
    tiles.forEach(function (t) { t.classList.add('pre'); });
    var tio = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      tio.disconnect();
      tiles.filter(function (t) { return !t.hidden; }).forEach(function (t, i) {
        setTimeout(function () { t.classList.remove('pre'); }, i * 260);
      });
      setTimeout(showTiles, tiles.length * 260 + 400);
    }, { threshold: 0.12 });
    tio.observe(grid);
  }

  // safety net: anything still hidden that is on or above the screen after 2.6 s is shown
  function safety() {
    $$('.pre').forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.remove('pre'); });
  }
  setTimeout(safety, 2600);
  window.addEventListener('scroll', function () { clearTimeout(safety.t); safety.t = setTimeout(safety, 2600); }, { passive: true });

  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      showTiles();
      tiles.forEach(function (t) { t.hidden = !(f === 'all' || t.getAttribute('data-cat') === f); });
    });
  });

  var sheet = $('#sheet'), sheetTimer = null, lastTile = null, sheetId = null;
  var CAT = { restorative: 'Restorative', esthetic: 'Esthetic', orthodontic: 'Orthodontic', children: 'Children' };
  function artSVG(no) {
    return '<svg class="sheet__art" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="480" height="300" fill="#E3F4F2"/>' +
      '<circle cx="380" cy="40" r="170" fill="none" stroke="#0F766E" stroke-opacity=".16" stroke-width="40"/>' +
      '<circle cx="380" cy="40" r="96" fill="none" stroke="#0F766E" stroke-opacity=".22" stroke-width="1.2"/>' +
      '<circle cx="70" cy="270" r="90" fill="#E7B46A" fill-opacity=".35"/>' +
      '<text x="40" y="190" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="150" fill="#0F766E">' + no + '</text></svg>';
  }
  function openSheet(tile) {
    clearTimeout(sheetTimer);
    lastTile = tile;
    sheetId = tile.getAttribute('data-id');
    var cat = tile.getAttribute('data-cat'), illus = tile.getAttribute('data-illus');
    var name = $('.tx__name', tile).textContent, no = $('.tx__no', tile).textContent;
    $('#sheet-cat').textContent = CAT[cat] || '';
    $('#sheet-title').textContent = name;
    $('#sheet-body').innerHTML = $('.tx__detail', tile).innerHTML;
    $('#sheet-media').innerHTML = illus
      ? '<figure><picture><source type="image/webp" srcset="assets/illus/' + illus + '.webp"><img src="assets/illus/' + illus + '.jpg" width="720" height="720" alt="Illustration: ' + name.toLowerCase() + '" decoding="async"></picture><figcaption>Illustration from the clinic\'s current website</figcaption></figure>'
      : artSVG(no);
    $('#sheet-who').textContent = (cat === 'restorative' || cat === 'orthodontic')
      ? "Dr. Gisha Valsan's team, which works alongside specialized visiting consultants for restorative and orthodontic care."
      : "The clinic's team, led by Dr. Gisha Valsan.";
    sheet.hidden = false;
    sheet.classList.add('is-entering');
    document.body.style.overflow = 'hidden';
    void sheet.offsetWidth;
    sheet.classList.remove('is-entering');
    $('.sheet__scroll', sheet).scrollTop = 0;
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet(noFocus) {
    if (sheet.hidden) return;
    sheet.classList.add('is-entering');
    document.body.style.overflow = '';
    clearTimeout(sheetTimer);
    sheetTimer = setTimeout(function () { sheet.hidden = true; sheet.classList.remove('is-entering'); }, reduced ? 0 : 420);
    if (!noFocus && lastTile) $('.tx__btn', lastTile).focus({ preventScroll: true });
  }
  tiles.forEach(function (t) { $('.tx__btn', t).addEventListener('click', function () { openSheet(t); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!sheet.hidden) closeSheet();
      else if (!chatPanel.hidden) setChat(false);
      else if (burger.getAttribute('aria-expanded') === 'true') setMenu(false);
    }
    if (e.key === 'Tab' && !sheet.hidden) { // keep focus inside the sheet
      var f = $$('button, a[href]', $('.sheet__panel'));
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- booking widget (sends nothing) ---------- */
  var form = $('#booker'), steps = $$('.step', form), prog = $$('.booker__progress li');
  var daysEl = $('#days'), sessEl = $('#sessions'), waGo = $('#wa-go');
  var SESS = [
    { v: 'Morning', t: '10:30 AM to 12:30 PM', end: 750 },
    { v: 'Afternoon', t: '1:00 PM to 4:30 PM', end: 990 },
    { v: 'Evening', t: '5:00 PM to 8:30 PM', end: 1230 }
  ];
  var SUN = [{ v: 'Evening consultation', t: '6 PM to 7 PM, by appointment', end: 1140 }];
  var cur = 1;

  function buildDays() {
    var n = nowIST(), html = '', count = 0;
    for (var i = 0; count < 14 && i < 20; i++) {
      var d = new Date(Date.UTC(n.y, n.m - 1, n.d + i)), wd = d.getUTCDay();
      if (i === 0 && n.min >= (wd === 0 ? 1140 : 1230)) continue; // today's last slot has passed
      var label = DAY[wd] + ' ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()];
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-wd="' + wd + '" data-today="' + (i === 0) + '">' +
        '<span><em>' + (i === 0 ? 'Today' : DAY[wd].slice(0, 3)) + '</em><b>' + d.getUTCDate() + '</b><i>' + (wd === 0 ? 'Eve only' : MON[d.getUTCMonth()].slice(0, 3)) + '</i></span></label>';
      count++;
    }
    daysEl.innerHTML = html;
  }
  function buildSessions() {
    var day = $('input[name="day"]:checked', form);
    var list = day && day.getAttribute('data-wd') === '0' ? SUN : SESS;
    var today = day && day.getAttribute('data-today') === 'true', n = nowIST();
    var prev = ($('input[name="session"]:checked', form) || {}).value;
    sessEl.innerHTML = list.map(function (s) {
      var gone = today && n.min >= s.end;
      var val = s.v + ' (' + s.t + ')';
      return '<label class="opt"><input type="radio" name="session" value="' + val + '"' + (gone ? ' disabled' : '') + (val === prev && !gone ? ' checked' : '') + '><span>' + s.v + '<small>' + (gone ? 'Already over today' : s.t) + '</small></span></label>';
    }).join('');
  }
  function val(name) { var el = $('input[name="' + name + '"]:checked', form); return el ? el.value : ''; }
  function hint(step, msg) { var h = $('[data-hint]', steps[step - 1]); if (h) h.textContent = msg || ''; }
  function go(n) {
    cur = n;
    steps.forEach(function (s, i) { var on = i === n - 1; s.hidden = !on; s.classList.toggle('is-active', on); });
    prog.forEach(function (p, i) { p.classList.toggle('is-on', i < n); });
    if (n === 3) update();
  }
  function digits(s) { return (s || '').replace(/\D/g, ''); }
  function phoneOK(p) { var d = digits(p); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return /^[6-9]\d{9}$/.test(d); }
  function update() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var t = val('treatment'), d = val('day'), s = val('session');
    var sum = $('#summary');
    sum.innerHTML = '<strong>' + t + '</strong><br>' + d + ' · ' + s;
    var ok = name.length >= 2 && phoneOK(phone) && t && d && s;
    if (ok) {
      var msg = "Hello Dr. Gisha's Dental Clinic, I would like to book an appointment.\n" +
        'Treatment: ' + t + '\nDay: ' + d + '\nSession: ' + s + '\nName: ' + name + '\nPhone: ' + phone;
      waGo.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
      waGo.classList.remove('is-disabled');
      waGo.setAttribute('aria-disabled', 'false');
      hint(3, '');
    } else {
      waGo.href = 'https://wa.me/' + WA;
      waGo.classList.add('is-disabled');
      waGo.setAttribute('aria-disabled', 'true');
    }
    return ok;
  }
  buildDays();
  form.addEventListener('change', function (e) {
    if (e.target.name === 'day') buildSessions();
    hint(cur, '');
  });
  form.addEventListener('input', function () { if (cur === 3) update(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      if (cur === 1 && !val('treatment')) return hint(1, 'Choose a treatment to continue.');
      if (cur === 2 && !val('day')) return hint(2, 'Choose a day.');
      if (cur === 2 && !val('session')) return hint(2, 'Choose a session.');
      go(cur + 1);
      var first = $('input:not([disabled])', steps[cur - 1]);
      if (first && cur === 3) first.focus({ preventScroll: true });
    });
  });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { go(cur - 1); }); });
  waGo.addEventListener('click', function (e) {
    if (!update()) { e.preventDefault(); hint(3, 'Add your name and a 10-digit mobile number.'); }
  });
  $('#sheet-book').addEventListener('click', function () {
    var tile = lastTile, name = tile ? $('.tx__name', tile).textContent : '';
    var radio = $$('input[name="treatment"]', form).filter(function (r) { return r.value === name; })[0];
    if (radio) radio.checked = true;
    closeSheet(true);
    go(2);
    $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('#chat'), chatPanel = $('#chat-panel'), fab = $('#chat-fab'), log = $('#chat-log'), chatIn = $('#chat-in'), greeted = false;
  var HOURS_TXT = 'Monday to Saturday: 10 AM to 9 PM.\nSunday: evening consultation, 6 PM to 7 PM, by appointment.\nAppointment slots are 30 minutes each, from 10:30 AM to 8:30 PM.';
  var ADDR = '49-1937/A, Near Chambakkara Bridge, Thykkoodam, Vyttila, Kochi, Kerala 682019. The clinic is on the First Floor of the Padinjarekarayil building.';
  var FRONT = "I'll pass this to the front desk, or tap WhatsApp to ask them directly.";
  var INTENTS = [
    [/^\s*(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i, "Hello! I can help with timings, location, treatments and booking at Dr. Gisha's Dental Clinic. What would you like to know?"],
    [/thank/i, "You're welcome. If you'd like to book, the three-step booking above takes a minute, or tap WhatsApp."],
    [/emergenc|urgent|severe|swell|swollen|bleed|accident|broken|knocked/i, 'Yes, the clinic provides care for dental emergencies. Please call ' + PHONE_TXT + ' if you need immediate attention.', 'call'],
    [/price|cost|fee|charge|how much|rate|expens|afford|emi|insurance|discount/i, 'Treatment options, timelines and costs are discussed with you before any procedure is confirmed. For a specific figure, ' + FRONT.charAt(0).toLowerCase() + FRONT.slice(1), 'wa'],
    [/root canal|\brct\b|canal|pulp|nerve/i, 'Root canal treatment addresses infection inside the tooth: the infected pulp is removed, the canals are cleaned and shaped, and then sealed to protect the natural tooth.'],
    [/implant/i, 'Dental implants are titanium fixtures placed in the jawbone to replace missing tooth roots. The implant is placed, allowed to integrate, and then restored with an abutment and crown.'],
    [/aligner|invisalign|brace|crooked|straight|orthodont|spacing|crowd/i, 'Clear aligners are transparent custom trays that move teeth gradually. They are effective for mild to moderate issues such as crowding and spacing in suitable cases, and are much less visible than metal braces.'],
    [/whiten|bleach|yellow|stain|discolo/i, 'Teeth whitening uses professional bleaching materials, under dental supervision, to reduce discoloration and lighten the visible shade of natural teeth.'],
    [/smile/i, 'Smile design is planned esthetic work that looks at tooth shape, proportions, gum contour and facial balance. It can include veneers, crowns, alignment, whitening or contour corrections, depending on the case.'],
    [/\b(child|children|kids?|baby|babies|son|daughter|infant|toddler|teen\w*)\b|pa?ediatric/i, 'Pediatric dentistry at the clinic covers examinations, prevention, hygiene guidance and treatment for infants, children and adolescents. A first visit is generally recommended by age one, or within six months of the first tooth.'],
    [/crown|bridge|\bcaps?\b/i, 'A crown covers and protects a single damaged tooth. A bridge replaces a missing tooth by joining it to the supporting teeth on either side.'],
    [/cosmetic|veneer|bonding|chip|uneven|shape/i, 'Cosmetic dentistry includes veneers, bonding and contour refinement. It can help with minor chips, uneven contours, spacing, surface irregularities and selected colour concerns.'],
    [/extract|pull|remove (a |my )?tooth|wisdom/i, 'The clinic handles general dentistry, including tooth extractions. Book a consultation and the dentist will advise after examining you.'],
    [/check ?-?up|clean|scal|routine|how often/i, 'Clinical guidelines suggest a routine check-up and scaling every 6 months. Pick "General Checkup" in the booking above.'],
    [/sterili|hygien|infection control|instrument/i, 'Standard sterilization protocols are maintained for all instruments, and the clinic uses standard digital imaging.'],
    [/where|address|locat|direction|map|reach|route|bridge|vyttila|thykk?oodam|kochi|floor/i, ADDR, 'map'],
    [/timing|hour|open|close|when|time|sunday|saturday|today|tomorrow|evening|morning|night|weekend/i, function () { return HOURS_TXT + '\nRight now: ' + status().text + '.'; }],
    [/phone|call|number|contact|whatsapp|email|mail/i, 'Call or WhatsApp ' + PHONE_TXT + '. Email: drgishasdentalclinic@gmail.com.', 'wa'],
    [/book|appointment|slot|schedule|visit|available|consult/i, 'Use the three-step booking on this page: pick a treatment, a day and a session, then continue on WhatsApp with the details filled in. Or call ' + PHONE_TXT + '.'],
    [/doctor|dentist|gisha|valsan|\bwho\b|team|specialist|consultant|qualif|experience/i, 'The clinic is led by Dr. Gisha Valsan. The team works alongside specialized visiting consultants for restorative and orthodontic care.'],
    [/treatment|service|offer|procedure|do you do|provide|specialit/i, 'The clinic offers: Root Canal Treatment, Dental Implants, Clear Aligners, Teeth Whitening, Smile Design, Pediatric Dentistry, Crowns and Bridges, and Cosmetic Dentistry. Ask me about any of them.']
  ];
  function answer(q) {
    for (var i = 0; i < INTENTS.length; i++) {
      if (INTENTS[i][0].test(q)) { var a = INTENTS[i][1]; return { text: typeof a === 'function' ? a() : a, act: INTENTS[i][2] }; }
    }
    return { text: FRONT, act: 'wa' };
  }
  function bubble(text, who, act) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    m.textContent = text;
    if (act) {
      var a = document.createElement('a');
      a.style.display = 'block'; a.style.marginTop = '6px';
      if (act === 'call') { a.href = 'tel:' + TEL; a.textContent = 'Call ' + PHONE_TXT; }
      else if (act === 'map') { a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent("Dr. Gisha's Dental Clinic, Thykkoodam, Vyttila, Kochi"); a.textContent = 'Open in Google Maps'; a.target = '_blank'; a.rel = 'noopener'; }
      else { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent("Hello Dr. Gisha's Dental Clinic, I have a question."); a.textContent = 'Open WhatsApp'; a.target = '_blank'; a.rel = 'noopener'; }
      m.appendChild(a);
    }
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function ask(q) {
    q = (q || '').trim();
    if (!q) return;
    bubble(q, 'me');
    var t = bubble('Typing…', 'bot');
    t.classList.add('msg--typing');
    setTimeout(function () {
      t.remove();
      var a = answer(q);
      bubble(a.text, 'bot', a.act);
    }, reduced ? 50 : 650);
  }
  function setChat(open) {
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      chat.classList.remove('is-tucked');
      if (!greeted) { greeted = true; bubble("Hello! I'm a demo front desk assistant. Ask me about timings, location, treatments or booking at Dr. Gisha's Dental Clinic.", 'bot'); }
      if (window.innerWidth > 767) chatIn.focus({ preventScroll: true });
    } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { setChat(chatPanel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });

  // on phones, keep the chat button out of the first screen (it would sit on the hero) and away from the booking form
  var bookOnScreen = false;
  function tuck() { chat.classList.toggle('is-tucked', window.innerWidth < 768 && chatPanel.hidden && (bookOnScreen || window.scrollY < window.innerHeight * 0.5)); }
  window.addEventListener('scroll', tuck, { passive: true });
  window.addEventListener('resize', tuck);
  tuck();
  if (hasIO) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { bookOnScreen = e.isIntersecting; tuck(); });
    }, { threshold: 0.2 }).observe($('.booker-shell'));
  }
})();
