/* Poovath Dental Clinic, Fort Kochi: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Everything here is an enhancement: the page reads fine with JS off. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var anim = function (el, kf, opts) { if (!el || reduced || !el.animate) return null; return el.animate(kf, opts); };

  var CLINIC = {
    phone: '+91 80891 85249',
    tel: 'tel:+918089185249',
    wa: 'https://wa.me/918089185249',
    email: 'poovathdentalclinic@gmail.com',
    address: '1st floor, Casabene building, TM Muhammad Rd, opposite Hotel City Lights, Kunnumpuram, Fort Kochi, Kochi, Kerala 682001',
    maps: 'https://www.google.com/maps/search/?api=1&query=Poovath%20Dental%20Clinic%2C%20Casabene%20building%2C%20TM%20Muhammad%20Rd%2C%20Kunnumpuram%2C%20Fort%20Kochi%20682001',
    insta: 'https://www.instagram.com/poovath_dental'
  };
  var waLink = function (text) { return CLINIC.wa + '?text=' + encodeURIComponent(text); };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var OPEN = 10 * 60, CLOSE = 19 * 60; // Mon to Sat, 10 AM to 7 PM (their site and lead record agree)

  /* ---------- Fixed banner + header height -> --top-h ---------- */
  var top = $('#site-top');
  var setTop = function () { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); };
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top); else window.addEventListener('resize', setTop);

  var header = $('#header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  var setMenu = function (open) { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('click', function (e) { if (nav.classList.contains('is-open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false); });

  /* ---------- Live open / closed status (Asia/Kolkata) ---------- */
  function nowIST() {
    var d = new Date(), parts = {};
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
      return { day: wd, mins: (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10), y: +parts.year, m: +parts.month - 1, d: +parts.day };
    } catch (err) {
      var u = new Date(d.getTime() + (330 + d.getTimezoneOffset()) * 60000);
      return { day: u.getDay(), mins: u.getHours() * 60 + u.getMinutes(), y: u.getFullYear(), m: u.getMonth(), d: u.getDate() };
    }
  }
  function statusText() {
    var n = nowIST(), working = n.day >= 1 && n.day <= 6;
    if (working && n.mins >= OPEN && n.mins < CLOSE) return { open: true, text: 'Open now, until 7 PM' };
    if (working && n.mins < OPEN) return { open: false, text: 'Closed now, opens 10 AM today' };
    if (n.day >= 1 && n.day <= 5) return { open: false, text: 'Closed now, opens 10 AM tomorrow' };
    if (n.day === 6) return { open: false, text: 'Closed now, opens Monday 10 AM' };
    return { open: false, text: 'Closed today, opens Monday 10 AM' };
  }
  function renderStatus() {
    var s = statusText();
    $$('[data-status]').forEach(function (el) {
      el.textContent = s.text;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
    var today = nowIST().day;
    $$('.hours tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === today); });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro + scroll reveals (no opacity baked in CSS; fill: backwards) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 80 + i * 120, easing: EASE, fill: 'backwards' });
  });
  anim($('.strip'), [{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: 420, easing: EASE, fill: 'backwards' });
  // Safety net: whatever happens, intro animations are finished by 2.6 s.
  setTimeout(function () {
    $$('[data-intro], .strip').forEach(function (el) { if (el.getAnimations) el.getAnimations().forEach(function (a) { if (a.effect && a.effect.getKeyframes && a.effect.getKeyframes().length === 2) a.finish(); }); });
  }, 2600);

  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(sib, 5) * 80, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles rise one by one, ~260 ms apart, as the grid scrolls in.
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        anim(en.target, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }],
          { duration: 1200, delay: i * 260, easing: EASE, fill: 'backwards' });
        tileIo.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    $$('.tile').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });

    // Drift only while the strip is on screen.
    var strip = $('#strip');
    new IntersectionObserver(function (en) { strip.classList.toggle('is-paused', !en[0].isIntersecting); }).observe(strip);
  }

  /* ---------- Treatment filter ---------- */
  var tiles = $$('.tile');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var n = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) { anim(t, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: Math.min(n, 8) * 40, easing: EASE, fill: 'backwards' }); n++; }
      });
    });
  });

  /* ---------- Treatment side sheet: Esc, Close button and backdrop all close it, at any moment ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), backdrop = $('.sheet__backdrop', sheet);
  var sheetOpen = false, lastFocus = null, sheetAnims = [];
  var mobileSheet = function () { return window.matchMedia('(max-width: 760px)').matches; };
  function stopSheetAnims() { sheetAnims.forEach(function (a) { if (a) a.cancel(); }); sheetAnims = []; }
  function openSheet(tile) {
    var id = tile.getAttribute('data-id');
    $('#sheet-title').textContent = $('.tile__name', tile).textContent;
    $('#sheet-cat').textContent = $('.tile__cat', tile).textContent;
    $('#sheet-body').innerHTML = $('.tile__more', tile).innerHTML;
    $('#sheet-icon').setAttribute('href', $('.tile__icon use', tile).getAttribute('href'));
    $('#sheet-book').setAttribute('data-book', id);
    $('#sheet-ask').href = waLink('Hello Poovath Dental Clinic, I have a question about ' + $('.tile__name', tile).textContent + '.');
    stopSheetAnims();
    lastFocus = document.activeElement;
    sheet.hidden = false;
    sheetOpen = true;
    document.documentElement.style.overflow = 'hidden';
    var from = mobileSheet() ? 'translateY(100%)' : 'translateX(100%)';
    sheetAnims = [
      anim(backdrop, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }),
      anim(panel, [{ transform: from }, { transform: 'none' }], { duration: 520, easing: EASE })
    ];
    panel.scrollTop = 0;
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    stopSheetAnims();
    var done = function () { if (!sheetOpen) { sheet.hidden = true; document.documentElement.style.overflow = ''; } };
    var to = mobileSheet() ? 'translateY(100%)' : 'translateX(100%)';
    var a = anim(panel, [{ transform: 'none' }, { transform: to }], { duration: 260, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    var b = anim(backdrop, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
    sheetAnims = [a, b];
    if (a) a.onfinish = function () { done(); stopSheetAnims(); }; else done();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  tiles.forEach(function (t) {
    t.addEventListener('click', function () { openSheet(t); });
  });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (!sheetOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
    if (e.key === 'Tab') {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Booking widget: treatment -> day + session -> name/phone -> wa.me link (nothing is sent) ---------- */
  var form = $('#booker'), steps = $$('.step', form), dots = $$('.booker__steps li', form);
  var current = 1;
  function goStep(n, focus) {
    current = n;
    steps.forEach(function (s) {
      var on = +s.getAttribute('data-step') === n;
      s.classList.toggle('is-active', on);
      if (on) anim(s, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE, fill: 'backwards' });
    });
    dots.forEach(function (d) { var k = +d.getAttribute('data-dot'); d.classList.toggle('is-on', k === n); d.classList.toggle('is-done', k < n); });
    if (focus) { var l = $('.step.is-active legend', form); if (l) { l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true }); } }
    updateWa();
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.min(3, current + 1), true); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.max(1, current - 1), true); }); });

  // Next 14 days from today (IST). Sundays are closed; today is closed too once it is past 7 PM.
  (function buildDays() {
    var box = $('#days'), n = nowIST(), base = new Date(Date.UTC(n.y, n.m, n.d, 12)), html = '', firstOpen = -1;
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base.getTime() + i * 86400000), wd = dt.getUTCDay();
      var closed = wd === 0 || (i === 0 && n.mins >= CLOSE);
      var value = DAYS[wd] + ' ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      if (!closed && firstOpen < 0) firstOpen = i;
      html += '<label class="day"><input type="radio" name="day" value="' + value + '"' + (closed ? ' disabled' : '') + (i === firstOpen && !closed ? ' checked' : '') + '>' +
        '<span>' + DAYS[wd].slice(0, 3) + '<strong>' + dt.getUTCDate() + '</strong>' + MONTHS[dt.getUTCMonth()].slice(0, 3) + (closed ? '<em class="sr-only"> (closed)</em>' : '') + '</span></label>';
    }
    box.innerHTML = html;
    box.setAttribute('role', 'radiogroup');
    box.setAttribute('aria-label', 'Day');
  })();

  var nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go'), summary = $('#b-summary');
  var val = function (name) { var c = $('input[name="' + name + '"]:checked', form); return c ? c.value : ''; };
  function cleanPhone(p) { var d = p.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; }
  function updateWa() {
    var tx = val('treatment'), day = val('day'), ses = val('session'), name = nameIn.value.trim(), phone = phoneIn.value.trim();
    var lines = ['Hello Poovath Dental Clinic, I would like to book an appointment.', 'Treatment: ' + tx];
    if (day) lines.push('Day: ' + day);
    if (ses) lines.push('Session: ' + ses);
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    waGo.href = waLink(lines.join('\n'));
    var ok = /^[6-9]\d{9}$/.test(cleanPhone(phone));
    phoneIn.setAttribute('aria-invalid', phone && !ok ? 'true' : 'false');
    summary.innerHTML = '';
    var s = document.createElement('span');
    s.innerHTML = '<strong></strong>';
    s.firstChild.textContent = tx + (day ? ', ' + day : '') + (ses ? ', ' + ses.split(' (')[0].toLowerCase() : '');
    summary.appendChild(s);
    if (phone && !ok) { var w = document.createElement('span'); w.className = 'warn'; w.textContent = ' Please check the mobile number (10 digits).'; summary.appendChild(w); }
  }
  form.addEventListener('change', updateWa);
  form.addEventListener('input', updateWa);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  updateWa();

  // "Book this treatment" from the side sheet: pick it, jump to step 2.
  $('#sheet-book').addEventListener('click', function () {
    var id = this.getAttribute('data-book'), tile = $('.tile[data-id="' + id + '"]');
    var name = tile ? $('.tile__name', tile).textContent : '';
    $$('input[name="treatment"]', form).forEach(function (r) { r.checked = r.value === name; });
    closeSheet();
    goStep(2, false);
    var b = $('#book');
    window.scrollTo({ top: b.getBoundingClientRect().top + window.scrollY - top.offsetHeight, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- AI receptionist demo: scripted, answers only from the clinic's facts ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), cin = $('#chat-in');
  var greeted = false;
  function addMsg(who, text, link) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    m.textContent = text;
    if (link) { m.appendChild(document.createTextNode(' ')); var a = document.createElement('a'); a.href = link.href; a.textContent = link.label; if (/^https?:/.test(link.href)) { a.target = '_blank'; a.rel = 'noopener'; } m.appendChild(a); }
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function setChat(open) {
    cpanel.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      chat.classList.remove('is-tucked');
      anim(cpanel, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
      if (!greeted) { greeted = true; addMsg('bot', 'Hello, this is the Poovath Dental Clinic front desk (demo). Ask me about timings, location, treatments or booking.'); }
      cin.focus({ preventScroll: true });
    }
  }
  fab.addEventListener('click', function () { setChat(cpanel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); fab.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpanel.hidden && !sheetOpen) setChat(false); });

  var TX = tiles.map(function (t) { return { id: t.getAttribute('data-id'), name: $('.tile__name', t).textContent, sum: $('.tile__sum', t).textContent }; });
  var txBy = function (id) { return TX.filter(function (t) { return t.id === id; })[0]; };
  var KEYS = [
    [/implant/, 'implants'], [/brace/, 'braces'], [/aligner|invisalign/, 'aligners'], [/root canal|\brct\b/, 'root-canal'],
    [/whiten|bleach/, 'whitening'], [/scaling|polish|clean(ing)? my teeth|\bcleaning\b/, 'scaling'], [/\bgum/, 'deep-clean'],
    [/x-?ray|radiograph/, 'xray'], [/veneer/, 'veneers'], [/crown|\bcap\b/, 'crowns'], [/bridge/, 'bridges'], [/denture/, 'dentures'],
    [/tmj|\bjaw\b|snor|sleep|apn(o)?ea/, 'tmj'], [/maxillofacial prosth|prosthetic/, 'maxfax'], [/surgery|wisdom|extract/, 'oral-surgery'],
    [/filling|cavity|cavities|decay/, 'fillings'], [/\bchild|\bkid|\bbaby|pa?ediatric/, 'pediatric'], [/smile design/, 'smile-design'],
    [/check.?up|diagnos|consult/, 'diagnostics']
  ];
  var FRONT = 'I\'ll pass this to the front desk, or tap WhatsApp to ask them directly.';
  function reply(qRaw) {
    var q = ' ' + qRaw.toLowerCase().replace(/\s+/g, ' ').trim() + ' ';
    var t = function (re) { return re.test(q); };
    if (t(/\b(cost|costs|fee|fees|charge|charges|rate|rates|how much|expensive|afford|discount|offer price)\b/))
      return { text: 'The front desk can explain costs once the dentist has seen you. ' + FRONT, link: { href: waLink('Hello Poovath Dental Clinic, I have a question about treatment costs.'), label: 'WhatsApp the clinic' } };
    if (t(/\b(timing|timings|hours?|open|opening|close|closing|time|sunday|today|tomorrow|when)\b/))
      return { text: 'The clinic is open Monday to Saturday, 10 AM to 7 PM. Sunday closed. Right now: ' + statusText().text + '.' };
    if (t(/\b(where|address|location|located|direction|directions|map|maps|reach|landmark|route|find you)\b/))
      return { text: 'You\'ll find us at ' + CLINIC.address + '.', link: { href: CLINIC.maps, label: 'Open in Google Maps' } };
    if (t(/\b(whatsapp|phone|call|number|contact|mobile)\b/))
      return { text: 'Call or WhatsApp the clinic on ' + CLINIC.phone + '.', link: { href: waLink('Hello Poovath Dental Clinic, I have a question.'), label: 'Open WhatsApp' } };
    if (t(/\b(email|e-mail|mail)\b/)) return { text: 'The clinic\'s email is ' + CLINIC.email + '.', link: { href: 'mailto:' + CLINIC.email, label: 'Write an email' } };
    if (t(/\b(instagram|insta)\b/)) return { text: 'The clinic is on Instagram as @poovath_dental.', link: { href: CLINIC.insta, label: 'Open Instagram' } };
    if (t(/\b(doctor|doctors|dentist|dentists|dr|who)\b/))
      return { text: 'The clinic\'s signboard names Dr. Farhan Kabeer, BDS, MDS (Prosthodontics). For other doctors and who sees which treatment, the front desk can tell you.' };
    for (var i = 0; i < KEYS.length; i++) {
      if (t(KEYS[i][0])) { var x = txBy(KEYS[i][1]); return { text: 'Yes, ' + x.name + ' is on the clinic\'s list. ' + x.sum + ' You can read more under Treatments, or book it in the form.', link: { href: '#book', label: 'Go to booking' } }; }
    }
    if (t(/\b(book|booking|appointment|appointments|slot|visit|schedule)\b/))
      return { text: 'Use the booking form on this page: pick a treatment, a day and a session, and it opens WhatsApp with your details ready to send. The front desk confirms the time.', link: { href: '#book', label: 'Go to booking' } };
    if (t(/\b(treatments?|services?|treat|offer|do you do)\b/))
      return { text: 'The clinic lists 19 treatments: checkups, X-rays, scaling and deep gum cleaning; fillings, root canals and crowns; implants, bridges and dentures; braces and clear aligners; veneers, smile design and whitening; oral and maxillofacial surgery, maxillofacial prosthetics, TMJ and sleep medicine; and dentistry for children.', link: { href: '#treatments', label: 'See treatments' } };
    if (t(/^ (hi|hello|hey|namaskaram|good (morning|afternoon|evening))\b/))
      return { text: 'Hello! I can help with timings, location, treatments and booking. What would you like to know?' };
    if (t(/\b(thanks|thank you|ok|okay)\b/)) return { text: 'You\'re welcome. Anything else, just ask.' };
    return { text: FRONT, link: { href: waLink('Hello Poovath Dental Clinic, I have a question.'), label: 'WhatsApp the clinic' } };
  }
  function ask(q) {
    q = (q || '').trim();
    if (!q) return;
    addMsg('me', q);
    var typing = document.createElement('div');
    typing.className = 'msg msg--typing';
    typing.textContent = 'Typing...';
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    setTimeout(function () { typing.remove(); var r = reply(q); addMsg('bot', r.text, r.link); }, 550);
  }
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(cin.value); cin.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a && window.matchMedia('(max-width: 760px)').matches) setChat(false); });

  // On phones, tuck the bubble away while the booking form is on screen so it never covers the form buttons.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var small = window.matchMedia('(max-width: 760px)').matches;
      chat.classList.toggle('is-tucked', small && en[0].isIntersecting && cpanel.hidden);
    }, { threshold: 0.25 }).observe($('.booker'));
  }
})();
