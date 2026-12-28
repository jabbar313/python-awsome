/* Grace Dental Clinic, concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = 'https://wa.me/919343351611';
  var TEL = '+91 93433 51611';
  function anim(el, frames, opts) { if (reduced || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- banner height -> CSS var (banner wraps on small screens) ---------- */
  var bar = $('.preview-bar');
  function setBar() { document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px'); }
  setBar();
  if ('ResizeObserver' in window) new ResizeObserver(setBar).observe(bar); else window.addEventListener('resize', setBar);

  /* ---------- sticky header state ---------- */
  var header = $('.site-header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- hours + live status (Asia/Kolkata) ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SESSIONS = [[9 * 60 + 30, 13 * 60 + 30], [16 * 60, 19 * 60 + 30]]; // Mon to Sat
  function fmt(min) { var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap; }
  function istNow() {
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
      return { day: wd, min: parseInt(parts.hour, 10) * 60 + parseInt(parts.minute, 10), y: +parts.year, m: +parts.month, d: +parts.day };
    } catch (e) { var n = new Date(); return { day: n.getDay(), min: n.getHours() * 60 + n.getMinutes(), y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }; }
  }
  function status() {
    var t = istNow();
    if (t.day !== 0) {
      for (var i = 0; i < SESSIONS.length; i++) {
        if (t.min >= SESSIONS[i][0] && t.min < SESSIONS[i][1]) return { open: true, text: 'Open now, until ' + fmt(SESSIONS[i][1]) };
        if (t.min < SESSIONS[i][0]) return { open: false, text: 'Closed now, opens ' + fmt(SESSIONS[i][0]) + ' today' };
      }
    }
    var next = (t.day + 1) % 7; if (next === 0) next = 1;
    var label = next === (t.day + 1) % 7 ? 'tomorrow' : DAYS[next];
    return { open: false, text: 'Closed now, opens ' + label + ' at ' + fmt(SESSIONS[0][0]) };
  }
  function paintStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) { el.textContent = s.text; el.classList.toggle('is-open', s.open); el.classList.toggle('is-closed', !s.open); });
    var today = istNow().day;
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === today); });
  }
  paintStatus(); setInterval(paintStatus, 60000);

  /* ---------- reveals (Web Animations API; nothing is hidden in CSS) ---------- */
  var pending = [];
  function rise(el, delay, dur, dist) {
    var a = anim(el, [{ opacity: 0, transform: 'translateY(' + (dist || 26) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: dur || 900, delay: delay || 0, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    if (a) { pending.push(a); setTimeout(function () { try { a.finish(); } catch (e) { /* already done */ } }, 2600 + (delay || 0)); }
  }
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) { io.unobserve(e.target); rise(e.target, i * 90); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return; // already on screen at load: leave it alone
      io.observe(el);
    });

    /* treatment tiles rise one by one, slowly (260 ms stagger) */
    var grid = $('#tx-grid');
    var gio = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      gio.disconnect();
      $$('.tx:not([hidden])', grid).forEach(function (t, i) { rise(t, i * 260, 1000, 40); });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.02 });
    if (grid.getBoundingClientRect().top > window.innerHeight) gio.observe(grid);

    /* hero: copy settles in on load */
    $$('.hero__copy > *').forEach(function (el, i) { rise(el, 120 + i * 110, 1000, 18); });
    var hp = $('.hero__pic img');
    anim(hp, [{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 2400, easing: 'cubic-bezier(.22,1,.36,1)' });
  }

  /* ---------- treatment filter ---------- */
  var chips = $$('.chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      $$('.tx').forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) { pending.forEach(function (a) { try { a.finish(); } catch (e) { /* noop */ } }); anim(t, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: shown * 60, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); shown++; }
      });
    });
  });

  /* ---------- side sheet ---------- */
  var DOCS = {
    'bennet-anchan': ['Dr. Bennet Anchan', 'BDS, General and Family Dentist'],
    'umesh-pai': ['Dr. Umesh Pai', 'MDS, Prosthodontist'],
    'saidath-k': ['Dr. Saidath K', 'MDS, Orthodontist'],
    'santhosh-shenoy': ['Dr. Santhosh Shenoy', 'MDS, Periodontist'],
    'arvind-karikal': ['Dr. Arvind Karikal', 'MDS, Oral and Maxillofacial Surgeon'],
    'ashwini-verghese': ['Dr. Ashwini Verghese', 'MDS, Endodontist'],
    'ann-sales': ['Dr. Ann Sales', 'MDS, Prosthodontist']
  };
  var CATS = { smile: 'Smile and alignment', restore: 'Repair and replace', gums: 'Gums and surgery', prevent: 'Prevention' };
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, current = null, closeTimer = null;
  function openSheet(tile) {
    clearTimeout(closeTimer);
    current = tile;
    var title = $('.tx__open', tile).textContent;
    $('#sheet-title').textContent = title;
    $('#sheet-kicker').textContent = CATS[tile.getAttribute('data-cat')] || 'Treatment';
    $('#sheet-body').innerHTML = $('.tx__more', tile).innerHTML;
    var docsEl = $('#sheet-docs'), d = $('.tx__docs', tile);
    docsEl.innerHTML = '';
    if (d) {
      var h = document.createElement('h4'); h.textContent = 'Who looks after it'; docsEl.appendChild(h);
      d.getAttribute('data-docs').split(',').forEach(function (k) {
        var info = DOCS[k]; if (!info) return;
        var row = document.createElement('div'); row.className = 'sheet-doc';
        row.innerHTML = '<picture><source type="image/webp" srcset="assets/team/' + k + '.webp"><img src="assets/team/' + k + '.jpg" width="56" height="56" alt="" loading="lazy" decoding="async"></picture><div><b></b><span></span></div>';
        row.querySelector('b').textContent = info[0]; row.querySelector('span').textContent = info[1];
        docsEl.appendChild(row);
      });
    }
    $('#sheet-wa').href = WA + '?text=' + encodeURIComponent('Hello Grace Dental Clinic, I have a question about ' + title + '.');
    $('#sheet-book').setAttribute('data-book', title);
    lastFocus = document.activeElement;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 640px)').matches;
    anim($('.sheet__backdrop', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    anim(panel, [{ transform: mobile ? 'translateY(100%)' : 'translateX(100%)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
    panel.scrollTop = 0;
    $('.sheet__close', sheet).focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    $$('.sheet__panel, .sheet__backdrop', sheet).forEach(function (el) { if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); });
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.tx').forEach(function (t) { $('.tx__open', t).addEventListener('click', function () { openSheet(t); }); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); closeChat(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var v = this.getAttribute('data-book');
    var r = $$('input[name="treatment"]').filter(function (i) { return i.value === v; })[0];
    if (r) r.checked = true;
    closeSheet();
    goStep(2);
    $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- booking widget (sends nothing; builds a wa.me link) ---------- */
  var form = $('#booker'), stepIdx = 1;
  var daysEl = $('#days');
  (function buildDays() {
    var t = istNow(), base = new Date(Date.UTC(t.y, t.m - 1, t.d)), html = '', firstSet = false;
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base.getTime() + i * 864e5), wd = dt.getUTCDay();
      var closed = wd === 0 || (i === 0 && t.min >= SESSIONS[1][1]);
      var val = DAYS[wd] + ', ' + dt.getUTCDate() + ' ' + MON[dt.getUTCMonth()];
      var lbl = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : DAYS[wd].slice(0, 3);
      var chk = !closed && !firstSet; if (chk) firstSet = true;
      html += '<label class="day"><input type="radio" name="day" value="' + val + '"' + (closed ? ' disabled' : '') + (chk ? ' checked' : '') + '><span>' + lbl + '<b>' + dt.getUTCDate() + '</b>' + MON[dt.getUTCMonth()] + '</span></label>';
    }
    daysEl.innerHTML = html;
  })();
  function goStep(n) {
    stepIdx = n;
    $$('.step', form).forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    $$('.booker__steps li', form).forEach(function (li) { li.classList.toggle('is-on', +li.getAttribute('data-dot') <= n); });
    var act = $('.step.is-active', form);
    anim(act, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
    updateWa();
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.min(3, stepIdx + 1)); var l = $('.step.is-active legend', form); if (l) l.setAttribute('tabindex', '-1'), l.focus({ preventScroll: true }); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.max(1, stepIdx - 1)); }); });
  function val(name) { var i = $('input[name="' + name + '"]:checked', form); return i ? i.value : ''; }
  function updateWa() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var digits = phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    var okPhone = /^[6-9]\d{9}$/.test(digits);
    var lines = ['Hello Grace Dental Clinic, I would like to book an appointment.', 'Treatment: ' + val('treatment'), 'Day: ' + val('day'), 'Session: ' + val('session')];
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    $('#wa-go').href = WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var sum = $('#b-summary');
    sum.textContent = val('treatment') + '\n' + val('day') + ', ' + val('session') + (phone && !okPhone ? '\nPlease check the mobile number: 10 digits, starting with 6, 7, 8 or 9.' : '');
    sum.classList.toggle('is-warn', !!phone && !okPhone);
  }
  form.addEventListener('change', updateWa);
  form.addEventListener('input', updateWa);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  updateWa();

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');
  fab.hidden = false;
  /* on phones the bubble waits until the visitor has scrolled past the hero, so it never covers the hero buttons */
  var chatBox = $('#chat'), heroEl = $('.hero'), phone = window.matchMedia('(max-width: 640px)');
  function chatAway() { chatBox.classList.toggle('is-away', phone.matches && cpanel.hidden && window.scrollY < heroEl.offsetHeight * 0.6); }
  window.addEventListener('scroll', chatAway, { passive: true }); window.addEventListener('resize', chatAway); chatAway();
  var HOURS = 'We are open <b>Monday to Saturday</b>, 9:30 AM to 1:30 PM and 4:00 PM to 7:30 PM. Sunday closed.';
  var ADDR = 'We are on the 1st Floor of the Nethravathi Building, Balmatta Road, Bendoor, Mangaluru 575001, right across from Juice Junction. <a href="https://www.google.com/maps/search/?api=1&query=Grace%20Dental%20Clinic%2C%20Nethravathi%20Building%2C%20Balmatta%20Road%2C%20Mangaluru" target="_blank" rel="noopener">Open in Google Maps</a>';
  var FALLBACK = 'I\'ll pass this to the front desk, or tap <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a> to message them now.';
  var RULES = [
    [/price|cost|fee|charge|rate|how much|expens/i, 'Costs depend on what you need, so I\'ll pass this to the front desk, or tap <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a> to ask them directly.'],
    [/hour|timing|time|open|close|when|sunday|today/i, function () { return HOURS + ' Right now: ' + status().text + '.'; }],
    [/where|address|locat|direction|map|reach|landmark|balmatta/i, ADDR],
    [/book|appoint|slot|visit|schedule/i, 'You can use the <a href="#book">booking form</a> on this page (it opens WhatsApp with your details filled in), or call ' + TEL + '.'],
    [/brace|align|crooked|orthodon/i, 'Braces are looked after by <b>Dr. Saidath K</b>, Orthodontist. He works with clear aligners, invisible braces and implant-supported orthodontics.'],
    [/root canal|rct|endodon/i, 'Root canal treatment is looked after by <b>Dr. Ashwini Verghese</b>, Endodontist.'],
    [/implant|crown|bridge|denture|missing|replace|prosthod/i, 'Teeth replacement (implants, crowns and bridges, cast partial dentures) is looked after by <b>Dr. Umesh Pai</b> and <b>Dr. Ann Sales</b>, Prosthodontists.'],
    [/gum|bleed|periodon|scaling/i, 'Gum treatment is looked after by <b>Dr. Santhosh Shenoy</b>, Periodontist.'],
    [/wisdom|extract|surgery|remov|surgeon/i, 'Wisdom teeth removal and other minor surgeries are looked after by <b>Dr. Arvind Karikal</b>, Oral and Maxillofacial Surgeon.'],
    [/whiten|bleach|yellow|stain/i, 'The clinic offers in-office tooth bleaching, done within 60 minutes.'],
    [/scan|impression/i, 'The clinic uses digital scans instead of regular impressions for crowns, bridges and implants.'],
    [/aesthetic|cosmetic|chip|broken|smile/i, 'Aesthetic dentistry covers chipped, discoloured or unsightly teeth, with direct and indirect restorations. Dr. Bennet Anchan has a special interest in aesthetic dentistry.'],
    [/fluoride|sealant|check|clean|prevent|diet/i, 'Preventive care includes fluoride treatments, dental sealants, diet counselling and regular check-ups.'],
    [/\b(child|children|kid|kids|family|age|ages|senior)\b/i, 'Grace Dental Clinic cares for people of all ages, young to young at heart. Dr. Bennet Anchan is a General and Family Dentist.'],
    [/doctor|dentist|team|specialist|who/i, 'Our team: <b>Dr. Bennet Anchan</b> (founder, General and Family Dentist), Dr. Umesh Pai and Dr. Ann Sales (Prosthodontists), Dr. Saidath K (Orthodontist), Dr. Santhosh Shenoy (Periodontist), Dr. Arvind Karikal (Oral and Maxillofacial Surgeon) and Dr. Ashwini Verghese (Endodontist).'],
    [/since|year|old is|history|found|establish/i, 'Dr. Bennet Anchan established Grace Dental Clinic in Mangalore in 2004.'],
    [/phone|call|number|contact|whatsapp|mobile/i, 'Call or WhatsApp us on <a href="tel:+919343351611">' + TEL + '</a>.'],
    [/mail|email/i, 'Email: <a href="mailto:appointments@gracedentalclinicmangalore.com">appointments@gracedentalclinicmangalore.com</a>'],
    [/treat|service|offer/i, 'We offer Aesthetic Dentistry, Braces, Teeth Whitening, Root Canal Treatment, Teeth Replacement, Digital Scans, Gum Treatment, Oral Surgery and Preventive Dentistry.'],
    [/^(hi|hello|hey|namaste)\b/i, 'Hello! Ask me about timings, the address, our doctors or a treatment.']
  ];
  function answer(q) {
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(q)) return typeof RULES[i][1] === 'function' ? RULES[i][1]() : RULES[i][1];
    return FALLBACK;
  }
  function add(cls, html, isText) {
    var m = document.createElement('div'); m.className = 'msg ' + cls;
    var p = document.createElement('p'); if (isText) p.textContent = html; else p.innerHTML = html;
    m.appendChild(p); log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  var greeted = false;
  function openChat() {
    cpanel.hidden = false; fab.hidden = true; fab.setAttribute('aria-expanded', 'true');
    anim(cpanel, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    if (!greeted) { greeted = true; add('msg--bot', 'Hello, I am the Grace Dental Clinic assistant. Ask me about timings, the address, our doctors or a treatment.'); }
    setTimeout(function () { input.focus({ preventScroll: true }); }, 50);
  }
  function closeChat() { if (cpanel.hidden) return; cpanel.hidden = true; fab.hidden = false; fab.setAttribute('aria-expanded', 'false'); }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add('msg--me', q, true);
    var t = add('msg--bot msg--typing', 'Typing...');
    setTimeout(function () { t.classList.remove('msg--typing'); t.firstChild.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, reduced ? 0 : 550);
  }
  fab.addEventListener('click', openChat);
  $('#chat-x').addEventListener('click', closeChat);
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { var a = e.target.closest('a[href="#book"]'); if (a) closeChat(); });
})();
