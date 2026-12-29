/* Mother Dental Hospital, Edappally: concept preview by Tayhami Labs.
   Vanilla JS, no network. Everything here only enhances content that is already in the HTML. */
(function () {
  'use strict';

  var WA = '919946752222';
  var TEL = '+919946752222';
  var TEL_SHOW = '+91 99467 52222';
  var OPEN_H = 10, CLOSE_H = 19; // Monday to Sunday, 10 AM to 7 PM (Asia/Kolkata)
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- banner height -> CSS var ---------- */
  var bar = $('.preview-bar');
  function setBH() { document.documentElement.style.setProperty('--bh', bar.offsetHeight + 'px'); }
  setBH();
  window.addEventListener('resize', setBH);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setBH);

  /* ---------- sticky header shadow ---------- */
  var head = $('.site-head');
  function onScroll() { head.classList.toggle('is-stuck', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Kolkata time + open badge ---------- */
  function ist() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    var h = parseInt(o.hour, 10) % 24, m = parseInt(o.minute, 10);
    return { day: wd, mins: h * 60 + m, y: +o.year, mo: +o.month - 1, d: +o.day };
  }
  function status() {
    var t = ist();
    if (t.mins >= OPEN_H * 60 && t.mins < CLOSE_H * 60) return { open: true, text: 'Open now · until 7 PM' };
    if (t.mins < OPEN_H * 60) return { open: false, text: 'Closed now · opens 10 AM today' };
    return { open: false, text: 'Closed now · opens 10 AM tomorrow' };
  }
  function paintStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.textContent = s.text;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* today's row in the hours table */
  var today = ist();
  $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === today.day); });

  /* ---------- scroll reveals (no opacity baked into CSS; JS hides only what is below the first screen) ---------- */
  var revealEls = $$('.reveal');
  var tiles = $$('.tile');
  function reveal(el, delay) {
    if (!el.classList.contains('pre')) return;
    el.style.transitionDelay = (delay || 0) + 'ms';
    el.classList.remove('pre');
    setTimeout(function () { el.style.transitionDelay = ''; }, (delay || 0) + 900);
  }
  if (!reduced && 'IntersectionObserver' in window) {
    var vh = window.innerHeight;
    revealEls.concat(tiles).forEach(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.92) el.classList.add('pre');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        reveal(e.target, 0);
        // safety net: force the final state 2.6 s after it was triggered
        setTimeout(function () { e.target.classList.remove('pre'); }, 2600);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    revealEls.forEach(function (el) { if (el.classList.contains('pre')) io.observe(el); });

    // treatment tiles rise one by one (260 ms stagger) when the grid scrolls in
    var grid = $('#tiles');
    var tio = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      tio.disconnect();
      var visible = tiles.filter(function (t) { return !t.hidden; });
      visible.forEach(function (t, i) { reveal(t, i * 260); });
      setTimeout(function () { tiles.forEach(function (t) { t.classList.remove('pre'); }); }, visible.length * 260 + 2600);
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
    tio.observe(grid);
    // fallback: anything still hidden that is already above the fold after scrolling stops
    var st;
    window.addEventListener('scroll', function () {
      clearTimeout(st);
      st = setTimeout(function () {
        $$('.pre').forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 0.9) reveal(el, 0); });
      }, 400);
    }, { passive: true });
  }
  window.addEventListener('beforeprint', function () { $$('.pre').forEach(function (el) { el.classList.remove('pre'); }); });

  /* ---------- treatment filter ---------- */
  var chips = $$('.chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $('#tiles').classList.toggle('is-filtered', f !== 'all');
      var n = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) {
          t.classList.remove('pre');
          if (!reduced && t.animate) t.animate([{ transform: 'translateY(14px)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: n * 70, easing: 'cubic-bezier(.2,.7,.2,1)' });
          n++;
        }
      });
    });
  });

  /* ---------- side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet);
  var sTitle = $('#sheet-title'), sCat = $('#sheet-cat'), sBody = $('#sheet-body'), sDocs = $('#sheet-docs'), sWa = $('#sheet-wa'), sBook = $('#sheet-book');
  var lastFocus = null, currentTx = null;
  function openSheet(tile) {
    lastFocus = document.activeElement;
    var t = $('.tile__t', tile).textContent;
    currentTx = tile;
    sTitle.textContent = t;
    sCat.textContent = $('.tile__cat', tile).textContent;
    var more = $('.tile__more', tile);
    sBody.innerHTML = '';
    $$('p:not(.tile__who), ul', more).forEach(function (n) { sBody.appendChild(n.cloneNode(true)); });
    var who = $('.tile__who', more);
    sDocs.textContent = who ? who.textContent : '';
    sDocs.hidden = !who;
    sWa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Mother Dental Hospital Edappally, I have a question about ' + t + '.');
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    panel.scrollTop = 0;
    setTimeout(function () { $('.sheet__close', sheet).focus(); }, 30);
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  tiles.forEach(function (tile) { $('.tile__btn', tile).addEventListener('click', function () { openSheet(tile); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); closeChat(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  var TX_VALUE = { orthodontic: 'Orthodontic treatment', aligners: 'Clear aligners', endodontic: 'Root canal treatment', fixed: 'Fixed restorative treatment', implants: 'Dental implants', fullmouth: 'Full mouth rehabilitation', perio: 'Periodontic treatment', surgery: 'Oral and maxillofacial surgery', cosmetic: 'Cosmetic treatment', smile: 'Smile designing', general: 'General dentistry', kids: "Children's dentistry", radiology: 'Oral medicine and radiology' };
  sBook.addEventListener('click', function () {
    var id = currentTx && currentTx.getAttribute('data-id');
    var inp = $('input[name="treatment"][value="' + (TX_VALUE[id] || '').replace(/"/g, '\\"') + '"]');
    if (inp) inp.checked = true;
    closeSheet();
    goStep(2);
    $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- booking widget (sends nothing) ---------- */
  var form = $('#booker');
  var steps = $$('.step', form), dots = $$('.booker__steps li', form);
  var cur = 1;
  function goStep(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    dots.forEach(function (d) { d.classList.toggle('is-on', +d.getAttribute('data-dot') <= n); });
    if (n === 3) buildLink();
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.min(3, cur + 1)); var l = $('.step.is-active legend', form); if (l) { l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true }); } }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.max(1, cur - 1)); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  // next 14 days; today only if there is still time before closing
  var daysBox = $('#days');
  (function buildDays() {
    var t = ist();
    var base = new Date(Date.UTC(t.y, t.mo, t.d));
    var start = t.mins < CLOSE_H * 60 - 60 ? 0 : 1;
    var html = '';
    for (var i = start; i < start + 14; i++) {
      var d = new Date(base.getTime() + i * 86400000);
      var name = DAYS[d.getUTCDay()];
      var label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : name.slice(0, 3);
      var value = name + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
      html += '<label class="day"><input type="radio" name="day" value="' + value + '"' + (i === start ? ' checked' : '') + '><span>' + label + '<b>' + d.getUTCDate() + '</b>' + MONTHS[d.getUTCMonth()] + '</span></label>';
    }
    daysBox.insertAdjacentHTML('beforeend', html);
  })();

  function val(name) { var i = $('input[name="' + name + '"]:checked', form); return i ? i.value : ''; }
  function buildLink() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var lines = ['Hello Mother Dental Hospital Edappally, I would like to book a visit.', 'Treatment: ' + val('treatment'), 'Day: ' + val('day'), 'Session: ' + val('session')];
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    $('#wa-go').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    $('#summary').innerHTML = '<strong>' + esc(val('treatment')) + '</strong><br>' + esc(val('day')) + ', ' + esc(val('session')) + (name ? '<br>For ' + esc(name) : '') + (phone ? ', ' + esc(phone) : '');
  }
  form.addEventListener('input', function () { if (cur === 3) buildLink(); });
  form.addEventListener('change', function () { if (cur === 3) buildLink(); });

  /* ---------- AI receptionist demo (scripted, no network) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), cin = $('#chat-in');
  var greeted = false;
  function add(text, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (who === 'bot') m.innerHTML = text; else m.textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function openChat() {
    cpanel.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (!greeted) { greeted = true; add('Hello! I can help with timings, location, treatments and doctors at Mother Dental Hospital, Edappally. What would you like to know?', 'bot'); }
    setTimeout(function () { cin.focus(); }, 50);
  }
  function closeChat() { if (cpanel.hidden) return; cpanel.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
  fab.addEventListener('click', function () { if (cpanel.hidden) openChat(); else closeChat(); });
  $('#chat-x').addEventListener('click', closeChat);

  var waLink = '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
  var telLink = '<a href="tel:' + TEL + '">' + TEL_SHOW + '</a>';
  var RULES = [
    { k: /(emergenc|severe|swell|bleeding a lot|accident|urgent)/, a: function () { return 'For anything urgent, please call the clinic directly on ' + telLink + '.'; } },
    { k: /(time|timing|hour|open|close|when.*(come|visit)|sunday|today)/, a: function () { var s = status(); return 'We are open every day, Monday to Sunday, 10 AM to 7 PM. Right now: ' + s.text.replace(' · ', ', ') + '.'; } },
    { k: /(where|address|location|locat|direction|map|lulu|reach)/, a: function () { return 'We are on the Ground Floor, RAK Tower, opposite Lulu Mall, Edappally, Ernakulam 682024. <a href="https://www.google.com/maps/search/?api=1&query=Mother%20Dental%20Hospital%20RAK%20Tower%20Opp%20Lulu%20Mall%20Edappally%20Kochi" target="_blank" rel="noopener">Open in Google Maps</a>.'; } },
    { k: /(book|appointment|slot|reserve)/, a: function () { return 'You can pick a treatment, day and session in the <a href="#book">booking section</a>; it prepares a WhatsApp message for you. Or message us directly on ' + waLink + '.'; } },
    { k: /(phone|call|number|contact|whatsapp|email|mail)/, a: function () { return 'Call or WhatsApp the Edappally branch on ' + telLink + '. Email: <a href="mailto:info@motherdentalhospital.in">info@motherdentalhospital.in</a>.'; } },
    { k: /(orthodont|brace|aligner|invisalign|spark|straight|crooked)/, a: function () { return 'We offer braces and retainers, and clear aligners including Invisalign and Spark Clear Aligners. Our orthodontists are Dr Vimal Mary Varghese and Dr Divya Chandrasekaran (BDS, MDS).'; } },
    { k: /(root canal|endodont|nerve|toothache|tooth pain)/, a: function () { return 'Root canal treatment is done by our endodontists, Dr Ganesh and Dr Silna (BDS, MDS). It is usually done in 1 or 2 visits. If you are in pain now, call ' + telLink + '.'; } },
    { k: /(gum|periodont|bleed|bad breath|cleaning|scaling)/, a: function () { return 'For gum care, Dr Sreelakshmi (BDS, MDS) is our periodontist. We also offer advanced teeth cleaning as part of general dentistry.'; } },
    { k: /(child|kid|baby|pedo|paedo|son|daughter)/, a: function () { return 'Dr Shemnidha Saleem (BDS, MDS) is our paedodontist, and sees children for check-ups, exams and treatment.'; } },
    { k: /(implant|missing tooth|missing teeth|replace)/, a: function () { return 'We offer dental implants from a single tooth to full mouth implants, starting with a full mouth check-up and digital scanning.'; } },
    { k: /(whiten|veneer|cosmetic|smile design|hollywood|yellow|stain)/, a: function () { return 'Cosmetic options include Philips Zoom teeth whitening, porcelain veneers and Digital Smile Design.'; } },
    { k: /(wisdom|extract|surgery|jaw)/, a: function () { return 'Our oral and maxillofacial surgery team handles wisdom tooth extraction, dental implants, corrective jaw surgery and facial trauma reconstruction.'; } },
    { k: /(crown|bridge|zirconia|filling|broken|chipped)/, a: function () { return 'We do fixed restorations such as crowns (including zirconia crowns) and bridges, matched to your natural teeth.'; } },
    { k: /(x-?ray|cbct|scan)/, a: function () { return 'We use digital scanning, digital X-rays and CBCT for diagnosis and planning.'; } },
    { k: /(doctor|dentist|specialist|team|who)/, a: function () { return 'Our specialists include orthodontists Dr Vimal Mary Varghese and Dr Divya Chandrasekaran, periodontist Dr Sreelakshmi, endodontists Dr Ganesh and Dr Silna, and paedodontist Dr Shemnidha Saleem. Please call to confirm who is consulting at Edappally on your day.'; } },
    { k: /(treatment|service|offer|do you do)/, a: function () { return 'Orthodontics and clear aligners, root canal treatment, crowns and bridges, dental implants, full mouth rehabilitation, gum care, oral surgery, cosmetic treatment, smile designing, general dentistry, children’s dentistry, and digital X-rays and CBCT. <a href="#treatments">See all treatments</a>.'; } },
    { k: /(cost|price|fee|charge|expens|emi|how much|rate)/, a: function () { return 'Before any treatment, our team gives you the complete plan with the cost and timeline. For a specific fee, I’ll pass this to the front desk, or tap ' + waLink + ' to ask them directly.'; } },
    { k: /^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/, a: function () { return 'Hello! Ask me about timings, location, treatments or doctors.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return 'I’ll pass this to the front desk, or tap ' + waLink + ' to ask them directly.';
  }
  function ask(q) {
    q = (q || '').trim(); if (!q) return;
    add(q, 'me');
    var typing = add('Typing…', 'bot'); typing.classList.add('msg--typing');
    setTimeout(function () { typing.classList.remove('msg--typing'); typing.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, reduced ? 50 : 650);
  }
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(cin.value); cin.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  log.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a) closeChat(); });

  // tuck the bubble away while the booking form is on screen on small screens
  if ('IntersectionObserver' in window) {
    var bio = new IntersectionObserver(function (en) {
      var small = window.innerWidth <= 760;
      chat.classList.toggle('is-tucked', small && en[0].isIntersecting && cpanel.hidden);
    }, { threshold: 0.25 });
    bio.observe($('.booker'));
  }
})();
