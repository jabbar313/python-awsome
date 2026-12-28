/* Eira Dental Clinic, concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';
  var WA = '918971405648';
  var TEL = '+918971405648';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EASE = 'cubic-bezier(.2,.7,.2,1)';

  /* ---------- banner height + sticky header ---------- */
  var bannerWrap = $('.banner-wrap');
  function setBh() { document.documentElement.style.setProperty('--bh', bannerWrap.offsetHeight + 'px'); }
  setBh();
  window.addEventListener('resize', setBh);
  if ('ResizeObserver' in window) new ResizeObserver(setBh).observe(bannerWrap);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setBh);
  var head = $('.site-head');
  function onScroll() { head.classList.toggle('is-stuck', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- clinic hours (Asia/Kolkata) ---------- */
  // Monday to Saturday 10:00 AM to 12:30 PM and 3:00 PM to 8:00 PM; Sunday closed.
  var SESSIONS = [[600, 750], [900, 1200]];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function istNow() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var y = +o.year, mo = +o.month - 1, d = +o.day, h = +o.hour % 24, mi = +o.minute;
    var dow = new Date(Date.UTC(y, mo, d)).getUTCDay();
    return { y: y, mo: mo, d: d, dow: dow, min: h * 60 + mi };
  }
  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM';
    var hh = h % 12 || 12;
    return hh + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }
  function status() {
    var n = istNow();
    if (n.dow !== 0) {
      for (var i = 0; i < SESSIONS.length; i++) {
        var s = SESSIONS[i];
        if (n.min >= s[0] && n.min < s[1]) return { open: true, text: 'Open now, until ' + fmt(s[1]) };
        if (n.min < s[0]) return { open: false, text: 'Closed, opens ' + fmt(s[0]) + ' today' };
      }
      if (n.dow === 6) return { open: false, text: 'Closed, opens Monday ' + fmt(SESSIONS[0][0]) };
      return { open: false, text: 'Closed, opens ' + fmt(SESSIONS[0][0]) + ' tomorrow' };
    }
    return { open: false, text: 'Closed, opens ' + fmt(SESSIONS[0][0]) + ' tomorrow' };
  }
  function paintStatus() {
    var st = status();
    $$('[data-status]').forEach(function (el) {
      el.textContent = st.text;
      el.classList.toggle('is-open', st.open);
      el.classList.toggle('is-closed', !st.open);
    });
    var today = istNow().dow;
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === today); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- motion: hero intro (transform only) + scroll reveals ---------- */
  var groups = [];
  function animateIn(el, delay, dist) {
    if (reduce || !el.animate) return null;
    return el.animate([
      { opacity: 0, transform: 'translateY(' + (dist || 32) + 'px) scale(.985)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 900, delay: delay || 0, easing: EASE, fill: 'backwards' });
  }
  // safety net: whatever is still waiting 2.6 s after a group starts is shown at once
  function safety(anims) {
    anims = anims.filter(Boolean);
    if (!anims.length) return;
    groups.push(anims);
    setTimeout(function () { anims.forEach(function (a) { try { if (a.playState !== 'finished') a.finish(); } catch (e) { /* ignore */ } }); }, 2600);
  }
  if (!reduce && document.body.animate) {
    var lines = $$('.hero__title .line > span');
    var hero = lines.map(function (s, i) {
      return s.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 1000, delay: 120 + i * 140, easing: EASE, fill: 'backwards' });
    });
    var img = $('.portrait__pic img');
    if (img) hero.push(img.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 1600, easing: EASE }));
    var qb = $('.quickbook');
    if (qb) hero.push(qb.animate([{ transform: 'translateY(18px)' }, { transform: 'none' }], { duration: 900, delay: 420, easing: EASE, fill: 'backwards' }));
    safety(hero);
  }

  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      batch.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
      safety(batch.map(function (el, i) { io.unobserve(el); return animateIn(el, i * 120); }));
    }, { rootMargin: '0px 0px 6% 0px', threshold: 0.01 });
    $$('.reveal').forEach(function (el) { io.observe(el); });

    // treatment tiles: rise in one by one, ~260 ms apart
    var tio = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      batch.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
      safety(batch.map(function (el, i) { tio.unobserve(el); return animateIn(el, i * 260, 44); }));
    }, { rootMargin: '0px 0px 4% 0px', threshold: 0.01 });
    $$('.tx').forEach(function (el) { tio.observe(el); });
  }

  /* ---------- treatment filter ---------- */
  var tiles = $$('.tx');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = [];
      tiles.forEach(function (t) {
        var cats = (t.getAttribute('data-cat') || '').split(' ');
        var show = f === 'all' || cats.indexOf(f) > -1;
        t.hidden = !show;
        if (show) shown.push(t);
      });
      if (!reduce) safety(shown.map(function (t, i) { return t.animate ? t.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: i * 60, easing: EASE, fill: 'backwards' }) : null; }));
    });
  });

  /* ---------- treatment side sheet ---------- */
  var BOOK_VALUE = {
    invisalign: 'Invisalign clear aligners', braces: 'Braces', early: 'Early orthodontics for children', rootcanal: 'Root canal treatment',
    crowns: 'Crowns, bridges and veneers', implants: 'Dental implants', dentures: 'Dentures', gums: 'Gum treatment and contouring',
    extraction: 'Extractions and wisdom teeth', surgery: 'Oral and maxillofacial surgery', kids: "Children's dentistry", whitening: 'Whitening and smile makeovers'
  };
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), closeTimer = null, lastTrigger = null, currentId = null;
  function openSheet(tile, trigger) {
    clearTimeout(closeTimer);
    currentId = tile.getAttribute('data-id');
    lastTrigger = trigger || null;
    $('#sheet-num').textContent = 'Treatment ' + $('.tx__num', tile).textContent + ' of ' + tiles.length;
    $('#sheet-title').textContent = $('.tx__title', tile).textContent;
    $('#sheet-body').innerHTML = $('.tx__more', tile).innerHTML;
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    void sheet.offsetWidth;
    sheet.classList.add('is-open');
    setTimeout(function () { var c = $('.sheet__close', sheet); if (c && !sheet.hidden) c.focus({ preventScroll: true }); }, 30);
  }
  function closeSheet(returnFocus) {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () { sheet.hidden = true; }, reduce ? 0 : 420);
    if (returnFocus !== false && lastTrigger) lastTrigger.focus({ preventScroll: true });
  }
  tiles.forEach(function (tile) {
    var btn = $('.tx__open', tile);
    btn.addEventListener('click', function () { openSheet(tile, btn); });
  });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden && sheet.classList.contains('is-open')) { e.preventDefault(); closeSheet(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var v = BOOK_VALUE[currentId];
    closeSheet(false);
    preselect(v, true);
  });

  /* ---------- roadmap tabs ---------- */
  var steps = $$('.rm-step'), items = $$('.rm-item');
  function showStep(i) {
    steps.forEach(function (s, k) { var on = k === i; s.classList.toggle('is-on', on); s.setAttribute('aria-selected', on ? 'true' : 'false'); });
    items.forEach(function (it, k) { it.classList.toggle('is-on', k === i); });
    var it = items[i];
    if (it && !reduce && it.animate) it.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE });
  }
  steps.forEach(function (s, i) {
    s.addEventListener('click', function () { showStep(i); });
    s.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var n = (i + (e.key === 'ArrowRight' ? 1 : steps.length - 1)) % steps.length;
        steps[n].focus(); showStep(n);
      }
    });
  });
  showStep(0);

  /* ---------- booking widget (sends nothing) ---------- */
  var form = $('#booker');
  var stepEls = $$('.step', form), prog = $$('.booker__prog li', form);
  var state = { treatment: '', day: '', session: '', name: '', phone: '' };
  function go(n) {
    stepEls.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    prog.forEach(function (p, i) { p.classList.toggle('is-on', i < n); });
    var active = stepEls[n - 1];
    if (active && !reduce && active.animate) active.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
  }
  // 14 days from today (IST); Sundays and a finished today are disabled
  var now = istNow(), daysEl = $('#days');
  for (var i = 0; i < 14; i++) {
    var dt = new Date(Date.UTC(now.y, now.mo, now.d + i));
    var dow = dt.getUTCDay(), label = DAYS[dow] + ' ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
    var closed = dow === 0 || (i === 0 && now.min >= SESSIONS[1][1]);
    var lab = document.createElement('label');
    lab.className = 'day';
    lab.innerHTML = '<input type="radio" name="day" value="' + label + '"' + (closed ? ' disabled' : '') + '><span>' + (i === 0 ? 'Today' : DAYS[dow].slice(0, 3)) + '<b>' + dt.getUTCDate() + '</b>' + MONTHS[dt.getUTCMonth()].slice(0, 3) + '</span>';
    lab.title = closed ? label + ': closed' : label;
    daysEl.appendChild(lab);
  }
  function sessionRules() {
    var isToday = state.day && daysEl.querySelector('input:checked') === daysEl.querySelector('input');
    $$('input[name="session"]', form).forEach(function (r, k) {
      var past = isToday && now.min >= SESSIONS[k][1];
      r.disabled = past;
      if (past && r.checked) { r.checked = false; state.session = ''; }
    });
  }
  function refresh() {
    $('[data-step="1"] [data-next]', form).disabled = !state.treatment;
    $('[data-step="2"] [data-next]', form).disabled = !(state.day && state.session);
    var lines = ['Hello Eira Dental, I would like to book an appointment.'];
    if (state.treatment) lines.push('Treatment: ' + state.treatment);
    if (state.day) lines.push('Day: ' + state.day);
    if (state.session) lines.push('Session: ' + state.session);
    if (state.name) lines.push('Name: ' + state.name);
    if (state.phone) lines.push('Phone: ' + state.phone);
    $('#wa-go').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var sum = $('#summary');
    if (state.treatment) {
      sum.innerHTML = '';
      var p = document.createElement('p');
      p.innerHTML = '<strong></strong><br>';
      p.firstChild.textContent = state.treatment;
      p.appendChild(document.createTextNode([state.day, state.session].filter(Boolean).join(', ')));
      sum.appendChild(p);
    }
  }
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'treatment') state.treatment = t.value;
    if (t.name === 'day') { state.day = t.value; sessionRules(); }
    if (t.name === 'session') state.session = t.value;
    refresh();
  });
  form.addEventListener('input', function (e) {
    if (e.target.id === 'b-name') state.name = e.target.value.trim();
    if (e.target.id === 'b-phone') state.phone = e.target.value.trim();
    refresh();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () { var n = +b.closest('.step').getAttribute('data-step') + 1; go(n); if (n === 3) $('#b-name').focus({ preventScroll: true }); });
  });
  $$('[data-back]', form).forEach(function (b) {
    b.addEventListener('click', function () { go(+b.closest('.step').getAttribute('data-step') - 1); });
  });
  function preselect(value, jump) {
    var r = value && $$('input[name="treatment"]', form).filter(function (x) { return x.value === value; })[0];
    if (r) { r.checked = true; state.treatment = value; refresh(); go(2); }
    if (jump) {
      var top = $('#book').getBoundingClientRect().top + window.scrollY - (bannerWrap.offsetHeight + head.offsetHeight) + 8;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  $$('[data-quick]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); preselect(a.getAttribute('data-quick'), true); });
  });
  refresh();

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');
  var waLink = '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
  var FALLBACK = "I'll pass this to the front desk, or tap " + waLink + ' to ask them directly.';
  var HOURS = 'Eira Dental is open Monday to Saturday, 10:00 AM to 12:30 PM and 3:00 PM to 8:00 PM. Sunday closed.';
  var KB = [
    [/\bsunday\b/, function () { return 'Sunday closed. ' + HOURS + '\nRight now: ' + status().text + '.'; }],
    [/(timing|time|hour|\bopen|close|when)/, function () { return HOURS + '\nRight now: ' + status().text + '.'; }],
    [/(where|address|locat|direction|\bmap|reach|bejai)/, function () { return 'We are at #308, Third Floor, Inland Business Park, Bejai, Mangaluru 575004.\n<a href="https://www.google.com/maps/search/?api=1&query=Eira%20Dental%20Clinic%2C%20Inland%20Business%20Park%2C%20Bejai%2C%20Mangaluru" target="_blank" rel="noopener">Open in Google Maps</a>'; }],
    [/(phone|call|number|contact|e-?mail|\bmail)/, function () { return 'Call <a href="tel:' + TEL + '">+91 89714 05648</a> or email <a href="mailto:contact@eiradentalclinic.com">contact@eiradentalclinic.com</a>. You can also message us on ' + waLink + '.'; }],
    [/(fee|price|cost|charge|how much|\brate)/, function () { return "I can't quote fees here. " + FALLBACK; }],
    [/(card|payment|\bpay\b|\bupi\b|cash)/, function () { return 'Major credit and debit cards are accepted. For anything else about payment, ' + FALLBACK.charAt(0).toLowerCase() + FALLBACK.slice(1); }],
    [/(invisalign|aligner|clear brace|clincheck)/, function () { return 'Yes. Eira Dental is an Exclusive Invisalign Centre. It starts with an iTero scan (no rubber moulds) and a ClinCheck plan. Aligners take four to five weeks after ClinCheck approval and are worn 20 to 22 hours a day. Prof. Dr. Rohan Rai, Consultant Specialist Orthodontist, sees these cases.'; }],
    [/(brace|orthodon|crooked|straight|irregular|gummy)/, function () { return 'Braces options include metal, ceramic, lingual and removable braces, plus Insignia and the Damon system, as well as Invisalign. Orthodontic care is led by Prof. Dr. Rohan Rai.'; }],
    [/(child|kid|\bson\b|daughter|baby|pedo|paedo)/, function () { return "For children: Prof. Dr. Ajay Rao is the Consultant Pedodontist, and early (interceptive) orthodontics is typically between ages 7 and 10. The clinic advises starting children's treatment as early as possible."; }],
    [/(root canal|\brct\b|endo)/, function () { return 'Yes, root canal treatment is offered. The clinic\'s advice is to keep your natural tooth where possible rather than extract it.'; }],
    [/(implant|missing tooth|missing teeth)/, function () { return 'Yes, dental implants are placed with digital surgical guides made from your scan, which help make placement more accurate, safer and simpler.'; }],
    [/(gum|bleed|periodon)/, function () { return 'Gum treatment, smile corrections and gum contouring are handled by Prof. Dr. Rahul Bhandary, Consultant Periodontist.'; }],
    [/(wisdom|extract|pull out)/, function () { return 'Yes, extractions and wisdom teeth are handled here, and you get clear aftercare do\'s and don\'ts to take home.'; }],
    [/(whiten|smile makeover|veneer|cosmetic)/, function () { return 'Laser tooth whitening, smile makeovers, cosmetic fillings and digitally printed veneers are offered.'; }],
    [/(denture|false teeth)/, function () { return 'Yes. Complete dentures are made using the iTero scanner, customised to fit your mouth.'; }],
    [/(crown|bridge|\bcaps?\b)/, function () { return 'Crowns are digitally printed from an iTero scan, with no rubber moulds.'; }],
    [/(surgery|surgeon|jaw|cleft|face)/, function () { return 'Prof. Dr. Keshav Bhat (cosmetic correction of lip and face) and Prof. Dr. Hari Kishore (trauma and cancer surgeries) are the Consultant Oral & Maxillo Facial Surgeons. The clinic also undertakes correction of jaw deformities and cleft lip and palate.'; }],
    [/(scan|itero|digital|x-?ray|mould|mold|radiograph)/, function () { return 'Eira Dental is a completely digital clinic: iTero scanning instead of rubber moulds, digital radiography (X-ray), and digital prescriptions and updates.'; }],
    [/(uae|dubai|abu dhabi|gulf)/, function () { return 'Prof. Dr. Rohan Rai has been available for consultations in the UAE since 2013, at Abu Dhabi and Dubai.'; }],
    [/(doctor|dentist|\bwho\b|rohan|team|specialist|consultant)/, function () { return 'The team: Prof. Dr. Rohan Rai (founder, Consultant Orthodontist), Prof. Dr. Keshav Bhat and Prof. Dr. Hari Kishore (Oral & Maxillo Facial Surgeons), Prof. Dr. Ajay Rao (Pedodontist) and Prof. Dr. Rahul Bhandary (Periodontist).'; }],
    [/(book|appointment|slot|visit)/, function () { return 'You can pick a treatment, day and session in the <a href="#book" data-chat-book>booking form</a>; it opens WhatsApp with your details ready. Or call <a href="tel:' + TEL + '">+91 89714 05648</a>.'; }],
    [/(since|establish|founded|how old|experience|1998)/, function () { return 'Eira Dental was established in 1998 in Mangalore by Prof. Dr. Rohan Rai.'; }],
    [/(eira|name|mean)/, function () { return '"Eira" means "Goddess of Wisdom" in Sanskrit and "Snow" in Welsh.'; }],
    [/(treatment|service|offer)/, function () { return 'Treatments include Invisalign, braces, early orthodontics, root canals, crowns, bridges and veneers, implants, dentures, gum care, extractions, oral and maxillofacial surgery, children\'s dentistry, whitening and smile makeovers.'; }],
    [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, function () { return 'Hello! Ask me about timings, location, treatments or the doctors.'; }]
  ];
  function answer(q) {
    var t = q.toLowerCase();
    for (var k = 0; k < KB.length; k++) if (KB[k][0].test(t)) return KB[k][1]();
    return FALLBACK;
  }
  function addMsg(html, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function ask(q) {
    q = (q || '').trim();
    if (!q) return;
    addMsg(q, 'me');
    var typing = addMsg('typing…', 'bot');
    typing.classList.add('msg--typing');
    setTimeout(function () { typing.classList.remove('msg--typing'); typing.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, reduce ? 150 : 600);
  }
  var greeted = false;
  function toggleChat(open) {
    var o = typeof open === 'boolean' ? open : cpanel.hidden;
    cpanel.hidden = !o;
    fab.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (o && !greeted) { greeted = true; addMsg('Hello, I am the Eira Dental front desk assistant (demo). Ask me about timings, location, treatments or the doctors.', 'bot'); }
    if (o) input.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { toggleChat(); });
  $('#chat-x').addEventListener('click', function () { toggleChat(false); fab.focus(); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) {
    var a = e.target.closest('[data-chat-book]');
    if (a) { e.preventDefault(); toggleChat(false); preselect(null, true); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpanel.hidden && sheet.hidden) toggleChat(false); });
  // keep the bubble out of the way while the booking form is on screen (phones)
  if ('IntersectionObserver' in window) {
    var mq = window.matchMedia('(max-width: 760px)');
    new IntersectionObserver(function (en) {
      var on = en[0].isIntersecting && mq.matches && cpanel.hidden;
      chat.classList.toggle('is-tucked', on);
    }, { threshold: 0.25 }).observe($('.booker-shell'));
  }
})();
