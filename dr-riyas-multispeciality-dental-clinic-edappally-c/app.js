/* Dr. Riyas Multispeciality Dental Clinic, Edappally: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. The page is complete without this file; this adds the live badge,
   reveals, treatment filter and sheet, the booking widget and the scripted front-desk demo. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';

  var PHONE = '919846856789';
  var WA = 'https://wa.me/' + PHONE + '?text=';
  var OPEN_H = 10, CLOSE_H = 20; // Mon to Sun, 10:00 AM to 8:00 PM (their website)
  var HOURS_TEXT = '10:00 AM to 8:00 PM';
  var ADDRESS = 'Padinjare Pattayam Building, Phase 2 Railway Station Road, behind Futureace Hospital, Edappally, Kochi, Kerala 682024';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=Dr+Riyas+Multispeciality+Dental+Clinic+Padinjare+Pattayam+Building+Edappally+Kochi';

  /* ---------- banner height -> CSS var ---------- */
  var bannerWrap = $('#preview-wrap');
  function setBanner() { if (bannerWrap) doc.style.setProperty('--banner-h', bannerWrap.offsetHeight + 'px'); }
  setBanner();
  window.addEventListener('resize', setBanner);

  /* ---------- mobile menu ---------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  if (menuBtn && nav) {
    menuBtn.hidden = false;
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }); });
  }

  /* ---------- time in Kochi (Asia/Kolkata) ---------- */
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', weekday: 'short' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { y: +parts.year, m: +parts.month, d: +parts.day, h: +parts.hour % 24, min: +parts.minute, dow: days[parts.weekday] };
  }
  function status() {
    var t = istNow(), mins = t.h * 60 + t.min;
    if (mins >= OPEN_H * 60 && mins < CLOSE_H * 60) return { open: true, text: 'Open now, until 8:00 PM' };
    if (mins < OPEN_H * 60) return { open: false, text: 'Closed now, opens at 10:00 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 10:00 AM' };
  }
  function paintStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.textContent = s.text;
      el.classList.remove('is-static', 'is-open', 'is-closed');
      el.classList.add(s.open ? 'is-open' : 'is-closed');
    });
    var dow = istNow().dow;
    $$('.hours tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === dow); });
    $$('[data-today-hours]').forEach(function (el) { el.textContent = HOURS_TEXT; });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- motion helpers (elements are visible by default; motion only plays from a start state) ---------- */
  function rise(el, delay, dist, dur) {
    if (reduce || !el.animate) return;
    var end = getComputedStyle(el).transform;
    end = (end && end !== 'none') ? end : 'none';
    var start = 'translateY(' + (dist || 26) + 'px)' + (end !== 'none' ? ' ' + end : '');
    var a = el.animate([{ opacity: 0, transform: start }, { opacity: 1, transform: end }], { duration: dur || 900, delay: delay || 0, easing: EASE, fill: 'backwards' });
    // safety net: whatever happens, the element ends fully shown
    setTimeout(function () { try { if (a.playState !== 'finished') a.finish(); } catch (e) { /* ignore */ } }, (delay || 0) + (dur || 900) + 2600);
  }

  // hero entrance
  (function () {
    if (reduce) return;
    var copy = $('.hero__copy'), side = $('.hero__side'), photo = $('.hero__photo'), card = $('.vcard'), facts = $('.hero__facts');
    if (copy) rise(copy, 0, 22);
    if (side) rise(side, 140, 22);
    if (photo && photo.animate) {
      var img = $('img', photo);
      photo.animate([{ clipPath: 'inset(6% 4% 6% 4% round 30px)', opacity: .4 }, { clipPath: 'inset(0% 0% 0% 0% round 30px)', opacity: 1 }], { duration: 1300, delay: 120, easing: EASE, fill: 'backwards' });
      if (img) img.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 1800, delay: 120, easing: EASE, fill: 'backwards' });
    }
    if (card) rise(card, 520, 46, 1100);
    if (facts) rise(facts, 700, 16);
  })();

  // scroll reveals
  var revealEls = $$('[data-reveal]').filter(function (el) { return !el.closest('.hero'); });
  if ('IntersectionObserver' in window && !reduce) {
    var batch = 0, batchTimer = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        rise(en.target, batch * 110, 30);
        batch++;
        clearTimeout(batchTimer);
        batchTimer = setTimeout(function () { batch = 0; }, 60);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- treatments ---------- */
  var TX = {
    implants: { name: 'Dental Implants', tag: 'Advanced service', desc: 'Natural-looking replacements for missing teeth, anchored carefully in place to bring back how you bite and chew, and how your smile looks. The clinic is an International Implant and Smile Design Centre.' },
    laser: { name: 'Laser Dentistry', tag: 'Advanced service', desc: 'Advanced, minimally invasive laser therapy for precision procedures, planned with your comfort in mind.' },
    smile: { name: 'Smile Designing', tag: 'Advanced service', desc: 'Customised cosmetic smile makeovers, including porcelain veneers and artistic bonding, mapped out around the look you have in mind.' },
    aligners: { name: 'Clear Aligners', tag: 'Advanced service', desc: 'Virtually invisible, comfortable aligner trays made for you, that straighten your teeth without metal wires.' },
    ortho: { name: 'Orthodontic Treatment', tag: 'General and core treatment', desc: 'Traditional braces, in ceramic or metal, to bring your teeth into line.' },
    whitening: { name: 'Tooth Whitening', tag: 'General and core treatment', desc: 'Medical-grade tooth whitening (bleaching), carried out in the clinic.' },
    rootcanal: { name: 'Root Canal Treatment', tag: 'General and core treatment', desc: 'A therapeutic procedure that clears nerve decay from inside the tooth, so the tooth can be saved.' },
    crowns: { name: 'Crowns and Bridges', tag: 'General and core treatment', desc: 'Durable dental caps for weakened teeth, and bridges that restore the space left by missing teeth.' },
    flap: { name: 'Flap Surgery', tag: 'General and core treatment', desc: 'Periodontal (gum) surgery for advanced structural gum care.' },
    oralsurgery: { name: 'Oral Surgery', tag: 'General and core treatment', desc: 'Surgical extractions, including the removal of impacted wisdom teeth.' },
    scaling: { name: 'Scaling and Cleaning', tag: 'General and core treatment', desc: 'Deep, therapeutic tartar removal along with clearing of surface stains.' },
    fillings: { name: 'Restorations (Fillings)', tag: 'General and core treatment', desc: 'Tooth-coloured direct composite fillings to repair cavities.' },
    pediatric: { name: 'Pediatric Dentistry', tag: 'General and core treatment', desc: 'Specialised, gentle dental checkups and treatment for children.' },
    dentures: { name: 'Dentures', tag: 'General and core treatment', desc: 'Complete or partial removable dentures to replace missing teeth.' }
  };

  var grid = $('#tx-grid'), chips = $('#chips');
  var tiles = $$('.tile', grid);
  if (chips) chips.hidden = false;

  // tiles rise in one by one (slow, 260 ms stagger) the first time the grid scrolls in
  if (grid && 'IntersectionObserver' in window && !reduce) {
    var gio = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      gio.disconnect();
      tiles.filter(function (t) { return !t.hidden; }).forEach(function (t, i) { rise(t, i * 260, 34, 900); });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
    gio.observe(grid);
  }

  if (chips) {
    $$('.chip', chips).forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter');
        $$('.chip', chips).forEach(function (c) { var on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        var shown = 0;
        tiles.forEach(function (t) {
          var g = t.getAttribute('data-group');
          var show = f === 'all' || !g || g === f;
          if (t.classList.contains('tile--cta')) show = true;
          var was = !t.hidden;
          t.hidden = !show;
          if (show && !was) rise(t, shown * 70, 18, 600);
          if (show) shown++;
        });
      });
    });
  }

  // side sheet
  var sheet = $('#sheet'), lastFocus = null, closeTimer = null, currentTx = null;
  var panel = sheet ? $('.sheet__panel', sheet) : null, backdrop = sheet ? $('.sheet__backdrop', sheet) : null;
  function openSheet(id, from) {
    var t = TX[id]; if (!t || !sheet) return;
    currentTx = id; lastFocus = from || document.activeElement;
    clearTimeout(closeTimer);
    $('#sheet-tag').textContent = t.tag;
    $('#sheet-title').textContent = t.name;
    $('#sheet-desc').textContent = t.desc;
    $('#sheet-wa').href = WA + encodeURIComponent('Hello, I would like to ask about ' + t.name + ' at the Edappally clinic.');
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    if (!reduce && panel.animate) {
      panel.getAnimations().forEach(function (a) { a.cancel(); });
      backdrop.getAnimations().forEach(function (a) { a.cancel(); });
      panel.animate([{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], { duration: 520, easing: 'cubic-bezier(.32, .72, 0, 1)' });
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' });
    }
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    var done = function () { sheet.hidden = true; document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    if (reduce || !panel.animate) { done(); return; }
    panel.getAnimations().forEach(function (a) { a.cancel(); });
    backdrop.getAnimations().forEach(function (a) { a.cancel(); });
    panel.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration: 320, easing: 'cubic-bezier(.32, .72, 0, 1)', fill: 'forwards' });
    backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      done();
      panel.getAnimations().forEach(function (a) { a.cancel(); });
      backdrop.getAnimations().forEach(function (a) { a.cancel(); });
    }, 300);
  }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open'), b); }); });
  if (sheet) {
    $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', closeSheet); });
    sheet.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = $$('button, a[href]', panel); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker');
  var step = 1;
  var daysBox = $('#days');
  var SESS_END = { Morning: 13, Afternoon: 16, Evening: 20 };
  function buildDays() {
    if (!daysBox) return;
    var t = istNow();
    var html = '';
    for (var i = 0; i < 14; i++) {
      var d = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wdS = d.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });
      var wdL = d.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
      var mS = d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
      var mL = d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
      var val = wdL + ' ' + d.getUTCDate() + ' ' + mL;
      var top = i === 0 ? 'Today' : (i === 1 ? 'Tomorrow' : wdS);
      var dis = (i === 0 && t.h >= CLOSE_H) ? ' disabled' : '';
      html += '<label class="day"><input type="radio" name="day" value="' + val + '" data-idx="' + i + '"' + dis + '><span><b>' + top + '</b><i>' + d.getUTCDate() + '</i><small>' + mS + '</small></span></label>';
    }
    daysBox.innerHTML = html;
    daysBox.setAttribute('role', 'radiogroup');
  }
  function syncSessions() {
    var day = form && form.querySelector('input[name="day"]:checked');
    var today = day && day.getAttribute('data-idx') === '0';
    var h = istNow().h;
    $$('input[name="session"]', form).forEach(function (inp) {
      var key = inp.value.split(' ')[0];
      var off = today && h >= SESS_END[key];
      inp.disabled = !!off;
      if (off && inp.checked) inp.checked = false;
    });
  }
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function cleanPhone(p) {
    var d = (p || '').replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d : '';
  }
  function message() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    return 'Hello Dr. Riyas Multispeciality Dental Clinic, Edappally. I would like to book a visit.\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Day: ' + val('day') + '\n' +
      'Session: ' + val('session') + '\n' +
      'Name: ' + name + '\n' +
      'Phone: ' + phone;
  }
  function updateLink() {
    var go = $('#wa-go'); if (!go) return;
    var ok = $('#b-name').value.trim().length > 1 && !!cleanPhone($('#b-phone').value);
    go.href = WA + encodeURIComponent(message());
    go.setAttribute('aria-disabled', ok ? 'false' : 'true');
    var sum = $('#summary');
    if (sum) {
      sum.hidden = false;
      sum.innerHTML = '<b>Treatment:</b> ' + esc(val('treatment')) + '<br><b>Day:</b> ' + esc(val('day')) + '<br><b>Session:</b> ' + esc(val('session'));
    }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function goStep(n) {
    step = n;
    $$('.step', form).forEach(function (fs) { fs.classList.toggle('is-active', +fs.getAttribute('data-step') === n); });
    $$('.booker__steps li', form).forEach(function (li) {
      var k = +li.getAttribute('data-dot');
      li.classList.toggle('is-active', k === n); li.classList.toggle('is-done', k < n);
    });
    if (n === 3) updateLink();
    var active = form.querySelector('.step.is-active');
    if (active && !reduce && active.animate) active.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
  }
  if (form) {
    buildDays();
    var stepsBar = $('.booker__steps', form); if (stepsBar) stepsBar.hidden = false;
    $$('[data-next], [data-back]', form).forEach(function (b) { b.hidden = false; });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'day') syncSessions();
      if (e.target.name === 'treatment') $('#err-1').hidden = true;
      if (e.target.name === 'day' || e.target.name === 'session') { if (val('day') && val('session')) $('#err-2').hidden = true; }
    });
    $$('[data-next]', form).forEach(function (b) {
      b.addEventListener('click', function () {
        if (step === 1 && !val('treatment')) { $('#err-1').hidden = false; return; }
        if (step === 2 && !(val('day') && val('session'))) { $('#err-2').hidden = false; return; }
        goStep(step + 1);
      });
    });
    $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.max(1, step - 1)); }); });
    ['input', 'change'].forEach(function (ev) {
      $('#b-name').addEventListener(ev, updateLink);
      $('#b-phone').addEventListener(ev, function () {
        updateLink();
        if (cleanPhone($('#b-phone').value)) { $('#err-phone').hidden = true; $('#b-phone').removeAttribute('aria-invalid'); }
      });
    });
    $('#wa-go').addEventListener('click', function (e) {
      var nameOk = $('#b-name').value.trim().length > 1, phoneOk = !!cleanPhone($('#b-phone').value);
      if (!nameOk || !phoneOk) {
        e.preventDefault();
        if (!phoneOk) { $('#err-phone').hidden = false; $('#b-phone').setAttribute('aria-invalid', 'true'); }
        (nameOk ? $('#b-phone') : $('#b-name')).focus();
      }
    });
    goStep(1);
  }
  var sheetBook = $('#sheet-book');
  if (sheetBook) sheetBook.addEventListener('click', function () {
    var t = TX[currentTx]; if (!t || !form) return;
    var r = form.querySelector('input[name="treatment"][value="' + t.name + '"]');
    if (r) r.checked = true;
    $('#err-1').hidden = true;
    closeSheet();
    goStep(2);
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, 340);
  });

  /* ---------- scripted front-desk assistant (no network) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), cform = $('#chat-form'), cin = $('#chat-in');
  var waLink = '<a href="' + WA + encodeURIComponent('Hello, I have a question for the Edappally clinic.') + '" target="_blank" rel="noopener">WhatsApp</a>';
  var FALLBACK = "I'll pass this to the front desk, or tap " + waLink + ' to ask the clinic directly.';
  var RULES = [
    { k: ['price', 'cost', 'fee', 'fees', 'charge', 'expensive', 'afford', 'insurance', 'emi', 'discount'], a: function () { return FALLBACK; } },
    { k: ['time', 'timing', 'hour', 'open', 'close', 'sunday', 'today', 'when'], a: function () { return 'The Edappally clinic is open every day, Monday to Sunday, 10:00 AM to 8:00 PM.\nRight now: ' + status().text + '.'; } },
    { k: ['where', 'address', 'location', 'locate', 'direction', 'map', 'reach', 'route', 'landmark'], a: function () { return 'We are at ' + ADDRESS + '.\n<a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>'; } },
    { k: ['branch', 'thoppumpady', 'aluva', 'marampally', 'perumbavoor', 'other clinic', 'clinics'], a: function () { return 'Besides Edappally, there are clinics at Thoppumpady (RRR Shopping Complex, Odampally Road, phone +91 62387 18032), Aluva (Aluva Munnar Road, near Community Hall, Marampally) and Perumbavoor.'; } },
    { k: ['implant', 'missing'], a: function () { return 'Yes. Dental implants are natural-looking replacements for missing teeth, anchored in place. The clinic is an International Implant and Smile Design Centre. Book a consultation to plan yours.'; } },
    { k: ['aligner', 'invisible', 'brace', 'ortho', 'straight', 'crooked'], a: function () { return 'Two options: Clear Aligners (custom clear trays, no metal wires) and Orthodontic Treatment with ceramic or metal braces. The dentist will advise which suits you.'; } },
    { k: ['whiten', 'bleach', 'white', 'stain', 'yellow'], a: function () { return 'Tooth Whitening is medical-grade bleaching done in the clinic. Scaling and Cleaning also clears surface stains.'; } },
    { k: ['root canal', 'rct', 'nerve'], a: function () { return 'Root Canal Treatment clears nerve decay from inside the tooth so the tooth can be saved.'; } },
    { k: ['child', 'kid', 'kids', 'son', 'daughter', 'pediatric', 'paediatric', 'baby'], a: function () { return 'Yes, Pediatric Dentistry: gentle checkups and treatment for children.'; } },
    { k: ['laser'], a: function () { return 'Laser Dentistry: minimally invasive laser therapy for precision procedures.'; } },
    { k: ['smile', 'veneer', 'bonding', 'cosmetic', 'makeover'], a: function () { return 'Smile Designing covers customised smile makeovers, porcelain veneers and bonding.'; } },
    { k: ['clean', 'scaling', 'tartar', 'calculus'], a: function () { return 'Scaling and Cleaning: deep tartar removal and surface stain clearing.'; } },
    { k: ['denture'], a: function () { return 'Dentures: complete or partial removable replacements for missing teeth.'; } },
    { k: ['crown', 'cap', 'bridge'], a: function () { return 'Crowns and Bridges: durable caps for weakened teeth, and bridges for missing spaces.'; } },
    { k: ['wisdom', 'extract', 'removal', 'pull', 'surgery'], a: function () { return 'Oral Surgery covers surgical extractions, including impacted wisdom teeth. Flap Surgery is periodontal treatment for advanced gum care.'; } },
    { k: ['gum', 'bleeding', 'flap', 'periodont'], a: function () { return 'For gums there is Flap Surgery (periodontal treatment for advanced gum care) and Laser Dentistry.'; } },
    { k: ['filling', 'cavity', 'decay', 'hole'], a: function () { return 'Restorations (Fillings): tooth-coloured composite fillings to repair cavities.'; } },
    { k: ['treatment', 'service', 'offer', 'do you do', 'speciality', 'specialty'], a: function () { return 'Treatments at the clinic: Dental Implants, Laser Dentistry, Smile Designing, Clear Aligners, Orthodontic Treatment, Tooth Whitening, Root Canal Treatment, Crowns and Bridges, Flap Surgery, Oral Surgery, Scaling and Cleaning, Fillings, Pediatric Dentistry and Dentures.'; } },
    { k: ['book', 'appointment', 'slot', 'visit', 'consult'], a: function () { return 'Use the booking form on this page (treatment, day, session, then your details) and it opens WhatsApp with everything filled in. Or message the clinic on ' + waLink + '.'; } },
    { k: ['phone', 'call', 'number', 'contact', 'whatsapp', 'email', 'mail'], a: function () { return 'Call or WhatsApp +91 98468 56789, or email drriyasdentalclinic@gmail.com.'; } },
    { k: ['tourist', 'tourism', 'abroad', 'airport', 'hotel', 'travel', 'foreign', 'nri'], a: function () { return 'For visitors to Kochi the clinic offers pick-up and drop from your hotel or the airport at appointment time, a customised treatment plan, a dedicated care coordinator and structured aftercare.'; } },
    { k: ['since', 'established', 'old', 'year', 'experience', 'started'], a: function () { return 'The clinic was established in August 2016.'; } },
    { k: ['doctor', 'dentist', 'riyas', 'who'], a: function () { return 'The clinic is led by Dr. Riyas, whose name it carries. The front desk will confirm who sees you for your treatment.'; } },
    { k: ['hello', 'hi', 'hey', 'namaste', 'good morning', 'good evening'], a: function () { return 'Hello! Ask me about timings, location, treatments or booking.'; } }
  ];
  function answer(q) {
    var s = ' ' + q.toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' ';
    for (var i = 0; i < RULES.length; i++) {
      for (var j = 0; j < RULES[i].k.length; j++) {
        var k = RULES[i].k[j];
        if (k.length <= 3 ? new RegExp('\\b' + k + '\\b').test(s) : s.indexOf(k) > -1) return RULES[i].a();
      }
    }
    return FALLBACK;
  }
  function addMsg(html, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (who === 'user') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    if (!reduce && m.animate) m.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE });
    return m;
  }
  function ask(q) {
    q = (q || '').trim(); if (!q) return;
    addMsg(q, 'user');
    var typing = addMsg('Typing', 'bot'); typing.classList.add('msg--typing');
    setTimeout(function () { typing.remove(); addMsg(answer(q), 'bot'); }, reduce ? 50 : 520);
  }
  function setChat(open) {
    cpanel.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      if (!log.children.length) addMsg('Hello! I am the front desk assistant for the Edappally clinic. Ask about timings, location, treatments or booking.', 'bot');
      setTimeout(function () { cin.focus({ preventScroll: true }); }, 30);
    } else fab.focus({ preventScroll: true });
  }
  if (chat) {
    chat.hidden = false;
    fab.addEventListener('click', function () { setChat(cpanel.hidden); });
    $('#chat-x').addEventListener('click', function () { setChat(false); });
    cform.addEventListener('submit', function (e) { e.preventDefault(); ask(cin.value); cin.value = ''; });
    $$('[data-q]', chat).forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
    $$('[data-chat-open]').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { setChat(true); }); });
    // keep the bubble out of the way while the hero and its visit card are on screen
    var heroEl = $('.hero');
    if (heroEl && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { chat.classList.toggle('is-tucked', en[0].isIntersecting && cpanel.hidden); }, { threshold: 0 }).observe(heroEl);
    }
  }

  /* ---------- Esc closes whatever is open, at any moment ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (sheet && !sheet.hidden) { closeSheet(); return; }
    if (cpanel && !cpanel.hidden) { setChat(false); return; }
    if (nav && nav.classList.contains('is-open')) { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });
})();
