/* Elite Dental Studio, Eranhipalam: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Everything on the page is readable without it. */
(function () {
  'use strict';

  var WA = '919745072555';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- hours (Asia/Kolkata) ---------- */
  // Real hours from their site and lead record: Mon to Sat 9:30 AM to 9:00 PM, Sunday 9:30 AM to 6:00 PM.
  var OPEN = 9 * 60 + 30;
  var closeFor = function (day) { return day === 0 ? 18 * 60 : 21 * 60; };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var fmt = function (mins) {
    var h = Math.floor(mins / 60), m = mins % 60, ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  };
  var hoursText = function (day) { return fmt(OPEN) + ' to ' + fmt(closeFor(day)); };

  function nowIST() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    var hour = parseInt(parts.hour, 10) % 24;
    return { day: wd, mins: hour * 60 + parseInt(parts.minute, 10), y: +parts.year, m: +parts.month, d: +parts.day };
  }

  function statusNow() {
    var n = nowIST();
    if (n.mins >= OPEN && n.mins < closeFor(n.day)) return { open: true, text: 'Open now · until ' + fmt(closeFor(n.day)) };
    if (n.mins < OPEN) return { open: false, text: 'Closed now · opens ' + fmt(OPEN) + ' today' };
    // The clinic opens every day, so after closing time the next opening is always tomorrow morning.
    return { open: false, text: 'Closed now · opens ' + fmt(OPEN) + ' tomorrow' };
  }

  function paintStatus() {
    var s = statusNow(), n = nowIST();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = s.text;
    });
    var t = $('[data-today-hours]');
    if (t) t.textContent = DAYS[n.day] + ', ' + hoursText(n.day);
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === n.day); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- header ---------- */
  var header = $('.site-header');
  var band = $('[data-band]');
  var bandImg = band && $('img', band);
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      if (band && !reduced) {
        var r = band.getBoundingClientRect(), vh = window.innerHeight;
        var p = Math.max(0, Math.min(1, 1 - (r.top - vh * 0.18) / (vh * 0.7)));
        band.style.setProperty('--p', p.toFixed(3));
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveals (Web Animations; nothing is hidden by CSS) ---------- */
  function rise(el, delay, dist) {
    if (reduced || !el.animate) return;
    el.animate([{ opacity: 0, transform: 'translateY(' + (dist || 26) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: 760, delay: delay || 0, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' });
  }
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        rise(e.target, (k++) * 110);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px 30px 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });

    // Treatment tiles rise in one by one, slow 260 ms stagger, as the section scrolls in.
    var tio = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        rise(e.target, (k++) * 260, 34);
        tio.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px 30px 0px' });
    $$('.tx-card').forEach(function (el) { tio.observe(el); });
  }

  /* ---------- treatment filter ---------- */
  var chipsWrap = $('[data-chips]');
  var cards = $$('.tx-card');
  if (chipsWrap) {
    chipsWrap.hidden = false;
    $$('.chip', chipsWrap).forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter');
        $$('.chip', chipsWrap).forEach(function (c) { var on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        var k = 0;
        cards.forEach(function (card) {
          var show = f === 'all' || card.getAttribute('data-cat') === f;
          card.hidden = !show;
          if (show) rise(card, (k++) * 70, 16);
        });
      });
    });
  }

  /* ---------- side sheet ---------- */
  var sheet = $('#sheet');
  var panel = $('.sheet__panel', sheet);
  var lastFocus = null;
  var currentTx = null;
  function openSheet(id, opener) {
    var card = $('.tx-card[data-id="' + id + '"]');
    if (!card) return;
    currentTx = card;
    lastFocus = opener || document.activeElement;
    var name = $('.tx-card__name', card).textContent.trim();
    $('#sheet-cat').textContent = $('.tx-card__cat', card).textContent;
    $('#sheet-title').textContent = name;
    $('#sheet-sum').textContent = $('.tx-card__sum', card).textContent;
    var body = $('#sheet-body');
    body.innerHTML = '';
    $$('.tx-card__more > p:not([data-docs])', card).forEach(function (p) { var c = document.createElement('p'); c.textContent = p.textContent; body.appendChild(c); });
    var docsEl = $('#sheet-docs');
    var docs = $('[data-docs]', card);
    docsEl.innerHTML = '';
    if (docs) {
      var h = document.createElement('h4'); h.textContent = 'Specialists on the team for this'; docsEl.appendChild(h);
      var ul = document.createElement('ul');
      docs.innerHTML.split(/<br\s*\/?>/i).forEach(function (line) {
        var tmp = document.createElement('div'); tmp.innerHTML = line;
        var bits = tmp.textContent.split(' · ');
        var li = document.createElement('li');
        var s = document.createElement('strong'); s.textContent = bits.shift(); li.appendChild(s);
        li.appendChild(document.createTextNode(bits.join(' · ')));
        ul.appendChild(li);
      });
      docsEl.appendChild(ul);
      var note = document.createElement('p'); note.className = 'sheet__docs-note';
      note.textContent = 'Doctors work across Elite Dental Studio’s four clinics; the front desk confirms who sees you at Eranhipalam.';
      docsEl.appendChild(note);
      docsEl.hidden = false;
    } else {
      docsEl.hidden = true;
    }
    $('#sheet-book').setAttribute('data-book', id);
    $('#sheet-wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Elite Dental Studio (Eranhipalam), I have a question about ' + name + '.');
    sheet.classList.remove('is-closing');
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    panel.scrollTop = 0;
    setTimeout(function () { $('.sheet__close', sheet).focus({ preventScroll: true }); }, 30);
  }
  var closeTimer = null;
  function closeSheet(restore) {
    if (sheet.hidden) return;
    var done = function () {
      sheet.hidden = true;
      sheet.classList.remove('is-closing');
      document.documentElement.style.overflow = '';
      if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (reduced) return done();
    sheet.classList.add('is-closing');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(done, 280);
  }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open'), b); }); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!sheet.hidden) { e.preventDefault(); closeSheet(); }
      else if (!chat.hidden) { toggleChat(false); }
    }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- booking (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker');
  var steps = $$('.step', form);
  var prog = $('[data-progress]');
  var waGo = $('#wa-go');
  var nameIn = $('#b-name'), phoneIn = $('#b-phone');
  var summary = $('#b-summary');
  form.classList.add('is-wizard');
  prog.hidden = false;
  $$('[data-back]', form).forEach(function (b) { b.hidden = false; });

  function goStep(n) {
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    $$('li', prog).forEach(function (li, i) { li.classList.toggle('is-on', i < n); });
    if (n === 3) update();
  }
  function val(name) { var c = $('input[name="' + name + '"]:checked', form); return c ? c.value : ''; }
  function refreshNext() {
    $('[data-step="1"] [data-next]', form).disabled = !val('treatment');
    $('[data-step="2"] [data-next]', form).disabled = !(val('day') && val('session'));
  }
  form.addEventListener('change', refreshNext);
  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      var cur = +b.closest('.step').getAttribute('data-step');
      goStep(cur + 1);
      var first = $('.step.is-active input', form);
      if (first) first.focus({ preventScroll: true });
    });
  });
  $$('[data-back]', form).forEach(function (b) {
    b.addEventListener('click', function () { goStep(+b.closest('.step').getAttribute('data-step') - 1); });
  });

  // Next 14 days in IST. The clinic opens every day; if today has closed, start tomorrow.
  (function buildDays() {
    var n = nowIST();
    var wrap = $('#days');
    wrap.innerHTML = '';
    var start = n.mins >= closeFor(n.day) - 30 ? 1 : 0;
    for (var i = start; i < start + 14; i++) {
      var d = new Date(Date.UTC(n.y, n.m - 1, n.d + i));
      var wd = d.getUTCDay();
      var value = DAYS[wd] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
      var lab = document.createElement('label');
      lab.className = 'day';
      lab.title = value + ': ' + hoursText(wd);
      lab.innerHTML = '<input type="radio" name="day"><span><small></small><b></b><em></em></span>';
      var inp = $('input', lab);
      inp.value = value;
      inp.setAttribute('aria-label', value + ', ' + hoursText(wd));
      $('small', lab).textContent = i === 0 ? 'Today' : DAYS[wd].slice(0, 3);
      $('b', lab).textContent = d.getUTCDate();
      $('em', lab).textContent = wd === 0 ? 'to 6 PM' : MONTHS[d.getUTCMonth()].slice(0, 3);
      wrap.appendChild(lab);
    }
  })();

  function validPhone(p) { var d = p.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''); return /^[6-9]\d{9}$/.test(d); }
  function update() {
    var tx = val('treatment'), day = val('day'), ses = val('session');
    var nm = nameIn.value.trim(), ph = phoneIn.value.trim();
    var lines = ['Hello Elite Dental Studio (Eranhipalam), I would like to book an appointment.',
      'Treatment: ' + (tx || 'Not sure yet'), 'Day: ' + (day || 'Any day'), 'Session: ' + (ses || 'Any time')];
    if (nm) lines.push('Name: ' + nm);
    if (ph) lines.push('Phone: ' + ph);
    waGo.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var ok = nm.length > 1 && validPhone(ph);
    waGo.classList.toggle('is-disabled', !ok);
    waGo.setAttribute('aria-disabled', ok ? 'false' : 'true');
    summary.hidden = false;
    summary.innerHTML = '';
    [['Treatment', tx || 'Not sure yet'], ['Day', day || 'Any day'], ['Session', ses || 'Any time']].forEach(function (r) {
      var row = document.createElement('div');
      var s = document.createElement('strong'); s.textContent = r[0] + ': ';
      row.appendChild(s); row.appendChild(document.createTextNode(r[1]));
      summary.appendChild(row);
    });
    var hint = document.createElement('div');
    hint.textContent = ok ? 'Ready. WhatsApp opens with this message; you press send.' : 'Add your name and a 10 digit mobile number to continue.';
    hint.style.marginTop = '6px';
    hint.style.color = '#3A4F51';
    summary.appendChild(hint);
  }
  nameIn.addEventListener('input', update);
  phoneIn.addEventListener('input', update);
  waGo.addEventListener('click', function (e) { if (waGo.classList.contains('is-disabled')) e.preventDefault(); });
  refreshNext();
  update();

  // "Book this treatment" from the side sheet: pre-select it, jump to step 2.
  $('#sheet-book').addEventListener('click', function () {
    var card = currentTx;
    if (!card) return;
    var name = $('.tx-card__name', card).textContent.trim();
    var r = $$('input[name="treatment"]', form).filter(function (x) { return x.value === name; })[0];
    if (r) r.checked = true;
    refreshNext();
    closeSheet(false);
    goStep(2);
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, reduced ? 0 : 300);
  });

  /* ---------- AI receptionist demo (scripted, no network) ---------- */
  var fab = $('#chat-fab'), chat = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');
  var waLink = '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
  var FALLBACK = 'I don’t have that detail here. I’ll pass this to the front desk, or tap ' + waLink + ' to ask them directly.';
  var KB = [
    [/emergenc|urgent|severe pain|swell|broken tooth|sudden|accident/, function () { return 'For severe pain, swelling, a broken tooth or sudden bleeding, call the emergency contact on their site: <a href="tel:+919048611911">+91 90486 11911</a>. The on-duty dentist will see you as soon as possible.'; }],
    [/time|timing|hour|open|close|today|sunday|when/, function () { var s = statusNow(); return 'Monday to Saturday: 9:30 AM to 9:00 PM.\nSunday: 9:30 AM to 6:00 PM.\n' + s.text + '.'; }],
    [/where|address|locat|direction|map|reach|landmark|route/, function () { return 'The Mezzanine Floor, Apollo Tower, opposite Swapna Nagari, Mini Bypass Rd, Eranhipalam P.O, Kozhikode 673006.\n<a href="https://www.google.com/maps/search/?api=1&query=Elite%20Dental%20Studio%20Apollo%20Tower%20Mini%20Bypass%20Road%20Eranhipalam%20Kozhikode" target="_blank" rel="noopener">Open in Google Maps</a>'; }],
    [/price|cost|fee|charge|how much|expensive|rate|quote/, function () { return 'I can’t quote costs here: the dentist explains the options after an examination and X-ray. I’ll pass this to the front desk, or tap ' + waLink + '.'; }],
    [/emi|instal|payment|pay |pay$|card|upi|cash|financ/, function () { return 'Cash, credit and debit cards and UPI are accepted. Bajaj and Zest no cost EMI is available on treatments, and the reception team helps with the process.'; }],
    [/insur|claim|gcc|nri|uae|dubai|saudi|qatar|kuwait|oman|bahrain|abroad|reimburs/, function () { return 'Yes. Treatment bills and documents for eligible insurance claims can be provided, including for patients from GCC countries (UAE, Saudi Arabia, Qatar, Kuwait, Oman, Bahrain).'; }],
    [/implant|missing/, function () { return 'Dental implants are planned by the prosthodontics and implantology team after a clinical check, X-ray and bone assessment. Options include single, multiple and full mouth implants, and implant supported dentures.'; }],
    [/root canal|rct|endo|toothache|tooth pain|nerve/, function () { return 'Root canal treatment is done by an Endodontist after an X-ray and clinical check. Most are completed in one to two sittings; the number is confirmed at the first assessment.'; }],
    [/invisalign|aligner|brace|crooked|straight|ortho|gap|teeth alignment/, function () { return 'Invisalign and clear aligners are planned by the orthodontists from a 3D digital scan. Trays are worn 20 to 22 hours a day and changed every one to two weeks. Braces are also offered.'; }],
    [/child|kid|son|daughter|pedia|pedo|baby|milk teeth/, function () { return 'Children are seen by the Pedodontist: cavity checks, sealants and fluoride treatment planned around their age. Dr. Amal Sidharth (Pedodontist, BDS, MDS) and Dr. Megha Mohan (BDS, MDS) are on the Calicut team.'; }],
    [/laser|biolase/, function () { return 'Laser dentistry is used for gum treatment, gingivectomy, gum depigmentation, frenectomy and selected ulcers or soft tissue growths. Your dentist confirms first whether laser suits your case.'; }],
    [/gum|bleed|periodon|pyorr/, function () { return 'Gum treatment covers deep cleaning and gum surgery for bleeding gums, gum infection and bone loss around teeth. Book if your gums bleed when you brush, feel sore or look swollen.'; }],
    [/whiten|veneer|cosmetic|smile|shape/, function () { return 'Cosmetic treatments include whitening, veneers and reshaping for teeth that are healthy but not how you want them to look.'; }],
    [/surgery|surgeon|jaw|wisdom|maxillo|extract/, function () { return 'Oral and maxillofacial surgery is done in a dedicated surgical unit. Their surgeons include Dr. Vipin Viswanath and Dr. Harikrishnan K Prasad.'; }],
    [/x-?ray|scan|cbct|opg|rvg|radiograph/, function () { return 'An X-ray comes before a quote, every time. Their facilities include CBCT 3D imaging, in-house OPG and a portable digital RVG, and every scan is explained before your plan is made.'; }],
    [/sedat|anxious|anxiety|scared|fear|nervous|afraid/, function () { return 'Conscious sedation is available for anxious patients: you stay awake and able to talk while a trained professional monitors your comfort.'; }],
    [/steril|hygien|safe|infection control/, function () { return 'Instruments are sterilised with a W&H Lina Eco B-Class sterilizer, with strict handling protocols followed by the clinical team.'; }],
    [/iso|award|famdent|certif/, function () { return 'Elite Dental Studio is ISO 9001 certified and received the Famdent Excellence in Dentistry Award for clinical innovation and patient care.'; }],
    [/doctor|dentist|specialist|who will|team|staff/, function () { return 'Each case goes to the MDS specialist trained for it. At the Calicut clinic: Dr. Amal Sidharth, Dr. Megha Mohan, Dr. Amrita Sathianathan and Dr. Vidhu S. See the Specialists section for credentials.'; }],
    [/first visit|consult|check ?up|appointment|book|slot/, function () { return 'Your first visit includes a full mouth examination, X-rays if anything looks unclear, and a written treatment plan. Use the booking steps on this page, or message on ' + waLink + ': <a href="tel:+919745072555">+91 97450 72555</a>.'; }],
    [/treatment|service|offer|speciali|do you do/, function () { return 'Implants, prosthodontics, root canal treatment, fillings, Invisalign and clear aligners, braces, gum treatment, laser dentistry, children’s dentistry, oral and maxillofacial surgery, oral medicine and radiology, and cosmetic treatments.'; }],
    [/phone|call|number|contact|whatsapp|email|mail/, function () { return 'Mobile and WhatsApp: <a href="tel:+919745072555">+91 97450 72555</a>\nLandline: <a href="tel:+914953552555">0495 3552 555</a>\nEmail: <a href="mailto:elitedentalstudioreception@gmail.com">elitedentalstudioreception@gmail.com</a>'; }],
    [/\b(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, function () { return 'Hello! Ask me about timings, location, treatments, EMI or insurance.'; }]
  ];
  function answer(q) {
    var t = ' ' + q.toLowerCase() + ' ';
    for (var i = 0; i < KB.length; i++) if (KB[i][0].test(t)) return KB[i][1]();
    return FALLBACK;
  }
  function addMsg(html, who, isText) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (isText) m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function ask(q) {
    q = (q || '').trim();
    if (!q) return;
    addMsg(q, 'me', true);
    var typing = addMsg('Typing…', 'bot typing', true);
    typing.className = 'msg msg--bot msg--typing';
    setTimeout(function () { typing.remove(); addMsg(answer(q), 'bot'); }, reduced ? 150 : 650);
  }
  function toggleChat(open) {
    chat.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      if (!log.children.length) addMsg('Hello, I can help with timings, location, treatments, EMI and insurance for Elite Dental Studio, Eranhipalam.', 'bot');
      setTimeout(function () { input.focus({ preventScroll: true }); }, 50);
    } else fab.focus({ preventScroll: true });
  }
  fab.hidden = false;
  fab.addEventListener('click', function () { toggleChat(chat.hidden); });
  $('#chat-x').addEventListener('click', function () { toggleChat(false); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });

  // On phones, tuck the bubble away while the booking form is on screen so it never covers the inputs.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { fab.classList.toggle('is-tucked', e.isIntersecting && chat.hidden); });
    }, { threshold: 0.15 }).observe($('#book'));
  }
})();
