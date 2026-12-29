/* Antara Dentistry · concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';
  var WA = '918590602344';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  /* ---------- Time in Kolkata ---------- */
  function istNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return { day: SHORT.indexOf(o.weekday), mins: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10), y: +o.year, m: +o.month, d: +o.day };
    } catch (e) {
      var n = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
      return { day: n.getDay(), mins: n.getHours() * 60 + n.getMinutes(), y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
    }
  }
  var OPEN = 600, CLOSE = 1140; // 10:00 to 19:00, Monday to Saturday
  function status() {
    var t = istNow();
    if (t.day >= 1 && t.day <= 6) {
      if (t.mins >= OPEN && t.mins < CLOSE) return { open: true, text: 'Open now · until 7 PM' };
      if (t.mins < OPEN) return { open: false, text: 'Closed · opens today 10 AM' };
      if (t.day === 6) return { open: false, text: 'Closed · Sunday by appointment, Mon 10 AM' };
      return { open: false, text: 'Closed · opens tomorrow 10 AM' };
    }
    return { open: false, text: 'Sunday by appointment · opens Mon 10 AM' };
  }
  function paintStatus() {
    var s = status();
    $$('[data-open-badge]').forEach(function (b) {
      b.classList.toggle('is-open', s.open);
      b.classList.toggle('is-closed', !s.open);
      b.querySelector('span').textContent = s.text;
    });
    var today = istNow().day;
    $$('[data-hours] li').forEach(function (li) { li.classList.toggle('is-today', +li.getAttribute('data-day') === today); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Header shadow ---------- */
  var header = $('.site-header');
  var heroEl = $('.hero');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); document.body.classList.toggle('past-hero', heroEl.getBoundingClientRect().bottom < window.innerHeight * 0.4); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Founder switch ---------- */
  $$('.doc-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var who = chip.getAttribute('data-doc');
      $$('.doc-chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $$('[data-doc-pic]').forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-doc-pic') === who); });
      $$('[data-doc-panel]').forEach(function (p) {
        var on = p.getAttribute('data-doc-panel') === who;
        p.classList.toggle('is-on', on); p.hidden = !on;
        if (on && !reduce && p.animate) p.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,.8,.24,1)' });
      });
    });
  });

  /* ---------- Reveal on scroll (JS-only hiding, safety net at 2.6 s) ---------- */
  var EASE = 'cubic-bezier(.22,.8,.24,1)';
  function reveal(el, delay) {
    if (el.__shown) return; el.__shown = true;
    el.style.opacity = '';
    if (reduce || !el.animate) return;
    el.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay: delay || 0, easing: EASE, fill: 'backwards' });
  }
  var groups = [];
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = $$('.sec-head, .ribbon-row > p, .story-copy, .story-photo, .founder, .spec, .gallery > *, .visit-copy, .hours-card');
    var tileEls = $$('.tile');
    var vh = window.innerHeight;
    var pending = [];
    targets.concat(tileEls).forEach(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.92) { el.style.opacity = '0'; pending.push(el); }
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        if (en.target.hasAttribute('data-tiles')) {
          // tiles rise one by one, 260 ms apart
          $$('.tile:not([hidden])', en.target).forEach(function (t, i) { reveal(t, i * 260); });
          $$('.tile[hidden]', en.target).forEach(function (t) { t.style.opacity = ''; t.__shown = true; });
        } else { reveal(en.target, 0); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    pending.forEach(function (el) { if (!el.classList.contains('tile')) io.observe(el); });
    io.observe($('[data-tiles]'));
    // Safety net: anything still hidden that sits in or above the viewport is forced visible.
    var net = function () {
      pending.forEach(function (el) { if (!el.__shown && el.getBoundingClientRect().top < window.innerHeight) reveal(el, 0); });
    };
    setTimeout(net, 2600);
    window.addEventListener('scroll', function () { clearTimeout(net.t); net.t = setTimeout(net, 2600); }, { passive: true });
  }

  /* ---------- Treatment filter chips ---------- */
  $$('[data-chips] .chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('[data-chips] .chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      $$('.tile').forEach(function (t) {
        var on = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !on;
        if (on) {
          t.style.opacity = ''; t.__shown = true;
          if (!reduce && t.animate) t.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: shown * 90, easing: EASE, fill: 'backwards' });
          shown++;
        }
      });
    });
  });

  /* ---------- Treatment side sheet ---------- */
  var sheet = $('[data-sheet]'), backdrop = $('[data-sheet-backdrop]'), lastFocus = null, closeTimer = null;
  var TREAT_MAP = { checkup: 'A check up and cleaning', diagnostic: 'A check up and cleaning', xray: 'A check up and cleaning', gums: 'Gum treatment', rootcanal: 'Root canal treatment', laser: 'Not sure yet, I would like advice', implants: 'Tooth replacement or implants', surgery: 'An extraction or oral surgery', ortho: 'Braces or clear aligners', cosmetic: 'Cosmetic dentistry or whitening', children: "Children's dentistry" };
  function openSheet(tile) {
    clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    var title = $('h3', tile).textContent, lede = $('.tile-btn p', tile).textContent;
    $('[data-sheet-num]').textContent = 'Treatment ' + $('.tile-num', tile).textContent + ' of 11';
    $('[data-sheet-title]').textContent = title;
    $('[data-sheet-lede]').textContent = lede;
    $('[data-sheet-body]').innerHTML = $('.tile-more', tile).innerHTML;
    $('[data-sheet-wa]').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Antara Dentistry, I would like to know more about ' + title.toLowerCase() + '.');
    $('[data-sheet-book]').setAttribute('data-treat', TREAT_MAP[tile.getAttribute('data-id')] || '');
    sheet.hidden = false; backdrop.hidden = false;
    document.body.classList.add('sheet-open');
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('is-on'); backdrop.classList.add('is-on'); }); });
    $('[data-sheet-close]').focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('is-on'); backdrop.classList.remove('is-on');
    document.body.classList.remove('sheet-open');
    closeTimer = setTimeout(function () { sheet.hidden = true; backdrop.hidden = true; }, reduce ? 0 : 460);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.tile-btn').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.closest('.tile')); }); });
  $('[data-sheet-close]').addEventListener('click', closeSheet);
  backdrop.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); closeChat(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('a[href], button', sheet); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('[data-sheet-book]').addEventListener('click', function () {
    var v = this.getAttribute('data-treat');
    closeSheet();
    if (v) { var r = $('input[name="treat"][value="' + v.replace(/"/g, '\\"') + '"]'); if (r) { r.checked = true; } }
    goStep(1);
  });

  /* ---------- Booking widget (3 steps, sends nothing) ---------- */
  var form = $('[data-booker]'), step = 1;
  var fName = form.elements.namedItem('name'), fPhone = form.elements.namedItem('phone');
  var dayRow = $('[data-days]');
  (function buildDays() {
    var t = istNow();
    var base = new Date(Date.UTC(t.y, t.m - 1, t.d));
    var html = '', count = 0, i = 0;
    while (count < 8 && i < 14) {
      var d = new Date(base.getTime() + i * 86400000);
      var dow = d.getUTCDay();
      var todayClosed = i === 0 && (t.mins >= CLOSE - 60 || dow === 0);
      if (!todayClosed) {
        var label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : SHORT[dow];
        var val = DAYS[dow] + ' ' + d.getUTCDate() + ' ' + d.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }) + (dow === 0 ? ' (Sunday, by appointment)' : '');
        html += '<label><input type="radio" name="day" value="' + val + '"' + (count === 0 ? ' checked' : '') + '><span><b>' + d.getUTCDate() + '</b>' + (dow === 0 ? 'Sun appt' : label) + '</span></label>';
        count++;
      }
      i++;
    }
    dayRow.innerHTML = html;
  })();
  var steps = $$('.bstep', form), dots = $$('.book-steps li');
  function val(n) { var el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ''; }
  function message() {
    var name = fName.value.trim(), phone = fPhone.value.trim();
    return 'Hello Antara Dentistry, I would like to book an appointment.\n' +
      'For: ' + val('treat') + '\n' +
      'Day: ' + val('day') + ', ' + val('session') + '\n' +
      'Name: ' + (name || '-') + '\n' + 'Phone: ' + (phone || '-');
  }
  function refreshLink() {
    $('[data-wa]', form).href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(message());
    $('[data-summary]', form).textContent = 'You are asking for ' + val('treat').toLowerCase() + ' on ' + val('day') + ', ' + val('session') + '.';
  }
  function goStep(n) {
    step = Math.max(1, Math.min(3, n));
    steps.forEach(function (s, i) {
      var on = i === step - 1; s.classList.toggle('is-on', on);
      if (on && !reduce && s.animate) s.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    });
    dots.forEach(function (d, i) { d.classList.toggle('is-on', i === step - 1); d.classList.toggle('is-done', i < step - 1); });
    form.classList.toggle('at-first', step === 1);
    form.classList.toggle('at-last', step === 3);
    refreshLink();
  }
  $('[data-next]', form).addEventListener('click', function () { goStep(step + 1); });
  $('[data-back]', form).addEventListener('click', function () { goStep(step - 1); });
  form.addEventListener('change', refreshLink);
  form.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('is-bad'); refreshLink(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('[data-wa]', form).addEventListener('click', function (e) {
    var ok = true;
    var nm = fName, ph = fPhone;
    if (!nm.value.trim()) { nm.classList.add('is-bad'); ok = false; }
    if (!/^(\+?91)?[6-9]\d{9}$/.test(ph.value.replace(/[\s-]/g, ''))) { ph.classList.add('is-bad'); ok = false; }
    if (!ok) { e.preventDefault(); $('[data-summary]', form).textContent = 'Please add your name and a 10 digit mobile number first.'; (nm.value.trim() ? ph : nm).focus(); return; }
    refreshLink();
  });
  goStep(1);

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('[data-chat]'), launch = $('[data-chat-open]'), log = $('[data-chat-log]'), greeted = false;
  var waLink = '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
  var FALLBACK = "I'll pass this to the front desk, or tap " + waLink + '.';
  function hoursLine() { return 'Monday to Saturday, 10:00 AM to 7:00 PM. Sunday is by appointment only.'; }
  var RULES = [
    { k: ['open now', 'open today', 'are you open', 'closed'], a: function () { return 'Right now: ' + status().text + '. ' + hoursLine(); } },
    { k: ['timing', 'hour', 'time', 'when', 'sunday', 'saturday'], a: hoursLine },
    { k: ['where', 'address', 'location', 'direction', 'map', 'reach'], a: function () { return 'We are near SNES Euro Kids School, Thiruthiyad, Calicut City, Kerala 673004. <a href="https://www.google.com/maps/search/?api=1&query=Antara%20Dentistry%20Thiruthiyad%20Kozhikode" target="_blank" rel="noopener">Open in Google Maps</a>.'; } },
    { k: ['doctor', 'dentist', 'who', 'team', 'specialist'], a: function () { return 'Antara was founded by Dr. Anjana Krishnakumar, MDS (Periodontist) and Dr. Rahul Ravindran, MDS (Prosthodontist and Oral Implantologist). The team also includes Dr. Joseph Johnny, Dr. Sherin C Jose, Dr. Harshit Atul Kumar and Dr. Thejus G.'; } },
    { k: ['implant', 'denture', 'crown', 'bridge', 'missing'], a: function () { return 'Yes. Tooth replacement includes dental implants, dentures, crowns and bridges, and inlays and onlays. Dr. Rahul Ravindran is a Prosthodontist and Oral Implantologist.'; } },
    { k: ['child', 'kid', 'son', 'daughter', 'baby'], a: function () { return 'Yes. Children\'s dentistry covers preventive care, fillings and space maintainers, and behaviour management to make visits more comfortable for children.'; } },
    { k: ['gum', 'bleed', 'periodont', 'scaling', 'cleaning'], a: function () { return 'Gum care includes scaling and root planing, antibiotics when needed, gum surgery for advanced cases, and maintenance visits. Dr. Anjana Krishnakumar is a Periodontist.'; } },
    { k: ['root canal', 'rct', 'pulp'], a: function () { return 'Yes. Endodontic care covers root canal treatment, pulp capping, retreatment and endodontic surgery.'; } },
    { k: ['brace', 'aligner', 'straight', 'ortho', 'retainer'], a: function () { return 'Yes. Orthodontics covers metal, ceramic or lingual braces, clear aligners, retainers and palatal expanders.'; } },
    { k: ['whiten', 'cosmetic', 'smile', 'filling'], a: function () { return 'Cosmetic care includes teeth whitening, tooth coloured fillings and bonded composite fillings.'; } },
    { k: ['laser'], a: function () { return 'Yes. Lasers are used for hard tissue or soft tissue procedures. Dr. Anjana Krishnakumar is certified in Laser Dentistry.'; } },
    { k: ['extract', 'wisdom', 'remove', 'surgery'], a: function () { return 'Yes. Extractions include wisdom teeth, alongside soft tissue surgery and bone grafting. Dr. Thejus G is an Oral and Maxillofacial Surgeon.'; } },
    { k: ['x ray', 'xray', 'x-ray', 'radiograph', 'cancer', 'screening'], a: function () { return 'The clinic offers dental X rays with proper protection, plus oral cancer screening. Dr. Joseph Johnny is an MDS in Oral Medicine & Radiology.'; } },
    { k: ['book', 'appointment', 'slot'], a: function () { return 'You can plan your visit in the booking card at the top of this page, or message us on ' + waLink + ' at +91 85906 02344.'; } },
    { k: ['phone', 'call', 'number', 'contact', 'email', 'whatsapp'], a: function () { return 'Call <a href="tel:+919497646895">+91 94976 46895</a> or <a href="tel:+919809514431">+91 98095 14431</a>, WhatsApp +91 85906 02344, or email antaradentistry@gmail.com.'; } },
    { k: ['antara', 'name', 'mean'], a: function () { return '"Antara" is a Sanskrit word that means "within" or "internal".'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    if (/cost|price|fee|charge|how much|rate|insurance|emi|discount/.test(s)) return FALLBACK;
    for (var i = 0; i < RULES.length; i++) {
      for (var j = 0; j < RULES[i].k.length; j++) if (s.indexOf(RULES[i].k[j]) > -1) return RULES[i].a();
    }
    return FALLBACK;
  }
  function say(html, who) {
    var m = document.createElement('div');
    m.className = 'msg ' + who;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
    if (!reduce && m.animate) m.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE });
  }
  function ask(q) {
    if (!q.trim()) return;
    say(q, 'me');
    var a = answer(q);
    setTimeout(function () { say(a, 'bot'); }, reduce ? 0 : 380);
  }
  function openChat() {
    chat.hidden = false; launch.setAttribute('aria-expanded', 'true'); $('[data-concierge]').classList.add('is-open');
    if (!greeted) { greeted = true; say('Hello, welcome to Antara Dentistry. Ask me about timings, treatments, doctors or directions.', 'bot'); }
    if (!reduce && chat.animate) chat.animate([{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE });
    setTimeout(function () { $('#chat-input').focus({ preventScroll: true }); }, 50);
  }
  function closeChat() { if (chat.hidden) return; chat.hidden = true; launch.setAttribute('aria-expanded', 'false'); $('[data-concierge]').classList.remove('is-open'); }
  launch.addEventListener('click', function () { chat.hidden ? openChat() : closeChat(); });
  $('[data-chat-close]').addEventListener('click', closeChat);
  $$('[data-chat-quick] button').forEach(function (b) { b.addEventListener('click', function () { ask(b.textContent); }); });
  $('[data-chat-form]').addEventListener('submit', function (e) { e.preventDefault(); var inp = $('#chat-input'); ask(inp.value); inp.value = ''; });

  /* ---------- Hero entrance ---------- */
  if (!reduce && document.body.animate) {
    [$('.hero-head'), $('.stage'), $('.book-card')].forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 140, easing: EASE, fill: 'backwards' });
    });
  }
})();
