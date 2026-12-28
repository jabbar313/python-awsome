/* Nayak's Dental Speciality Clinic, Attavar: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var MOBILE = '919845242020';
  var MOBILE_LABEL = '+91 98452 42020';
  var PHONE_LABEL = '+91 824 244 2640';
  var CLINIC = 'Nayak’s Dental Speciality Clinic';
  var ADDRESS = '1st Floor, Trinity Complex, N.G. Road, Attavar, Mangaluru 575 004';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + MOBILE + '?text=' + encodeURIComponent(text); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Fixed top offset ---------- */
  var top = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header condense ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:60px;pointer-events:none';
  document.body.prepend(sentinel);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) $$('a', nav).forEach(function (a, i) { anim(a, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 45, easing: EASE, fill: 'backwards' }); });
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Time in Asia/Kolkata, live open/closed badge ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function istNow() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { day: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday], mins: (+p.hour % 24) * 60 + (+p.minute), y: +p.year, m: +p.month, d: +p.day };
  }
  var M_OPEN = 570, M_CLOSE = 750, E_OPEN = 900, E_CLOSE = 1200;
  function status() {
    var t = istNow(), d = t.day, m = t.mins;
    if (d !== 0 && m >= M_OPEN && m < M_CLOSE) return { open: true, text: 'Open now, until 12:30 PM', short: 'Open till 12:30 PM' };
    if (d !== 0 && m >= E_OPEN && m < E_CLOSE) return { open: true, text: 'Open now, until 8:00 PM', short: 'Open till 8:00 PM' };
    if (d !== 0 && m < M_OPEN) return { open: false, text: 'Closed now, opens at 9:30 AM', short: 'Opens 9:30 AM' };
    if (d !== 0 && m >= M_CLOSE && m < E_OPEN) return { open: false, text: 'Closed now, opens at 3:00 PM', short: 'Opens 3:00 PM' };
    if (d === 6 || d === 0) return { open: false, text: 'Closed now, opens Monday at 9:30 AM', short: 'Opens Mon 9:30 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 9:30 AM', short: 'Opens 9:30 AM' };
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

  /* ---------- Hero intro: copy rises, then the three cards are dealt onto the stack ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 60 + i * 100, easing: EASE, fill: 'backwards' });
  });
  $$('.scard').forEach(function (el, i) {
    anim(el, [{ opacity: 0, translate: '0 70px', scale: '.94' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 1100, delay: 260 + i * 170, easing: EASE, fill: 'backwards' });
  });

  /* ---------- Card stack parallax: pointer depth + gentle scroll drift (desktop, motion allowed) ---------- */
  var stack = $('#stack');
  if (!reduced && stack && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1021px)').matches) {
    var hero = $('.hero'), cards = $$('.scard', stack), raf = 0, px = 0, py = 0, sy = 0;
    var paint = function () {
      raf = 0;
      cards.forEach(function (c) {
        var d = parseFloat(c.getAttribute('data-depth')) || .5;
        c.style.setProperty('--px', (px * 22 * d).toFixed(1) + 'px');
        c.style.setProperty('--py', (py * 16 * d).toFixed(1) + 'px');
        c.style.setProperty('--sy', (sy * -0.14 * d).toFixed(1) + 'px');
      });
    };
    var queue = function () { if (!raf) raf = requestAnimationFrame(paint); };
    hero.addEventListener('pointermove', function (e) {
      var r = stack.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)));
      py = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2)));
      queue();
    });
    hero.addEventListener('pointerleave', function () { px = py = 0; queue(); });
    window.addEventListener('scroll', function () { sy = Math.min(window.scrollY, 900); queue(); }, { passive: true });
  }

  /* ---------- Scroll reveals (only what is still below the fold, so nothing on screen blinks) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: Math.min(sib, 5) * 70, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    /* Treatment tiles: slow opener, each tile rises in turn, 260 ms apart. */
    var tileIo = new IntersectionObserver(function (entries) {
      entries.filter(function (en) { return en.isIntersecting; }).forEach(function (en, i) {
        var el = en.target, delay = i * 260;
        el.setAttribute('data-rise-delay', String(delay));
        anim(el, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: delay, easing: EASE, fill: 'backwards' });
        tileIo.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    $$('.tx').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Treatment filter ---------- */
  var tiles = $$('.tx');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      var n = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) anim(t, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: (n++) * 60, easing: EASE, fill: 'backwards' });
      });
    });
  });

  /* ---------- Treatment side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), backdrop = $('.sheet__backdrop', sheet);
  var lastTile = null, currentId = null, closing = null;
  var BOOK_MAP = { orthodontics: 'Orthodontic care (braces)', ceramic: 'Orthodontic care (braces)', jaws: 'Orthodontic care (braces)', rct: 'Root canal treatment', crowns: 'Single tooth crowns', bridges: 'Bridges',
    implants: 'Dental implants', whitening: 'Teeth whitening', cosmetic: 'Cosmetic dentistry', kids: "Children's dentistry", gums: 'Gum care', surgery: 'Oral and maxillofacial surgery' };
  function openSheet(tile) {
    if (closing) { closing.cancel(); closing = null; }
    lastTile = tile; currentId = tile.getAttribute('data-id');
    $('#sheet-icon').innerHTML = $('.tx__icon', tile).innerHTML;
    $('#sheet-kicker').textContent = $('.tx__kicker', tile).textContent;
    $('#sheet-title').textContent = $('.tx__name', tile).textContent;
    $('#sheet-body').innerHTML = $('.tx__more', tile).innerHTML;
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    anim(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 560, easing: EASE });
    anim(backdrop, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' });
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet(after) {
    if (sheet.hidden) return;
    panel.getAnimations && panel.getAnimations().forEach(function (a) { a.cancel(); });
    backdrop.getAnimations && backdrop.getAnimations().forEach(function (a) { a.cancel(); });
    var done = function () {
      closing = null;
      sheet.hidden = true;
      document.documentElement.style.overflow = '';
      if (typeof after === 'function') after();
      else if (lastTile) $('.tx__btn', lastTile).focus({ preventScroll: true });
    };
    closing = anim(panel, [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 260, easing: 'cubic-bezier(.4,0,1,1)' });
    anim(backdrop, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in' });
    if (closing) closing.onfinish = done; else done();
  }
  tiles.forEach(function (t) { $('.tx__btn', t).addEventListener('click', function () { openSheet(t); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!sheet.hidden) { e.preventDefault(); closeSheet(); }
      else if (chatPanel && !chatPanel.hidden) setChat(false);
      else if (nav.classList.contains('is-open')) setMenu(false);
    }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var value = BOOK_MAP[currentId];
    closeSheet(function () {
      var radio = $$('input[name="treatment"]').filter(function (r) { return r.value === value; })[0];
      if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true })); }
      goStep(2);
      $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- Booking widget: treatment, day + session, details, then a prefilled wa.me link ---------- */
  var form = $('#booker'), steps = $$('.step', form), prog = $$('.booker__prog li', form);
  var state = { step: 1 };
  function goStep(n) {
    state.step = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    prog.forEach(function (p, i) { p.classList.toggle('is-on', i < n); });
    var active = steps[n - 1];
    anim(active, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
    if (n === 3) updateWa();
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { if (!b.disabled) goStep(state.step + 1); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(state.step - 1); }); });

  // Next 14 days in IST; Sundays are a holiday; today is off once the evening session has ended.
  var daysBox = $('#days');
  (function buildDays() {
    var t = istNow(), base = Date.UTC(t.y, t.m - 1, t.d), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base + i * 86400000), wd = dt.getUTCDay();
      var label = DAY_NAMES[wd] + ' ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      var off = wd === 0 || (i === 0 && t.mins >= E_CLOSE);
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-today="' + (i === 0 ? 1 : 0) + '"' + (off ? ' disabled' : '') + '>' +
        '<span>' + (i === 0 ? 'Today' : DAY_NAMES[wd].slice(0, 3)) + '<b>' + dt.getUTCDate() + '</b><i>' + (wd === 0 ? 'Closed' : MONTHS[dt.getUTCMonth()].slice(0, 3)) + '</i></span></label>';
    }
    daysBox.innerHTML = html;
    daysBox.setAttribute('role', 'radiogroup');
    daysBox.setAttribute('aria-label', 'Day');
  })();

  function val(name) { var r = $('input[name="' + name + '"]:checked', form); return r ? r.value : ''; }
  function syncSession() {
    var day = $('input[name="day"]:checked', form), m = istNow().mins;
    var morning = $('input[name="session"][value^="Morning"]', form), evening = $('input[name="session"][value^="Evening"]', form);
    var isToday = day && day.getAttribute('data-today') === '1';
    morning.disabled = !!(isToday && m >= M_CLOSE);
    evening.disabled = !!(isToday && m >= E_CLOSE);
    [morning, evening].forEach(function (r) { if (r.disabled && r.checked) r.checked = false; });
  }
  function refresh() {
    syncSession();
    $('[data-step="1"] [data-next]', form).disabled = !val('treatment');
    $('[data-step="2"] [data-next]', form).disabled = !(val('day') && val('session'));
    if (state.step === 3) updateWa();
  }
  form.addEventListener('change', refresh);
  form.addEventListener('input', function () { if (state.step === 3) updateWa(); });

  function updateWa() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var lines = ['Hello ' + CLINIC + ', I would like to request an appointment.', 'Treatment: ' + val('treatment'), 'Day: ' + val('day'), 'Session: ' + val('session')];
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    $('#wa-go').href = wa(lines.join('\n'));
    var sum = $('#b-summary');
    sum.innerHTML = '';
    [['Treatment', val('treatment')], ['Day', val('day')], ['Session', val('session')]].forEach(function (p) {
      var s = document.createElement('span'), b = document.createElement('b');
      b.textContent = p[0] + ': ';
      s.appendChild(b); s.appendChild(document.createTextNode(p[1]));
      sum.appendChild(s);
    });
  }
  refresh();

  /* ---------- AI receptionist demo: scripted, answers only from the clinic's own facts ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');
  chat.hidden = false;
  var greeted = false;
  function setChat(open) {
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
      if (!greeted) { greeted = true; bot('Hello! I can answer questions about ' + CLINIC + ': timings, location, treatments and doctors. What would you like to know?'); }
      input.focus({ preventScroll: true });
    } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { setChat(chatPanel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); });

  function add(cls, text) {
    var m = document.createElement('div');
    m.className = 'msg ' + cls;
    m.textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function bot(text, link) {
    var t = add('msg--bot msg--typing', 'Typing…');
    setTimeout(function () {
      t.classList.remove('msg--typing');
      t.textContent = text;
      if (link) {
        var a = document.createElement('a');
        a.href = wa('Hello ' + CLINIC + ', I have a question.');
        a.target = '_blank'; a.rel = 'noopener';
        a.textContent = 'Open WhatsApp';
        a.style.cssText = 'display:block;margin-top:6px;font-weight:700;color:#7A1F1F';
        t.appendChild(a);
      }
      log.scrollTop = log.scrollHeight;
    }, reduced ? 50 : 650);
  }
  var FALLBACK = "I'll pass this to the front desk, or tap WhatsApp to ask them directly (" + MOBILE_LABEL + ').';
  var RULES = [
    [/\b(sunday|holiday)\b/, function () { return 'Sunday is a holiday, so the clinic is closed. Monday to Saturday the timings are 9:30 AM to 12:30 PM and 3:00 PM to 8:00 PM.'; }],
    [/\b(price|prices|cost|costs|fee|fees|charge|charges|rates?|how much|expensive|insurance)\b/, function () { return "I can't quote fees here. " + FALLBACK; }, true],
    [/\b(timings?|time|times|hours?|open|opening|close|closed|closing|when)\b/, function () { var s = status(); return 'Consultation hours, Monday to Saturday:\n9:30 AM to 12:30 PM\n3:00 PM to 8:00 PM\nSunday is a holiday.\nRight now: ' + s.text + '.\nTimings are from the clinic\'s website; calling ahead is a good idea.'; }],
    [/\b(where|address|location|located|directions?|map|maps|reach|railway|station|attavar)\b/, function () { return ADDRESS + ', near the railway station. The Visit section below has a Google Maps button.'; }],
    [/\b(braces|orthodontics?|orthodontist|aligners?|crooked|straighten|straight|ceramic|retainers?|jaws?)\b/, function () { return 'Yes. Orthodontics is a speciality here: fixed braces, pre-adjusted "straight wire" brackets and ceramic braces, plus dentofacial orthopaedics when the jaws are involved. Prof. (Dr.) U.S. Krishna Nayak is Head of Orthodontics & Dentofacial Orthopaedics at A.B. Shetty Memorial Institute of Dental Science.'; }],
    [/\b(age|child|children|kid|kids|son|daughter|baby|milk teeth|pedodontics)\b/, function () { return "Children's dentistry (pedodontics) is offered. For braces, the clinic's FAQ says most orthodontists like to see a child for the first time at seven or eight years of age."; }],
    [/\b(root canal|rct|endodontics)\b/, function () { return 'Yes, root canal treatment (endodontics) is offered, and the clinic has a digital X-ray machine on site.'; }],
    [/\b(implants?|implantology)\b/, function () { return 'Yes, dental implants (oral implantology) are offered. The dentist checks your gums and bone first.'; }],
    [/\b(crowns?|caps?|bridges?|prosthodontics)\b/, function () { return 'Yes, single tooth crowns and bridges (prosthodontics) are offered.'; }],
    [/\b(whiten|whitening|cosmetic|smile|stains?|yellow)\b/, function () { return 'Yes, teeth whitening and cosmetic dentistry are both offered.'; }],
    [/\b(steril\w*|hygiene|hygienic|safe|safety|infection|disinfect\w*)\b/, function () { return 'The clinic uses vacuum autoclaving, cold sterilisation, glass bead and ultrasonic cleaning, and regularly discards disposables such as syringes and gloves. Each of the 6 chairs is in its own air-conditioned room.'; }],
    [/\b(gums?|bleeding|periodontics|scaling|cleaning)\b/, function () { return 'Gum care (periodontics) is offered, and every chair is fitted with ultrasonic scalers.'; }],
    [/\b(surgery|surgical|extraction|extract|wisdom|remove|removal)\b/, function () { return "Oral and maxillofacial surgery is one of the clinic's specialities. For your particular case, I'll pass this to the front desk, or tap WhatsApp to ask them directly."; }, true],
    [/\b(x-?ray|xray|scan|camera)\b/, function () { return 'There is a digital X-ray machine inside the clinic, and an intraoral digital camera with view ports so you can see the treatment being done.'; }],
    [/\b(doctors?|dentists?|who|nayak|team|arjun|prof|professor|specialists?)\b/, function () { return 'Prof. (Dr.) U.S. Krishna Nayak: Dean, Senior Professor & Head of Orthodontics & Dentofacial Orthopaedics at A.B. Shetty Memorial Institute of Dental Science, MFDS RCPS (Glasgow).\nDr. Arjun Nayak is also part of the clinic team.\nThe clinic was founded in 1960 by Dr. U.S. Mohandas Nayak.'; }],
    [/\b(since|history|old|founded|founder|established|years?)\b/, function () { return 'The clinic was established at Attavar in 1960 by Dr. U.S. Mohandas Nayak, and has since moved into a larger centre at Trinity Complex, opposite the old premises.'; }],
    [/\b(whatsapp)\b/, function () { return 'The clinic\'s mobile and WhatsApp number is ' + MOBILE_LABEL + '. The booking form on this page opens WhatsApp with your request typed out.'; }],
    [/\b(phone|call|number|contact|mobile|email|mail)\b/, function () { return 'Phone: ' + PHONE_LABEL + '\nMobile and WhatsApp: ' + MOBILE_LABEL + '\nEmail: dr_krishnanayak@yahoo.com'; }],
    [/\b(book|booking|appointment|slot|visit|consult|consultation)\b/, function () { return 'Use the booking form on this page: pick a treatment, a day and a session, and WhatsApp opens with your request typed out. Or call ' + PHONE_LABEL + '.'; }],
    [/\b(treatments?|services?|offer|offered|specialities|speciality)\b/, function () { return 'Treatments listed by the clinic: orthodontic care (braces), root canal treatment, single tooth crowns, bridges, dental implants, teeth whitening, cosmetic dentistry, children\'s dentistry, gum care and oral surgery.'; }],
    [/\b(hello|hi|hey|namaste|namaskara)\b/, function () { return 'Hello! Ask me about timings, the address, treatments or the doctors.'; }]
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(s)) return { text: RULES[i][1](), link: !!RULES[i][2] };
    return { text: FALLBACK, link: true };
  }
  function ask(q) {
    q = q.trim();
    if (!q) return;
    add('msg--me', q);
    var a = answer(q);
    bot(a.text, a.link);
  }
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });

  // On small screens, tuck the bubble away while the booking form is on screen so it never covers the form.
  if ('IntersectionObserver' in window) {
    var small = window.matchMedia('(max-width: 760px)');
    new IntersectionObserver(function (e) {
      var tuck = small.matches && e[0].isIntersecting && chatPanel.hidden;
      fab.style.visibility = tuck ? 'hidden' : '';
    }, { threshold: 0.25 }).observe($('#booker'));
  }
})();
