/* Facets Dental, Kadavanthra · concept preview by Tayhami Labs.
   Vanilla JS, no network. Content is in the HTML; this file only adds behaviour. */
(function () {
  'use strict';

  var WA = '919020160160';
  var TEL = '+918606229997';
  var OPEN_MIN = 10 * 60, CLOSE_MIN = 18 * 60; // Kadavanthra: Mon to Sat, 10:00 am to 6:00 pm
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- fixed chrome height ---------- */
  var chrome = $('#chrome');
  function setChrome() { document.documentElement.style.setProperty('--chrome-h', chrome.offsetHeight + 'px'); }
  setChrome();
  if ('ResizeObserver' in window) new ResizeObserver(setChrome).observe(chrome);
  else window.addEventListener('resize', setChrome);

  var header = $('#header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- time in Kochi (Asia/Kolkata) ---------- */
  function kochiNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    var h = parseInt(parts.hour, 10) % 24;
    return { day: wd, mins: h * 60 + parseInt(parts.minute, 10), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  function isWorkDay(d) { return d >= 1 && d <= 6; }

  function statusNow() {
    var n = kochiNow();
    if (isWorkDay(n.day) && n.mins >= OPEN_MIN && n.mins < CLOSE_MIN) {
      return { open: true, text: 'Open now · until 6:00 pm' };
    }
    if (isWorkDay(n.day) && n.mins < OPEN_MIN) return { open: false, text: 'Closed now · opens today at 10:00 am' };
    var next = (n.day + 1) % 7, ahead = 1;
    while (!isWorkDay(next)) { next = (next + 1) % 7; ahead++; }
    return { open: false, text: 'Closed now · opens ' + (ahead === 1 ? 'tomorrow' : DAY_NAMES[next]) + ' at 10:00 am' };
  }

  function paintStatus() {
    var s = statusNow();
    $$('[data-status]').forEach(function (el) {
      el.textContent = s.text;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
    });
    var today = kochiNow().day;
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === today); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- motion helpers (nothing is hidden by CSS; WAAPI only) ---------- */
  function rise(el, delay, dist, dur, cap) {
    if (reduce || !el.animate) return;
    el.animate([
      { opacity: 0, transform: 'translateY(' + dist + 'px)' },
      { opacity: 1, transform: 'none' }
    ], { duration: dur || 760, delay: Math.min(delay, cap || 1800), easing: EASE, fill: 'backwards' });
  }

  // hero bento: tiles settle in one after another
  $$('.bento .tile').forEach(function (t, i) { rise(t, 60 + i * 90, 22, 900); });

  function batchObserver(els, opts, onBatch) {
    if (!('IntersectionObserver' in window) || reduce) return null;
    var io = new IntersectionObserver(function (entries) {
      var hits = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      hits.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left; });
      hits.forEach(function (el) { io.unobserve(el); });
      if (hits.length) onBatch(hits);
    }, opts);
    els.forEach(function (el) { io.observe(el); });
    return io;
  }

  batchObserver($$('.reveal'), { rootMargin: '0px 0px 6% 0px', threshold: 0 }, function (els) {
    els.forEach(function (el, i) { rise(el, i * 90, 28, 820); });
  });

  // treatment tiles: rise in one by one (~260 ms stagger) as the section scrolls in
  batchObserver($$('.tx'), { rootMargin: '0px 0px 4% 0px', threshold: 0 }, function (els) {
    els.forEach(function (el, i) { rise(el, i * 260, 36, 760, 260 * 19); });
  });

  /* ---------- Ultimate Smile Design facets ---------- */
  var facets = $('#facets');
  if (facets) {
    var items = $$('[data-facet]', facets), cur = 0, userTouched = false, timer = null;
    var setFacet = function (n) {
      cur = n;
      facets.setAttribute('data-on', String(n));
      items.forEach(function (li) { li.classList.toggle('is-on', +li.getAttribute('data-facet') === n); });
    };
    items.forEach(function (li) {
      var n = +li.getAttribute('data-facet');
      var go = function () { userTouched = true; clearInterval(timer); setFacet(n); };
      li.addEventListener('mouseenter', go);
      li.querySelector('button').addEventListener('focus', go);
      li.querySelector('button').addEventListener('click', go);
    });
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          clearInterval(timer);
          if (e.isIntersecting && !userTouched) {
            if (!cur) setFacet(1);
            timer = setInterval(function () { setFacet(cur % 4 + 1); }, 2600);
          }
        });
      }, { threshold: 0.4 }).observe(facets);
    } else setFacet(1);
  }

  /* ---------- treatments: filter ---------- */
  var chips = $$('.chip-btn');
  var txs = $$('.tx');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (o) { var on = o === c; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      txs.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) { rise(t, shown * 50, 16, 520); shown++; }
      });
    });
  });

  /* ---------- treatments: side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet);
  var lastFocus = null, leaveTimer = null, current = null;

  function initials(name) {
    return name.replace(/^Dr\.?\s*/, '').replace(/\s+MDS$/, '').split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
  }

  function openSheet(li) {
    current = li;
    clearTimeout(leaveTimer);
    var title = $('.tx__title', li).textContent;
    $('#sheet-cat').textContent = $('.tx__cat', li).textContent;
    $('#sheet-title').textContent = title;
    $('#sheet-desc').textContent = $('.tx__more', li).textContent;
    var docsBox = $('#sheet-docs');
    docsBox.textContent = '';
    var raw = $('.tx__docs', li).textContent.trim();
    if (raw) {
      var h = document.createElement('h4'); h.textContent = 'Who sees it'; docsBox.appendChild(h);
      var ul = document.createElement('ul');
      raw.split('|').forEach(function (d) {
        var bits = d.split(/,\s*/), name = bits.shift(), role = bits.join(', ');
        var item = document.createElement('li');
        var m = document.createElement('span'); m.className = 'mono'; m.setAttribute('aria-hidden', 'true'); m.textContent = initials(name);
        var txt = document.createElement('div');
        var b = document.createElement('b'); b.textContent = name;
        var r = document.createElement('span'); r.textContent = role;
        txt.appendChild(b); txt.appendChild(r);
        item.appendChild(m); item.appendChild(txt); ul.appendChild(item);
      });
      docsBox.appendChild(ul);
      var note = document.createElement('p'); note.className = 'sheet__docs-note';
      note.textContent = 'Speciality as listed by Facets. Doctors can differ by centre; the front desk confirms.';
      docsBox.appendChild(note);
    }
    $('#sheet-ask').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Facets Dental, I have a question about ' + title + '.');
    $('#sheet-book').setAttribute('data-book', li.getAttribute('data-id'));

    if (sheet.hidden) lastFocus = document.activeElement;
    sheet.hidden = false;
    sheet.classList.remove('is-leaving');
    if (!reduce) {
      sheet.classList.add('is-entering');
      void panel.offsetWidth;
      requestAnimationFrame(function () { sheet.classList.remove('is-entering'); });
    }
    document.documentElement.style.overflow = 'hidden';
    panel.scrollTop = 0;
    panel.focus({ preventScroll: true });
  }

  function closeSheet(restore) {
    if (sheet.hidden) return;
    sheet.classList.remove('is-entering');
    sheet.classList.add('is-leaving');
    document.documentElement.style.overflow = '';
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(function () {
      sheet.hidden = true;
      sheet.classList.remove('is-leaving');
    }, reduce ? 10 : 380);
    if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  txs.forEach(function (li) { $('.tx__btn', li).addEventListener('click', function () { openSheet(li); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!sheet.hidden) { closeSheet(); return; }
      if (!chatPanel.hidden) toggleChat(false);
    }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker');
  var steps = $$('.step', form);
  var prog = $$('.booker__progress li', form);
  var stepNow = 1;

  function goStep(n, focus) {
    stepNow = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    prog.forEach(function (p, i) { p.classList.toggle('is-on', i < n); });
    $$('[data-hint]', form).forEach(function (h) { h.textContent = ''; });
    if (focus) { var l = $('.step.is-active legend', form); if (l) { l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true }); } }
    updateLink();
  }

  // the next 12 days in Kochi; Sundays are closed
  var daysBox = $('#days');
  (function buildDays() {
    var n = kochiNow();
    daysBox.textContent = '';
    for (var i = 0; i < 12; i++) {
      var dt = new Date(Date.UTC(n.y, n.m - 1, n.d + i));
      var wd = dt.getUTCDay();
      var value = DAY_NAMES[wd] + ' ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()];
      var closed = wd === 0 || (i === 0 && n.mins >= CLOSE_MIN - 60);
      var lab = document.createElement('label'); lab.className = 'day';
      var inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'day'; inp.value = value; inp.disabled = closed;
      var sp = document.createElement('span');
      var sm = document.createElement('small'); sm.textContent = i === 0 ? 'Today' : DAY_NAMES[wd].slice(0, 3);
      var b = document.createElement('b'); b.textContent = dt.getUTCDate();
      var em = document.createElement('em'); em.textContent = wd === 0 ? 'Closed' : MONTHS[dt.getUTCMonth()].slice(0, 3);
      sp.appendChild(sm); sp.appendChild(b); sp.appendChild(em);
      lab.appendChild(inp); lab.appendChild(sp);
      lab.setAttribute('aria-label', value + (closed ? ', closed' : ''));
      daysBox.appendChild(lab);
    }
  })();

  function val(name) { var c = form.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : ''; }
  function cleanPhone(p) { var d = p.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1); return d; }
  function phoneOk(p) { return /^[6-9]\d{9}$/.test(cleanPhone(p)); }

  function message() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var lines = ["Hello Facets Dental, I'd like to book a visit at Kadavanthra."];
    if (val('treatment')) lines.push('Treatment: ' + val('treatment'));
    if (val('day')) lines.push('Day: ' + val('day'));
    if (val('session')) lines.push('Session: ' + val('session'));
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    return lines.join('\n');
  }

  function updateLink() {
    $('#wa-go').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(message());
    var sum = $('#summary');
    sum.textContent = '';
    if (stepNow !== 3) return;
    var dl = document.createElement('dl');
    [['Treatment', val('treatment')], ['Day', val('day')], ['Session', val('session')]].forEach(function (r) {
      if (!r[1]) return;
      var dt = document.createElement('dt'); dt.textContent = r[0];
      var dd = document.createElement('dd'); dd.textContent = r[1];
      dl.appendChild(dt); dl.appendChild(dd);
    });
    sum.appendChild(dl);
  }

  function hint(step, text) { var h = $('.step[data-step="' + step + '"] [data-hint]', form); if (h) h.textContent = text; }

  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      if (stepNow === 1 && !val('treatment')) { hint(1, 'Pick a treatment, or "Not sure yet".'); return; }
      if (stepNow === 2 && (!val('day') || !val('session'))) { hint(2, !val('day') ? 'Pick a day first.' : 'Pick a session.'); return; }
      goStep(stepNow + 1, true);
    });
  });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(stepNow - 1, true); }); });
  form.addEventListener('change', updateLink);
  form.addEventListener('input', updateLink);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('#wa-go').addEventListener('click', function (e) {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value;
    if (!name || !phoneOk(phone)) {
      e.preventDefault();
      hint(3, !name ? 'Add your name first.' : 'Add a 10 digit mobile number.');
    }
  });
  goStep(1, false);

  // "Book this treatment" from the sheet: pre-select it and jump to step 2
  $('#sheet-book').addEventListener('click', function () {
    var li = current; if (!li) return;
    var title = $('.tx__title', li).textContent;
    var r = $$('input[name="treatment"]', form).filter(function (x) { return x.value === title; })[0];
    if (r) r.checked = true;
    closeSheet(false);
    goStep(2, false);
    var book = $('#book');
    setTimeout(function () {
      book.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      var l = $('.step.is-active legend', form); if (l) { l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true }); }
    }, 60);
  });

  /* ---------- AI receptionist demo (scripted, no network) ---------- */
  var chatBox = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');

  function toggleChat(open) {
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    fab.hidden = open;
    if (open) setTimeout(function () { input.focus({ preventScroll: true }); }, 30);
    else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { toggleChat(true); });
  $('#chat-x').addEventListener('click', function () { toggleChat(false); });

  var WA_LINK = { href: 'https://wa.me/' + WA, label: 'WhatsApp +91 90201 60160' };
  var CALL_LINK = { href: 'tel:' + TEL, label: 'Call 86062 29997' };
  var MAP_LINK = { href: 'https://www.google.com/maps/search/?api=1&query=Facets+Dental+Ponneth+Temple+Road+Kadavanthra+Kochi', label: 'Open in Google Maps' };
  var BOOK_LINK = { href: '#book', label: 'Open the booking form' };

  var RULES = [
    { k: /(emergenc|bleed|swell|accident|severe)/, a: function () { return { t: 'For a medical emergency, Facets advises going to the nearest hospital casualty first. For dental questions, call the clinic.', l: [CALL_LINK] }; } },
    { k: /(timing|hour|open|close|when|sunday|saturday|today|time)/, a: function () { return { t: 'Kadavanthra is open Monday to Saturday, 10:00 am to 6:00 pm. Right now: ' + statusNow().text + '.\nThe clinic policy also mentions evening and Sunday sessions in Kochi city, so call to confirm timings.', l: [CALL_LINK] }; } },
    { k: /(where|address|locat|direction|map|reach|find you)/, a: function () { return { t: 'Facets Dental, Ponneth Temple Rd, opposite Ponneth Temple, near Giridhar Eye Care, Elamkulam, Kadavanthra, Kochi 682020.', l: [MAP_LINK] }; } },
    { k: /(park|car\b|cars)/, a: function () { return { t: 'Ample car parking is listed among the clinic\'s facilities.' }; } },
    { k: /(branch|centre|center|fort kochi|angamaly|other clinic)/, a: function () { return { t: 'Facets has centres in Kadavanthra, Fort Kochi (Mon to Sat, 10:00 am to 7:00 pm, 86062 29995) and Angamaly (Mon to Sat, 9:30 am to 6:00 pm, 86062 29996).' }; } },
    { k: /(implant|missing tooth|missing teeth|crown|bridge|denture)/, a: function () { return { t: 'Yes. Dental implants, crowns, bridges, inlays and onlays, dentures and full mouth rehabilitation are all listed. Implants are seen by Dr Sreeja Aravind MDS (Periodontics & Implantology) and Dr. Hisham Ibrahim (Oral & Maxillofacial Surgeon / Implantologist).', l: [BOOK_LINK] }; } },
    { k: /(align|brace|orthodont|straight|crooked)/, a: function () { return { t: 'Yes. Clear aligners and braces are both offered, and Dr. Glodwin Antony is the orthodontist on the team.', l: [BOOK_LINK] }; } },
    { k: /(veneer|laminate|smile design|hollywood|whiten|bonding|brighten|jewel|makeover|cosmetic)/, a: function () { return { t: 'The Ultimate Smile Design clinic covers smile analysis and digital smile design, veneers and laminates, Hollywood Smile, composite bonding, teeth whitening, smile brightening and tooth jewellery. Dr. Seby Varghese, Aesthetic Dentist, founded Facets with a focus on smile design.', l: [BOOK_LINK] }; } },
    { k: /(kid|child|baby|son|daughter|teen)/, a: function () { return { t: 'The Kids & Teen Clinic covers a child\'s first visit, braces, and facial growth correction & facial orthopaedics. Facets suggests bringing your baby along with the rest of the family.', l: [BOOK_LINK] }; } },
    { k: /(tmj|jaw|sleep|snor|apnoea|apnea)/, a: function () { return { t: 'Facets runs a TM Joint & Pain service for jaw joint pain, and a Sleep Clinic for obstructive sleep apnoea (OSA).', l: [BOOK_LINK] }; } },
    { k: /(doctor|dentist|team|who|surgeon|specialist)/, a: function () { return { t: 'The team listed by Facets includes Dr. Seby Varghese (BDS, Aesthetic Dentist, founder), Dr Sreeja Aravind MDS (Periodontics & Implantology), Dr. Hisham Ibrahim (Oral & Maxillofacial Surgeon / Implantologist), Dr. Glodwin Antony (Orthodontist) and Dr. Ann Mary Mathew (Dental Surgeon), among others.' }; } },
    { k: /(first visit|first appointment|consult|expect|check.?up)/, a: function () { return { t: 'The first appointment is mainly a conversation: the dentist listens, examines, and advises X-rays or blood tests only if necessary. You then get your options and an estimate, with time to think before you consent.', l: [BOOK_LINK] }; } },
    { k: /(pay|card|emi|cost|fee|charge|estimate|afford|insurance|how much)/, a: function () { return { t: 'Fees are discussed after your examination, and you receive an estimate before you consent. Facets accepts all major credit cards and lists an EMI option. For exact amounts, I\'ll pass this to the front desk, or tap WhatsApp.', l: [WA_LINK] }; } },
    { k: /(book|appointment|slot|schedule|visit)/, a: function () { return { t: 'Use the 3 step booking form on this page: pick a treatment, a day and a session, and it opens WhatsApp with the details filled in. You can also call the Kadavanthra desk.', l: [BOOK_LINK, CALL_LINK] }; } },
    { k: /(phone|call|number|contact|whatsapp|email|mail)/, a: function () { return { t: 'Appointments: 86062 29997. WhatsApp and general info: +91 90201 60160. Email: facetsdental2020@gmail.com.', l: [WA_LINK, CALL_LINK] }; } },
    { k: /(overseas|abroad|tourism|travel|international|foreign|nri)/, a: function () { return { t: 'Facets welcomes patients from overseas and lists medical and dental value travel assistance among its services.', l: [WA_LINK] }; } },
    { k: /(since|establish|founded|history|about|how long|year)/, a: function () { return { t: 'Facets Dental was established in 2010 and founded by Dr. Seby Varghese. It has centres in Kadavanthra, Fort Kochi and Angamaly.' }; } },
    { k: /^(hi|hello|hey|good (morning|afternoon|evening)|namaskaram)\b/, a: function () { return { t: 'Hello! Ask me about timings, location, treatments, doctors or booking.' }; } },
    { k: /(thank|thanks|ok|okay|great)/, a: function () { return { t: 'You\'re welcome. Anything else about Facets Dental?' }; } }
  ];

  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return { t: 'I\'ll pass this to the front desk, or tap WhatsApp.', l: [WA_LINK] };
  }

  function addMsg(who, text, links) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    m.textContent = text;
    (links || []).forEach(function (l) {
      m.appendChild(document.createElement('br'));
      var a = document.createElement('a');
      a.href = l.href; a.textContent = l.label;
      if (/^https?:/.test(l.href)) { a.target = '_blank'; a.rel = 'noopener'; }
      if (l.href === '#book') a.addEventListener('click', function () { toggleChat(false); });
      m.appendChild(a);
    });
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }

  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg('me', q);
    var typing = addMsg('bot', 'Typing...'); typing.classList.add('msg--typing');
    setTimeout(function () {
      typing.remove();
      var r = answer(q);
      addMsg('bot', r.t, r.l);
    }, reduce ? 120 : 520);
  }

  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });

  // on phones, tuck the chat bubble away while the booking form is in the middle of the screen
  // and keep it out of the hero (it would sit on the bento tiles) until the visitor scrolls on
  var shell = $('.booker-shell'), bookInView = false;
  function tuck() { chatBox.classList.toggle('is-tucked', chatPanel.hidden && (bookInView || window.scrollY < 380)); }
  if (shell && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { bookInView = e.isIntersecting; tuck(); });
    }, { rootMargin: '-38% 0px -38% 0px' }).observe(shell);
  }
  window.addEventListener('scroll', tuck, { passive: true });
  tuck();
})();
