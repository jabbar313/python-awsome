/* Orchid Dental Care concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';
  var WA_NUMBER = '919778197271';           // clinic mobile and WhatsApp, as on their site and Google listing
  var TEL = '+919778197271';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var wa = function (text) { return 'https://wa.me/' + WA_NUMBER + (text ? '?text=' + encodeURIComponent(text) : ''); };
  // Every animation has its own safety net: if a busy or backgrounded tab stalls it, it is finished (content never stays hidden).
  function anim(el, frames, opts) {
    if (reduced || !el || !el.animate) return null;
    var a = el.animate(frames, opts);
    setTimeout(function () { if (a.playState === 'running' || a.playState === 'paused') a.finish(); }, (opts.delay || 0) + opts.duration + 600);
    return a;
  }

  /* ---------- Fixed top bar height drives the body offset ---------- */
  var topbar = $('#topbar'), header = $('#header');
  function setTop() { document.documentElement.style.setProperty('--top', topbar.offsetHeight + 'px'); }
  setTop();
  window.addEventListener('resize', setTop);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setTop);
  window.addEventListener('scroll', function () { header.classList.toggle('is-scrolled', window.scrollY > 8); }, { passive: true });

  /* ---------- Live hours (Asia/Kolkata): every day 9:30 AM to 8 PM ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var OPEN = 9 * 60 + 30, CLOSE = 20 * 60;
  function kolkataNow() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { day: wd, mins: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10), y: +o.year, m: +o.month, d: +o.day };
  }
  function statusInfo() {
    var n = kolkataNow();
    if (n.mins >= OPEN && n.mins < CLOSE) return { open: true, text: 'Open now, until 8 PM' };
    if (n.mins < OPEN) return { open: false, text: 'Closed now, opens 9:30 AM today' };
    return { open: false, text: 'Closed now, opens 9:30 AM tomorrow' };
  }
  function paintStatus() {
    var s = statusInfo();
    $$('[data-status]').forEach(function (el) {
      el.hidden = false;
      el.classList.toggle('is-open', s.open); el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = s.text;
    });
    var today = kolkataNow().day;
    $$('#hours tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === today); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Hero entry ---------- */
  ['.hero__meta', '.hero__title', '.hero__sub', '.hero__ctas'].forEach(function (s, i) {
    anim($(s), [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 60 + i * 110, easing: EASE, fill: 'backwards' });
  });
  anim($('#strip'), [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 1400, delay: 420, easing: EASE, fill: 'backwards' });
  var swash = $('.swash path');
  if (swash && !reduced && swash.getTotalLength) {
    var len = swash.getTotalLength();
    anim(swash, [{ strokeDasharray: len, strokeDashoffset: len }, { strokeDasharray: len, strokeDashoffset: 0 }], { duration: 1300, delay: 700, easing: EASE, fill: 'backwards' });
  }

  /* ---------- Scroll reveals (only below the fold, so nothing on screen blinks) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = Array.prototype.indexOf.call(el.parentNode.children, el);
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(sib, 4) * 90, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles rise in one by one as the section scrolls in (slow, 260 ms apart).
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        anim(en.target, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: i * 260, easing: EASE, fill: 'backwards' });
        tileIo.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.tx, .tx-cta').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });

    // Timeline segments grow in from the left.
    var segIo = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      $$('.seg').forEach(function (s, i) { anim(s, [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: i * 140, easing: EASE, fill: 'backwards' }); });
      segIo.disconnect();
    }, { threshold: 0.3 });
    var bar = $('.timeline__bar');
    if (bar.getBoundingClientRect().top > window.innerHeight) segIo.observe(bar);
  }

  /* ---------- Treatment filter ---------- */
  var cards = $$('.tx'), ctaTile = $('#tx-cta');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      var n = 0;
      cards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-cat') === f;
        var was = !card.hidden;
        card.hidden = !show;
        if (show && !was) anim(card, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: (n++) * 60, easing: EASE, fill: 'backwards' });
      });
      ctaTile.hidden = f !== 'all';
    });
  });

  /* ---------- Treatment side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, currentTx = null, closing = null;
  function openSheet(id) {
    var card = $('.tx[data-id="' + id + '"]');
    if (!card) return;
    closing = null;
    panel.getAnimations().concat($('.sheet__backdrop', sheet).getAnimations()).forEach(function (x) { x.cancel(); });
    currentTx = id;
    lastFocus = document.activeElement;
    $('#sheet-cat').textContent = $('.tx__cat', card).textContent;
    $('#sheet-title').textContent = $('.tx__name', card).textContent;
    $('#sheet-icon').innerHTML = $('.tx__icon', card).innerHTML;
    $('#sheet-body').innerHTML = $('[data-more]', card).innerHTML;
    $('#sheet-wa').href = wa('Hello Orchid Dental Care, I have a question about ' + $('.tx__name', card).textContent.toLowerCase() + '.');
    sheet.hidden = false;
    document.body.classList.add('is-locked');
    panel.scrollTop = 0;
    anim(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 650, easing: EASE });
    anim($('.sheet__backdrop', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' });
    $('.sheet__close', sheet).focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    var done = function () { sheet.hidden = true; closing = null; document.body.classList.remove('is-locked'); if (lastFocus && lastFocus.focus) lastFocus.focus(); };
    // Close works at any moment: hide immediately in reduced motion, otherwise a short slide that can be interrupted.
    var a = anim(panel, [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 280, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    if (!a) { done(); return; }
    closing = a;
    anim($('.sheet__backdrop', sheet), [{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = function () { done(); panel.getAnimations().forEach(function (x) { x.cancel(); }); $('.sheet__backdrop', sheet).getAnimations().forEach(function (x) { x.cancel(); }); };
    setTimeout(function () { if (!sheet.hidden && closing === a) { done(); a.cancel(); } }, 500);
  }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open')); }); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) { e.preventDefault(); closeSheet(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var name = $('.tx[data-id="' + currentTx + '"] .tx__name').textContent;
    closeSheet();
    var input = $('#bk-tx input[value="' + name + '"]');
    if (input) { input.checked = true; go(2); }
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 320);
  });

  /* ---------- Visit timeline ---------- */
  function setStage(n) {
    $$('.seg').forEach(function (s) { var on = s.getAttribute('data-seg') === String(n); s.classList.toggle('is-on', on); s.setAttribute('aria-selected', String(on)); });
    $$('.stage').forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-stage') === String(n)); });
  }
  $$('.seg').forEach(function (s) { s.addEventListener('click', function () { setStage(s.getAttribute('data-seg')); }); });
  $$('.stage').forEach(function (s) { s.addEventListener('click', function () { setStage(s.getAttribute('data-stage')); }); });

  /* ---------- Booking widget: builds a wa.me link, sends nothing ---------- */
  var form = $('#bk'), step = 1;
  var TX_NAMES = cards.map(function (c) { return $('.tx__name', c).textContent; }).concat(['Not sure yet, a checkup first']);
  $('#bk-tx').innerHTML = TX_NAMES.map(function (n) { return '<label class="opt"><input type="radio" name="treatment" value="' + esc(n) + '"><span>' + esc(n) + '</span></label>'; }).join('');
  function buildDays() {
    var n = kolkataNow(), html = '';
    var base = new Date(Date.UTC(n.y, n.m - 1, n.d));
    for (var i = 0; i < 14; i++) {
      var d = new Date(base.getTime() + i * 86400000), wd = d.getUTCDay();
      var value = DAYS[wd] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
      var closedToday = i === 0 && n.mins >= CLOSE - 30;   // too late to come in today
      var label = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : DAYS[wd].slice(0, 3);
      html += '<label class="day"><input type="radio" name="day" value="' + value + '"' + (closedToday ? ' disabled' : '') + '><span>' + label + '<strong>' + d.getUTCDate() + '</strong>' + MONTHS[d.getUTCMonth()].slice(0, 3) + '</span></label>';
    }
    $('#days').innerHTML = html;
  }
  buildDays();
  function val(name) { var c = form.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : ''; }
  function go(n) {
    step = n;
    $$('.step', form).forEach(function (s) { var on = +s.getAttribute('data-step') === n; s.hidden = !on; s.classList.toggle('is-active', on); });
    $$('.bk__progress li', form).forEach(function (li, i) { li.classList.toggle('is-on', i < n); });
    var cur = $('.step[data-step="' + n + '"]', form);
    anim(cur, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE });
    if (n === 3) update();
  }
  function update() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var msg = 'Hello Orchid Dental Care, I would like to book an appointment.\nTreatment: ' + val('treatment') + '\nDay: ' + val('day') + '\nSession: ' + val('session') + '\nName: ' + name + '\nPhone: ' + phone;
    var ok = name.length > 1 && phone.replace(/\D/g, '').length >= 10;
    var link = $('#wa-go');
    link.href = wa(msg);
    link.setAttribute('aria-disabled', String(!ok));
    $('#bk-summary').innerHTML = '<span><b>Treatment:</b> ' + esc(val('treatment')) + '</span><span><b>When:</b> ' + esc(val('day')) + ', ' + esc(val('session')) + '</span>' + (ok ? '' : '<span>Add your name and a 10 digit phone number to continue.</span>');
  }
  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      var okStep = step === 1 ? !!val('treatment') : !!(val('day') && val('session'));
      $('[data-err="' + step + '"]', form).hidden = okStep;
      if (okStep) go(step + 1);
    });
  });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { go(step - 1); }); });
  form.addEventListener('change', function () { $$('.bk__err', form).forEach(function (e) { e.hidden = true; }); });
  $('#b-name').addEventListener('input', update);
  $('#b-phone').addEventListener('input', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('#wa-go').addEventListener('click', function (e) { if (this.getAttribute('aria-disabled') === 'true') { e.preventDefault(); update(); $('#b-name').value ? $('#b-phone').focus() : $('#b-name').focus(); } });

  /* ---------- AI receptionist demo (scripted, answers only from the clinic's facts) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log');
  var FALLBACK = 'I\'ll pass this to the front desk, or tap <a href="' + wa('Hello Orchid Dental Care, I have a question.') + '" target="_blank" rel="noopener">WhatsApp</a> to ask the clinic directly.';
  var KB = [
    { k: /(time|timing|hour|open|close|when|today|sunday|weekend)/, a: function () { return 'Orchid Dental Care is open every day, Monday to Sunday, 9:30 AM to 8 PM. Right now: ' + statusInfo().text.toLowerCase() + '.'; } },
    { k: /(where|address|location|locat|direction|map|reach|pipeline|edappally|palarivattom|kakkanad)/, a: function () { return 'The clinic is on Pipeline Road, Kennedymukk, Edappally, Kochi, Kerala 682021. <a href="#find">See the map link and hours</a>.'; } },
    { k: /(phone|call|number|contact|whatsapp)/, a: function () { return 'Call or WhatsApp <a href="tel:' + TEL + '">+91 97781 97271</a>.'; } },
    { k: /(implant)/, a: function () { return 'Dental implants are a permanent way to replace missing teeth: single teeth, several teeth with implant supported bridges, or full arch restoration. Dr Riya Jolly (BDS, MDS) lists implants among her areas of expertise.'; } },
    { k: /(aligner|invisalign|clear)/, a: function () { return 'Clear aligners, including Invisalign, straighten teeth discreetly with custom trays. They can help with crowding, gaps and overbite.'; } },
    { k: /(brace|straight|crooked|gap|overbite)/, a: function () { return 'Braces and clear aligners are both offered for crowded teeth, gaps and bite problems. The dentist will suggest which suits you.'; } },
    { k: /(denture|false teeth)/, a: function () { return 'The clinic makes custom complete or partial dentures: an assessment, design and fabrication matched to you, then fitting and aftercare.'; } },
    { k: /(sleep|sedat|nervous|anxi|scared|fear|afraid)/, a: function () { return 'Sleep dentistry uses safe sedation to help you relax, or sleep, during treatment. It suits nervous patients and long procedures.'; } },
    { k: /(veneer|whiten|cosmetic|smile design)/, a: function () { return 'Cosmetic options on the clinic\'s site: smile design, porcelain veneers and teeth whitening. Dr Riya Jolly lists smile design and veneers among her areas of expertise.'; } },
    { k: /(kid|child|children|son|daughter|baby|paediatric|pediatric)/, a: function () { return 'Yes, children\'s dentistry is one of the clinic\'s service areas, and the clinic welcomes kids, teens, adults and seniors.'; } },
    { k: /(laser)/, a: function () { return 'Laser dentistry is listed among the clinic\'s service areas. The front desk can tell you which treatments use it.'; } },
    { k: /(tourism|abroad|travel|nri|visit from)/, a: function () { return 'For patients travelling to Kochi there is a planned dental tourism process: 3D scans, a consultation with your scans on screen, grouped sessions, a trial before final placement, then aftercare.'; } },
    { k: /(clean|checkup|check up|check-up|exam|x ray|xray)/, a: function () { return 'A checkup visit takes about 65 minutes: welcome and history, exam, digital X rays, professional cleaning, polish and fluoride, then a personalised plan.'; } },
    { k: /(doctor|dentist|who|team|lalitha|riya)/, a: function () { return 'Dr. Lalitha is the clinic\'s Founder and CEO. Dr Riya Jolly (BDS, MDS) lists smile design, porcelain veneers, full mouth rehabilitation and dental implants among her areas of expertise.'; } },
    { k: /(treatment|service|offer|do you do)/, a: function () { return 'Treatments on the clinic\'s site: dental implants, clear aligners and Invisalign, braces, dentures, sleep dentistry, cosmetic dentistry, full mouth rehabilitation, checkups and cleaning, children\'s dentistry, laser dentistry and dental tourism.'; } },
    { k: /(book|appointment|slot|reserve)/, a: function () { return 'Use the <a href="#book">booking widget</a> on this page, or tap <a href="' + wa('Hello Orchid Dental Care, I would like to book an appointment.') + '" target="_blank" rel="noopener">WhatsApp</a> to message the clinic.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, a: function () { return 'Hello! I can help with timings, location, treatments, the doctors and booking.'; } }
  ];
  function say(html, who) { var d = document.createElement('div'); d.className = 'msg msg--' + who; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function answer(q) {
    var t = q.toLowerCase();
    for (var i = 0; i < KB.length; i++) if (KB[i].k.test(t)) return KB[i].a();
    return FALLBACK;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    say(esc(q), 'me');
    var typing = say('Typing...', 'bot msg--typing');
    setTimeout(function () { typing.classList.remove('msg--typing'); typing.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, reduced ? 150 : 650);
  }
  function toggleChat(open) {
    cpanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!log.children.length) say('Hello! I am the Orchid front desk demo. Ask me about timings, location, treatments or booking.', 'bot');
      anim(cpanel, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE });
      $('#chat-in').focus();
    }
  }
  fab.addEventListener('click', function () { toggleChat(cpanel.hidden); });
  $('#chat-x').addEventListener('click', function () { toggleChat(false); fab.focus(); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); var i = $('#chat-in'); ask(i.value); i.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  // On phones, tuck the bubble away while the booking form is on screen so it never covers the inputs.
  if ('IntersectionObserver' in window) {
    var tuck = { book: false, hero: true };
    var paintTuck = function () { chat.classList.toggle('is-tucked', (tuck.book || tuck.hero) && cpanel.hidden); };
    new IntersectionObserver(function (en) { tuck.book = en[0].isIntersecting; paintTuck(); }, { threshold: 0.15 }).observe($('#book'));
    // ...and while the hero is on screen, so the photo strip stays clear on the first screen.
    new IntersectionObserver(function (en) { tuck.hero = en[0].isIntersecting; paintTuck(); }, { threshold: 0, rootMargin: '0px 0px -55% 0px' }).observe($('.hero'));
  }
})();
