/* Chettupuzha Dental Clinic, concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var WA = '919847411000';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function anim(el, frames, opts) { if (reduced || !el.animate) return null; return el.animate(frames, opts); }
  function waLink(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }

  /* ---------- Banner height drives the sticky offsets ---------- */
  var bar = $('.preview-bar');
  function setBar() { document.documentElement.style.setProperty('--bar', Math.ceil(bar.getBoundingClientRect().height) + 'px'); }
  setBar();
  if ('ResizeObserver' in window) new ResizeObserver(setBar).observe(bar); else window.addEventListener('resize', setBar);

  /* ---------- Header condense (IntersectionObserver, no scroll listener) ---------- */
  var header = $('.site-header');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe($('.header-sentinel'));
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('.menu-btn'), nav = $('#nav');
  function setMenu(open) { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Clinic time (Asia/Kolkata) ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var SESSIONS = [[540, 750], [900, 1080]]; // 9:00 to 12:30, 15:00 to 18:00, Monday to Saturday
  function fmt(min) { var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap; }
  function kolkataNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var y = +parts.year, mo = +parts.month, d = +parts.day;
    var utc = new Date(Date.UTC(y, mo - 1, d));
    return { date: utc, dow: utc.getUTCDay(), min: (+parts.hour % 24) * 60 + (+parts.minute) };
  }
  function status() {
    var t = kolkataNow(), i;
    if (t.dow !== 0) {
      for (i = 0; i < SESSIONS.length; i++) if (t.min >= SESSIONS[i][0] && t.min < SESSIONS[i][1]) return { open: true, text: 'Open now, until ' + fmt(SESSIONS[i][1]) };
      for (i = 0; i < SESSIONS.length; i++) if (t.min < SESSIONS[i][0]) return { open: false, text: 'Closed now, opens at ' + fmt(SESSIONS[i][0]) + ' today' };
    }
    var next = (t.dow + 1) % 7; if (next === 0) next = 1;
    var tomorrow = next === (t.dow + 1) % 7;
    return { open: false, text: 'Closed now, opens ' + (tomorrow ? 'tomorrow' : DAYS[next]) + ' at ' + fmt(SESSIONS[0][0]) };
  }
  function paintStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) { el.textContent = s.text; el.classList.toggle('is-open', s.open); el.classList.toggle('is-closed', !s.open); el.hidden = false; });
    var dow = kolkataNow().dow;
    $$('.hours tr').forEach(function (tr) {
      var on = +tr.getAttribute('data-day') === dow;
      tr.classList.toggle('is-today', on);
      var th = tr.querySelector('th'), tag = th.querySelector('.today-tag');
      if (on && !tag) { tag = document.createElement('span'); tag.className = 'today-tag'; tag.textContent = 'Today'; th.appendChild(tag); }
      if (!on && tag) tag.remove();
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Hero entry (transform only, so nothing painted ever blinks) ---------- */
  $$('.hero .reveal').forEach(function (el, i) {
    anim(el, [{ transform: 'translateY(18px)' }, { transform: 'none' }], { duration: 900, delay: 80 + i * 90, easing: EASE, fill: 'backwards' });
  });

  /* ---------- Scroll reveals: only what is still below the fold animates ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var sibs = e.target.parentElement ? $$(':scope > .reveal', e.target.parentElement) : [];
        var idx = Math.max(0, sibs.indexOf(e.target));
        anim(e.target, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: Math.min(idx, 4) * 90, easing: EASE, fill: 'backwards' });
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(function (el) { if (!el.closest('.hero') && el.getBoundingClientRect().top > vh) io.observe(el); });

    // Treatment tiles rise one by one (260 ms stagger) when the grid scrolls in.
    var grid = $('#tx-grid');
    if (grid.getBoundingClientRect().top > vh) {
      var tio = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        tio.disconnect();
        $$('.tx', grid).forEach(function (tile, i) {
          anim(tile, [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: i * 260, easing: EASE, fill: 'backwards' });
        });
      }, { rootMargin: '0px 0px -12% 0px' });
      tio.observe(grid);
    }

    // Timeline line draws itself once.
    var fill = $('#tl-fill');
    if (fill.getBoundingClientRect().top > vh) {
      var lio = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        lio.disconnect();
        var vertical = window.matchMedia('(max-width: 960px)').matches;
        anim(fill, [{ transform: vertical ? 'scaleY(0)' : 'scaleX(0)' }, { transform: 'none' }], { duration: 1600, easing: EASE, fill: 'backwards' });
      }, { rootMargin: '0px 0px -15% 0px' });
      lio.observe($('#timeline'));
    }
  }

  /* ---------- Treatment filter ---------- */
  var tiles = $$('.tx');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      $('#tx-grid').classList.toggle('is-filtered', f !== 'all');
      tiles.forEach(function (t, i) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) anim(t, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: (i % 4) * 50, easing: EASE, fill: 'backwards' });
      });
    });
  });

  /* ---------- Treatment side sheet ---------- */
  var JOJOE = { name: 'Dr. Jojoe Chettupuzha', cred: 'B.D.S., M.D.S. in Orthodontics and Dentofacial Orthopedics' };
  var MATHEW = { name: 'Dr. Mathew Chettupuzha', cred: 'B.D.S., M.D.S., Invisalign Certified orthodontist' };
  var TX = {
    orthodontics: { kicker: 'Main speciality', title: 'Orthodontics', plain: 'Braces, and dentofacial orthopedics', book: 'Orthodontics (braces)',
      text: 'The main speciality of Chettupuzha Dental Clinic is orthodontics and dentofacial orthopedics. This branch of dentistry deals mainly with the correction of protruded and irregular teeth, using the latest fixed orthodontic appliances (braces).', docs: [JOJOE, MATHEW] },
    invisalign: { kicker: 'Orthodontics', title: 'Invisalign', plain: 'Clear, removable aligners', book: 'Invisalign',
      text: 'Invisalign is a popular orthodontic treatment that uses clear, removable aligners to straighten teeth discreetly and comfortably.', docs: [MATHEW] },
    endodontics: { kicker: 'Restoring teeth', title: 'Endodontics', plain: 'Root canal treatment', book: 'Root canal treatment',
      text: 'Root canal treatment covers:', list: ['Treatment of teeth infected because of dental decay', 'Cosmetic restoration of decayed, malformed and discoloured teeth'] },
    paedodontics: { kicker: 'Children', title: 'Paedodontics', plain: 'Child dental health', book: 'Child dental care',
      text: 'Child dental health has become more and more relevant in recent years. Diagnosis and treatment planning are done at an early stage, including:', list: ['Restoration of decayed teeth', 'Habit breaking appliances for thumb sucking and tongue thrusting', 'Early orthodontic treatment'] },
    prosthodontics: { kicker: 'Restoring teeth', title: 'Prosthodontics', plain: 'Replacement of missing teeth', book: 'Replacing missing teeth',
      text: 'Where a natural tooth or teeth are missing, artificial teeth are placed so that facial form and function are restored, using:', list: ['Removable partial dentures', 'Fixed partial dentures or bridges', 'Complete dentures', 'Implants'] },
    periodontics: { kicker: 'Gums and surgery', title: 'Periodontics', plain: 'Treatment of gum diseases', book: 'Gum treatment',
      text: 'Care for the gums and the bone that supports your teeth:', list: ['Scaling and polishing of teeth', 'Correction of mobility of teeth due to poor bone support', 'Gum infections and swelling', 'Excessive growth of gums'] },
    oralsurgery: { kicker: 'Gums and surgery', title: 'Oral surgery', plain: 'Minor surgical procedures', book: 'Extraction or minor surgery',
      text: 'Minor surgical procedures, such as dental extractions.' }
  };
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), content = $('#sheet-content'), lastFocus = null, closeTimer = null;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function openSheet(id, from) {
    var t = TX[id]; if (!t) return;
    clearTimeout(closeTimer);
    lastFocus = from || document.activeElement;
    var html = '<p class="sheet__kicker">' + esc(t.kicker) + '</p><h2 class="sheet__title" id="sheet-title">' + esc(t.title) + '</h2><p class="sheet__plain">' + esc(t.plain) + '</p><p class="sheet__text">' + esc(t.text) + '</p>';
    if (t.list) html += '<ul class="sheet__list">' + t.list.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
    if (t.docs) html += '<div class="sheet__docs"><h3>Who sees it</h3><ul>' + t.docs.map(function (d) { return '<li><strong>' + esc(d.name) + '</strong><span>' + esc(d.cred) + '</span></li>'; }).join('') + '</ul></div>';
    else html += '<p class="sheet__ask">To know which doctor will see you, call the clinic or ask on WhatsApp.</p>';
    html += '<div class="sheet__actions"><button class="btn btn--accent" type="button" data-book="' + id + '">Book this treatment</button><a class="btn btn--ghost" href="' + waLink('Hello Chettupuzha Dental Clinic, I have a question about ' + t.title + '.') + '" target="_blank" rel="noopener">Ask on WhatsApp</a></div>';
    content.innerHTML = html;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('is-open'); }); });
    panel.scrollTop = 0;
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.body.style.overflow = '';
    closeTimer = setTimeout(function () { sheet.hidden = true; }, reduced ? 0 : 420);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  tiles.forEach(function (t) { $('.tx__btn', t).addEventListener('click', function (e) { openSheet(t.getAttribute('data-id'), e.currentTarget); }); });
  $$('[data-open]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); openSheet(a.getAttribute('data-open'), a); }); });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
    var b = e.target.closest('[data-book]');
    if (b) {
      var t = TX[b.getAttribute('data-book')];
      closeSheet();
      var input = $('input[name="treatment"][value="' + t.book + '"]');
      if (input) input.checked = true;
      goStep(2);
      $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (sheet.hidden) return;
    if (e.key === 'Escape') { closeSheet(); return; }
    if (e.key === 'Tab') {
      var f = $$('button, a[href], input', panel);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Booking widget (builds a wa.me link, sends nothing) ---------- */
  var form = $('#booker'), daysBox = $('#days'), waGo = $('#wa-go'), current = 1;
  (function buildDays() {
    var t = kolkataNow(), html = '';
    for (var i = 0; i < 14; i++) {
      var d = new Date(t.date.getTime() + i * 86400000), dow = d.getUTCDay(), closed = dow === 0;
      var value = DAYS[dow] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
      var top = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : DAYS[dow].slice(0, 3);
      html += '<label class="day"><input type="radio" name="day" value="' + value + '"' + (closed ? ' disabled' : '') + ' aria-label="' + value + (closed ? ', closed' : '') + '"><span>' + top + '<b>' + d.getUTCDate() + '</b>' + MONTHS[d.getUTCMonth()].slice(0, 3) + '</span></label>';
    }
    daysBox.innerHTML = html;
  })();
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function phoneOk(p) { var d = p.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''); return /^[6-9]\d{9}$/.test(d); }
  function message() {
    var lines = ['Hello Chettupuzha Dental Clinic, I would like to request an appointment.'];
    if (val('treatment')) lines.push('Treatment: ' + val('treatment'));
    if (val('day')) lines.push('Day: ' + val('day'));
    if (val('session')) lines.push('Session: ' + val('session'));
    var n = $('#b-name').value.trim(), p = $('#b-phone').value.trim();
    if (n) lines.push('Name: ' + n);
    if (p) lines.push('Phone: ' + p);
    lines.push('Please confirm a time.');
    return lines.join('\n');
  }
  function refresh() {
    waGo.href = waLink(message());
    var parts = [];
    if (val('treatment')) parts.push('<strong>' + esc(val('treatment')) + '</strong>');
    if (val('day')) parts.push(esc(val('day')));
    if (val('session')) parts.push(esc(val('session')));
    $('#summary').innerHTML = parts.length ? 'Your request: ' + parts.join(', ') : '';
  }
  function goStep(n) {
    current = n;
    $$('.step', form).forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    $$('.booker__steps li').forEach(function (li) { var k = +li.getAttribute('data-dot'); li.classList.toggle('is-on', k === n); li.classList.toggle('is-done', k < n); });
    $$('.step__err', form).forEach(function (e) { e.textContent = ''; });
    refresh();
  }
  function check(n) {
    if (n === 1 && !val('treatment')) return 'Please choose a treatment, or "Not sure yet".';
    if (n === 2 && !val('day')) return 'Please choose a day.';
    if (n === 2 && !val('session')) return 'Please choose morning or evening.';
    if (n === 3 && !$('#b-name').value.trim()) return 'Please add the patient\'s name.';
    if (n === 3 && !phoneOk($('#b-phone').value)) return 'Please add a 10 digit mobile number.';
    return '';
  }
  form.addEventListener('click', function (e) {
    var nx = e.target.closest('[data-next]'), bk = e.target.closest('[data-back]');
    if (nx) { var err = check(current); if (err) { $('#err-' + current).textContent = err; return; } goStep(current + 1); var q = $('.step.is-active .step__q', form); if (q) { q.setAttribute('tabindex', '-1'); q.focus({ preventScroll: true }); } }
    if (bk) goStep(current - 1);
  });
  form.addEventListener('change', refresh);
  form.addEventListener('input', refresh);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  waGo.addEventListener('click', function (e) {
    var err = check(3);
    if (err) { e.preventDefault(); $('#err-3').textContent = err; return; }
    waGo.href = waLink(message());
  });
  refresh();

  /* ---------- AI receptionist demo (scripted answers from the clinic's own facts) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), cin = $('#chat-in'), greeted = false;
  var WA_A = '<a href="' + waLink('Hello Chettupuzha Dental Clinic, I have a question.') + '" target="_blank" rel="noopener">WhatsApp</a>';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=Chettupuzha%20Dental%20Clinic%20St%20Thomas%20College%20Road%20Thrissur';
  var RULES = [
    [/\b(price|cost|fee|fees|charge|charges|rate|rates|how much|insurance|emi)\b/, null],
    [/\b(hour|hours|timing|timings|time|open|close|closed|when|sunday|saturday|today)\b/, function () { return 'The clinic is open Monday to Saturday, 9:00 AM to 12:30 PM and 3:00 PM to 6:00 PM. Sunday closed.\nRight now: ' + status().text + '.'; }],
    [/\b(where|address|location|located|direction|directions|map|reach|route)\b/, function () { return 'Chettupuzha Dental Clinic is on St. Thomas College Road, Thrissur 680001, Kerala.\n<a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>'; }],
    [/\b(invisalign|aligner|aligners|clear)\b/, function () { return 'Yes. Invisalign uses clear, removable aligners to straighten teeth discreetly and comfortably. Dr. Mathew Chettupuzha (B.D.S., M.D.S.) is Invisalign Certified.'; }],
    [/(brace|orthodont|crooked|irregular|protrud|straight)/, function () { return 'Orthodontics is the clinic\'s main speciality: correcting protruded and irregular teeth with fixed orthodontic appliances (braces). Both Dr. Jojoe and Dr. Mathew Chettupuzha are orthodontists.'; }],
    [/(doctor|dentist|\bdr\b|\bwho\b|jojoe|mathew|qualif)/, function () { return 'Dr. Jojoe Chettupuzha (B.D.S., M.D.S.), dental surgeon and orthodontist, practising in Trichur since 1990.\nDr. Mathew Chettupuzha (B.D.S., M.D.S., Invisalign Certified), dental surgeon and orthodontist.'; }],
    [/(root canal|endodont|decay|cavity|cavities|filling|discolou?r)/, function () { return 'Yes, the clinic does root canal treatment for teeth infected by decay, and cosmetic restoration of decayed, malformed or discoloured teeth.'; }],
    [/(child|children|kid|kids|son|daughter|baby|thumb|paedo|pedo)/, function () { return 'Yes. Children\'s dental care includes early diagnosis and planning, restoring decayed teeth, habit breaking appliances for thumb sucking or tongue thrusting, and early orthodontic treatment.'; }],
    [/(missing|denture|dentures|bridge|implant|replace|false teeth)/, function () { return 'Missing teeth can be replaced with removable partial dentures, fixed partial dentures or bridges, complete dentures, or implants.'; }],
    [/(steril|hygien|disinfect|autoclav|safe|safety)/, function () { return 'Instruments are cleaned, disinfected, autoclaved and kept in ultra-violet chambers. Masks, gloves, needles, syringes and suction tips are used once and disposed of.'; }],
    [/(gum|gums|bleed|scaling|cleaning|polish|perio|loose)/, function () { return 'Gum care includes scaling and polishing, treatment of gum infections and swelling, excessive gum growth, and loose teeth due to poor bone support.'; }],
    [/(extract|extraction|remove|removal|surgery|wisdom|pull)/, function () { return 'The clinic does minor oral surgery, such as dental extractions.'; }],
    [/\b(since|experience|how long|years|started|history)\b/, function () { return 'The clinic was started in 1990 in Trichur by Dr. Jojoe Chettupuzha.'; }],
    [/(email|mail)/, function () { return 'You can email the clinic at <a href="mailto:jojoecm10@hotmail.com">jojoecm10@hotmail.com</a>.'; }],
    [/(whatsapp|book|booking|appointment|visit)/, function () { return 'You can request an appointment with the booking form on this page, or message the clinic on ' + WA_A + ' at 98474 11000.'; }],
    [/(phone|call|number|contact|landline|mobile)/, function () { return 'Clinic: <a href="tel:+914872422220">0487 2422220</a> or <a href="tel:+919995518066">99955 18066</a>.\nMobile and WhatsApp: <a href="tel:+919847411000">98474 11000</a>.'; }],
    [/\b(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, function () { return 'Hello! Ask me about timings, location, the doctors or any treatment.'; }]
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(s)) { if (!RULES[i][1]) break; return RULES[i][1](); }
    }
    return 'I don\'t have that information here. I\'ll pass this to the front desk, or tap ' + WA_A + ' to ask the clinic directly.';
  }
  function add(html, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    anim(m, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE });
    return m;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add(q, 'me');
    var typing = add('Typing...', 'bot'); typing.classList.add('msg--typing');
    setTimeout(function () { typing.remove(); add(answer(q), 'bot'); }, reduced ? 150 : 650);
  }
  function setChat(open) {
    cpanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!greeted) { greeted = true; add('Hello! I can answer questions about Chettupuzha Dental Clinic\'s timings, location, doctors and treatments.', 'bot'); }
      anim(cpanel, [{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
      cin.focus({ preventScroll: true });
    } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { setChat(cpanel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(cin.value); cin.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpanel.hidden && sheet.hidden) setChat(false); });
  // On phones, tuck the bubble away while the booking form is on screen so it never covers the inputs.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { chat.classList.toggle('is-tucked', e[0].isIntersecting && cpanel.hidden); }, { rootMargin: '-15% 0px -15% 0px' }).observe(form);
  }
})();
