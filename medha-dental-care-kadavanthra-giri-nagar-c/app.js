/* Medha Dental Care concept preview, vanilla JS, no network calls.
   Everything here is progressive: with JS off the page is fully readable (see index.html). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var PHONE = '918301079384';
  var WA = 'https://wa.me/' + PHONE;

  /* WAAPI helper: the hidden state only exists inside the animation (fill: backwards), never in CSS.
     Safety net: any animation still unfinished 2.6 s after it should have ended is forced to its end. */
  function anim(el, frames, opts) {
    if (!el || !el.animate || reduced) return null;
    var a = el.animate(frames, opts);
    setTimeout(function () { try { if (a.playState !== 'finished') a.finish(); } catch (e) { /* ignore */ } }, (opts.delay || 0) + opts.duration + 2600);
    return a;
  }

  /* ---------- banner height -> --bh (the banner wraps to 2-3 lines on phones) ---------- */
  var bar = $('.preview-bar');
  var setBh = function () { document.documentElement.style.setProperty('--bh', bar.offsetHeight + 'px'); };
  setBh();
  if ('ResizeObserver' in window) new ResizeObserver(setBh).observe(bar); else window.addEventListener('resize', setBh);

  /* ---------- header condense ---------- */
  var header = $('.site-header');
  var onScroll = function () { header.classList.toggle('is-condensed', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Open now / Closed badge (Asia/Kolkata, Mon to Sat 9:30 AM to 7 PM, Sunday closed) ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var OPEN = 9 * 60 + 30, CLOSE = 19 * 60;
  function kolkataNow() {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { day: wd, mins: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10), y: +o.year, m: +o.month, d: +o.day };
  }
  function statusText(n) {
    var openDay = n.day >= 1 && n.day <= 6;
    if (openDay && n.mins >= OPEN && n.mins < CLOSE) return { open: true, t: 'Open now, until 7 PM' };
    if (openDay && n.mins < OPEN) return { open: false, t: 'Closed now, opens 9:30 AM today' };
    if (n.day === 6 || n.day === 0) return { open: false, t: n.day === 0 ? 'Closed now, opens 9:30 AM tomorrow' : 'Closed now, opens Monday 9:30 AM' };
    return { open: false, t: 'Closed now, opens 9:30 AM tomorrow' };
  }
  function paintStatus() {
    var n = kolkataNow(), s = statusText(n);
    var narrow = window.matchMedia('(max-width: 700px)').matches;
    $$('[data-status]').forEach(function (el) {
      el.textContent = narrow && el.hasAttribute('data-short') ? (s.open ? 'Open now' : 'Closed now') : s.t;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === n.day); });
    return s;
  }
  paintStatus();
  setInterval(paintStatus, 60000);
  window.matchMedia('(max-width: 700px)').addEventListener('change', paintStatus);

  /* ---------- hero intro ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(22px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 60 + i * 140, easing: EASE, fill: 'backwards' });
  });
  var heroBits = $$('.plate__eyebrow, .plate__name, .plate__creds, .plate__lead, .plate__ctas');
  heroBits.forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 260 + i * 110, easing: EASE, fill: 'backwards' });
  });

  /* ---------- scroll reveals (only for what starts below the fold, so nothing on screen blinks) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: Math.min(sib, 5) * 80, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    /* Treatment tiles rise in one by one, slowly (~260 ms stagger), once each. */
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        anim(en.target, [{ opacity: 0, transform: 'translateY(44px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: i * 260, easing: EASE, fill: 'backwards' });
        tileIo.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    $$('.tx').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- doctor timeline line follows the scroll ---------- */
  var path = $('#path');
  if (path && !reduced) {
    var pathRaf = 0;
    var paintPath = function () {
      pathRaf = 0;
      var r = path.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.max(0, Math.min(1, (vh * 0.75 - r.top) / Math.max(1, r.height)));
      path.style.setProperty('--p', p.toFixed(3));
    };
    window.addEventListener('scroll', function () { if (!pathRaf) pathRaf = requestAnimationFrame(paintPath); }, { passive: true });
    paintPath();
  }

  /* ---------- treatment-room panorama pans with the scroll on narrow screens ---------- */
  var pano = $('.pano__pic img');
  if (pano && !reduced) {
    var panRaf = 0;
    var paintPan = function () {
      panRaf = 0;
      if (window.innerWidth > 700) { pano.style.removeProperty('--pan'); return; }
      var r = pano.getBoundingClientRect(), vh = window.innerHeight;
      var t = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      pano.style.setProperty('--pan', (15 + t * 70).toFixed(1) + '%');
    };
    window.addEventListener('scroll', function () { if (!panRaf) panRaf = requestAnimationFrame(paintPan); }, { passive: true });
    window.addEventListener('resize', paintPan);
    paintPan();
  }

  /* ---------- treatment filter ---------- */
  var CAT_NAMES = { care: 'Everyday care', replace: 'Replacing teeth', gums: 'Gums and surgery', smile: 'Smile and cosmetic', family: 'Braces and children' };
  var tiles = $$('.tx');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) {
          anim(t, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: Math.min(shown, 8) * 40, easing: EASE, fill: 'backwards' });
          shown++;
        }
      });
    });
  });

  /* ---------- side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, current = null, closing = false;
  function openSheet(tile) {
    current = tile;
    var name = $('.tx__name', tile).textContent;
    $('#sheet-no').textContent = $('.tx__no', tile).textContent + ' / 20';
    $('#sheet-cat').textContent = CAT_NAMES[tile.getAttribute('data-cat')] || '';
    $('#sheet-title').textContent = name;
    $('#sheet-desc').textContent = $('.tx__desc', tile).textContent;
    var who = $('.tx__who', tile), docs = $('#sheet-docs');
    docs.innerHTML = '';
    if (who) { var b = document.createElement('b'); b.textContent = 'Who sees it'; docs.appendChild(b); docs.appendChild(document.createTextNode(who.textContent)); }
    $('#sheet-ico').setAttribute('href', $('.tx__ico use', tile).getAttribute('href'));
    $('#sheet-wa').href = WA + '?text=' + encodeURIComponent('Hello Medha Dental Care, I have a question about ' + name + '.');
    lastFocus = document.activeElement;
    closing = false;
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    anim($('.sheet__backdrop', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', fill: 'backwards' });
    anim(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 520, easing: EASE, fill: 'backwards' });
    panel.scrollTop = 0;
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden || closing) return;
    closing = true;
    var done = function () { sheet.hidden = true; closing = false; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    if (reduced || !panel.animate) { done(); return; }
    var a = panel.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 260, easing: 'cubic-bezier(.4,0,1,1)' });
    $('.sheet__backdrop', sheet).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260 });
    var t = setTimeout(done, 400);
    a.onfinish = function () { clearTimeout(t); done(); };
  }
  tiles.forEach(function (t) { $('.tx__btn', t).addEventListener('click', function () { openSheet(t); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (chatOpen) toggleChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input, select', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- quick booking card in the hero ---------- */
  var quick = $('#quick'), quickGo = $('#quick-go');
  function paintQuick() {
    var tx = $('#q-tx').value, when = (quick.querySelector('input[name="q-when"]:checked') || {}).value || 'Morning';
    var msg = 'Hello Medha Dental Care, I would like to book an appointment.\nFor: ' + tx + '\nPreferred time: ' + when + '\n(Sent from the website preview)';
    quickGo.href = WA + '?text=' + encodeURIComponent(msg);
  }
  quick.addEventListener('change', paintQuick);
  quick.addEventListener('submit', function (e) { e.preventDefault(); });
  paintQuick();

  /* ---------- 3-step booking (sends nothing; ends in a wa.me link) ---------- */
  var booker = $('#booker'), steps = $$('.step', booker), stepNo = 1;
  var daysBox = $('#days');
  (function buildDays() {
    var n = kolkataNow();
    var base = new Date(Date.UTC(n.y, n.m - 1, n.d));
    var html = '';
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var firstPicked = false;
    for (var i = 0; i < 14; i++) {
      var d = new Date(base.getTime() + i * 864e5), wd = d.getUTCDay();
      var label = DAYS[wd] + ' ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()];
      var closed = wd === 0 || (i === 0 && n.mins >= CLOSE - 30);
      var checked = !closed && !firstPicked; if (checked) firstPicked = true;
      html += '<label class="day"><input type="radio" name="day" value="' + label + '"' + (closed ? ' disabled' : '') + (checked ? ' checked' : '') + '><span><small>' + (i === 0 ? 'Today' : i === 1 ? 'Tmrw' : DAYS[wd].slice(0, 3)) + '</small><b>' + d.getUTCDate() + '</b><small>' + MON[d.getUTCMonth()] + '</small></span></label>';
    }
    daysBox.innerHTML = html;
  })();

  function val(name) { var el = booker.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function paintBooking() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var lines = ['Hello Medha Dental Care, I would like to book an appointment.', 'Treatment: ' + val('treatment'), 'Day: ' + val('day'), 'Session: ' + val('session')];
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    lines.push('(Sent from the website preview)');
    $('#wa-go').href = WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var sum = $('#summary');
    sum.innerHTML = '';
    [['Treatment', val('treatment')], ['Day', val('day')], ['Time of day', val('session')]].forEach(function (r) {
      var p = document.createElement('span'); p.textContent = r[0] + ': ' + r[1]; sum.appendChild(p);
    });
  }
  function goStep(n, focus) {
    stepNo = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    $$('.booker__steps li', booker).forEach(function (li) { li.classList.toggle('is-on', +li.getAttribute('data-dot') <= n); });
    $('#prog').style.width = (n / 3 * 100) + '%';
    var active = steps[n - 1];
    anim(active, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE, fill: 'backwards' });
    paintBooking();
    if (focus) { var f = active.querySelector('input:checked, input:not([disabled])'); if (f) f.focus({ preventScroll: true }); }
  }
  $$('[data-next]', booker).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.min(3, stepNo + 1), true); }); });
  $$('[data-back]', booker).forEach(function (b) { b.addEventListener('click', function () { goStep(Math.max(1, stepNo - 1), true); }); });
  booker.addEventListener('input', paintBooking);
  booker.addEventListener('change', paintBooking);
  booker.addEventListener('submit', function (e) { e.preventDefault(); });
  goStep(1, false);

  /* Sheet "Book this treatment": pre-select it (adding it as an option if the short list lacks it), jump to step 2. */
  $('#sheet-book').addEventListener('click', function () {
    if (!current) return;
    var name = $('.tx__name', current).textContent;
    var input = $$('input[name="treatment"]', booker).filter(function (i) { return i.value === name; })[0];
    if (!input) {
      var lab = document.createElement('label'); lab.className = 'opt';
      lab.innerHTML = '<input type="radio" name="treatment"><span></span>';
      input = lab.querySelector('input'); input.value = name; lab.querySelector('span').textContent = name;
      $('#tx-opts').insertBefore(lab, $('#tx-opts').firstChild);
    }
    input.checked = true;
    closeSheet();
    goStep(2, false);
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 120);
  });

  /* ---------- AI receptionist demo (scripted, answers only from the clinic's own facts) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), chatOpen = false;
  function toggleChat(open) {
    chatOpen = open;
    chat.classList.toggle('is-open', open);
    cpanel.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      anim(cpanel, [{ opacity: 0, transform: 'translateY(16px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE, fill: 'backwards' });
      $('#chat-in').focus({ preventScroll: true });
    } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { toggleChat(!chatOpen); });
  $('#chat-x').addEventListener('click', function () { toggleChat(false); });

  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Medha Dental Care, S A Nivas, Ponneth Temple Road, Kadavanthra, Kochi 682020');
  var FALLBACK = "I'll pass this to the front desk, or tap WhatsApp to ask them directly.";
  var RULES = [
    [/\b(fee|fees|cost|costs|charge|charges|price|prices|rate|rates|discount|offer price|insurance)\b/, null],
    [/\bsunday\b/, function () { return 'Sunday closed. The clinic is open Monday to Saturday, 9:30 AM to 7:00 PM.'; }],
    [/\b(time|timing|timings|hour|hours|open|opening|close|closing|today|when)\b/, function () { return 'Monday to Saturday, 9:30 AM to 7:00 PM. Sunday closed.\nRight now: ' + statusText(kolkataNow()).t + '.'; }],
    [/\b(where|address|location|located|map|maps|direction|directions|reach|landmark)\b/, function () { return { t: '57/85, S A Nivas, Ground Floor, Ponneth Temple Road, Tagore Nagar, Giri Nagar, Kadavanthra, Kochi, Kerala 682020.', link: [MAPS, 'Open in Google Maps'] }; }],
    [/\b(vidhya|chief|prosthodontist|implantologist)\b/, function () { return 'Dr. Vidhya Parameswaran, MDS, is the Prosthodontist and Implantologist and Chief Consultant. She did her BDS at Government Dental College, Thiruvananthapuram (2009) and her post-graduation in Prosthodontics at Government Dental College, Kottayam (2014).'; }],
    [/\b(implant|implants|denture|dentures|crown|crowns|bridge|bridges|missing)\b/, function () { return 'Dental implants, crowns, bridges and dentures are among the treatments listed. Dr. Vidhya Parameswaran, MDS, is the clinic\'s Prosthodontist and Implantologist.'; }],
    [/\b(brace|braces|orthodontic|orthodontics|orthodontist|align|aligners|crooked)\b/, function () { return 'Orthodontics is listed, including fixed orthodontics. Dr. Jerry Jose, MDS, is the Consultant Orthodontist.'; }],
    [/\b(child|children|kid|kids|son|daughter|pediatric|paediatric|baby)\b/, function () { return 'Pediatric Dentistry is listed. Dr. Dileep Kumar, MDS, is the Pediatric Dentist.'; }],
    [/\b(extraction|extractions|wisdom|remove|removal|surgery|surgeon|maxillofacial)\b/, function () { return 'Extractions and tooth surgery are listed. Dr. Shobitha, MDS, is the Oral and Maxillofacial Surgeon.'; }],
    [/\b(root canal|rct|canal)\b/, function () { return 'Root canal treatment is offered. You can pick a day in the booking form, or tap WhatsApp.'; }],
    [/\b(gum|gums|bleeding)\b/, function () { return 'Treatment of gum diseases and gum surgeries are both listed.'; }],
    [/\b(whiten|whitening|clean|cleaning|scaling|smile|veneer|veneers|cosmetic)\b/, function () { return 'Teeth whitening, teeth cleaning, smile design, veneers, cosmetic dentistry and cosmetic correction are listed.'; }],
    [/\b(doctor|doctors|dentist|dentists|team|specialist|specialists|who)\b/, function () { return 'The doctors listed are:\nDr. Vidhya Parameswaran, MDS, Prosthodontist and Implantologist, Chief Consultant\nDr. Shobitha, MDS, Oral and Maxillofacial Surgeon\nDr. Jerry Jose, MDS, Consultant Orthodontist\nDr. Dileep Kumar, MDS, Pediatric Dentist'; }],
    [/\b(treatment|treatments|service|services|offer|do you do|procedure)\b/, function () { return 'Listed treatments include General Dentistry, Root Canal Treatment, Dental Implants, Crowns, Bridges & Dentures, Orthodontics, Pediatric Dentistry, Extractions, Gum treatment, Teeth Cleaning, Teeth Whitening, Smile Design and Veneers. See the Treatments section for all of them.'; }],
    [/\b(book|booking|appointment|appoint|slot|visit|consult|consultation)\b/, function () { return { t: 'Use the booking form on this page: pick a treatment, a day and a time of day, and it opens WhatsApp with your request ready to send. Or call +91 83010 79384.', link: ['#book', 'Go to booking'] }; }],
    [/\b(phone|call|number|contact|whatsapp|mobile)\b/, function () { return { t: 'Call or WhatsApp the clinic on +91 83010 79384.', link: ['tel:+918301079384', 'Call now'] }; }],
    [/\b(email|mail|e-mail)\b/, function () { return { t: 'Email: medhadentalcare@gmail.com', link: ['mailto:medhadentalcare@gmail.com', 'Write an email'] }; }],
    [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, function () { return 'Hello! Ask me about timings, location, doctors, treatments or booking.'; }]
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(s)) return RULES[i][1] ? RULES[i][1]() : null;
    }
    return null;
  }
  function addMsg(cls, text, link) {
    var m = document.createElement('div'); m.className = 'msg ' + cls; m.textContent = text;
    if (link) {
      m.appendChild(document.createElement('br'));
      var a = document.createElement('a'); a.href = link[0]; a.textContent = link[1];
      if (/^https?:/.test(link[0])) { a.target = '_blank'; a.rel = 'noopener'; }
      if (link[0] === '#book') a.addEventListener('click', function () { toggleChat(false); });
      m.appendChild(a);
    }
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg('msg--me', q);
    var typing = document.createElement('div'); typing.className = 'msg msg--bot msg--typing'; typing.setAttribute('aria-label', 'Typing');
    typing.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(typing); log.scrollTop = log.scrollHeight;
    setTimeout(function () {
      typing.remove();
      var r = answer(q);
      if (!r) addMsg('msg--bot', FALLBACK, [WA + '?text=' + encodeURIComponent('Hello Medha Dental Care, ' + q), 'Open WhatsApp']);
      else if (typeof r === 'string') addMsg('msg--bot', r);
      else addMsg('msg--bot', r.t, r.link);
    }, reduced ? 150 : 650);
  }
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); var i = $('#chat-in'); ask(i.value); i.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });

  /* Tuck the bubble away while the booking form is on screen, so it never covers the form (phones). */
  /* On phones it also waits until the hero plate has scrolled away, so it never sits on the hero buttons. */
  if ('IntersectionObserver' in window) {
    var onScreen = { plate: false, booker: false };
    var tuck = function () { chat.classList.toggle('is-tucked', (onScreen.plate || onScreen.booker) && window.innerWidth <= 760); };
    new IntersectionObserver(function (e) { onScreen.booker = e[0].isIntersecting; tuck(); }, { rootMargin: '-10% 0px -10% 0px' }).observe(booker);
    new IntersectionObserver(function (e) { onScreen.plate = e[0].isIntersecting; tuck(); }, { rootMargin: '0px 0px -35% 0px' }).observe($('.plate'));
    window.addEventListener('resize', tuck);
  }

  /* Team cards: "Treatment: ..." opens that treatment's sheet (plain #treatments link without JS). */
  $$('[data-open]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = $('.tx[data-id="' + a.getAttribute('data-open') + '"]');
      if (!t) return;
      e.preventDefault();
      openSheet(t);
    });
  });
})();
