/* Elite Dental Studio, Panampilly Nagar · concept preview by Tayhami Labs
   Vanilla JS, no network. Everything on the page is readable without it. */
(function () {
  'use strict';

  var WA = '919567124888';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- banner height -> CSS var ---------- */
  var bar = $('#preview-bar');
  function setBar() { document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px'); }
  setBar();
  if ('ResizeObserver' in window) new ResizeObserver(setBar).observe(bar); else window.addEventListener('resize', setBar);

  /* ---------- hours (Asia/Kolkata) ---------- */
  // day 0 = Sunday. minutes from midnight.
  var HOURS = { 0: [600, 1140], 1: [570, 1260], 2: [570, 1260], 3: [570, 1260], 4: [570, 1260], 5: [570, 1260], 6: [570, 1260] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; }
  function kolkataNow() {
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', year: 'numeric', month: '2-digit', day: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    } catch (e) { var d = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes(), y: d.getFullYear(), m: d.getMonth(), d: d.getDate() }; }
    return { day: SHORT.indexOf(parts.weekday), min: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month - 1, d: +parts.day };
  }
  function statusText(now) {
    var h = HOURS[now.day];
    if (now.min >= h[0] && now.min < h[1]) return { open: true, text: 'Open now · until ' + fmt(h[1]) };
    if (now.min < h[0]) return { open: false, text: 'Closed now · opens ' + fmt(h[0]) + ' today' };
    var nd = (now.day + 1) % 7;
    return { open: false, text: 'Closed now · opens ' + fmt(HOURS[nd][0]) + ' tomorrow' };
  }
  function paintStatus() {
    var now = kolkataNow(), s = statusText(now);
    $$('[data-status]').forEach(function (el) { el.textContent = s.text; el.classList.toggle('is-open', s.open); el.classList.toggle('is-closed', !s.open); });
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === now.day); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- header state + active nav ---------- */
  var head = $('#masthead');
  function onScroll() { head.classList.toggle('is-stuck', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) navLinks.forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['approach', 'treatments', 'clinic', 'team', 'visit'].forEach(function (id) { var el = document.getElementById(id); if (el) secObs.observe(el); });
  }

  /* ---------- reveals (Web Animations; content is visible by default) ---------- */
  function rise(el, delay, dur) {
    if (reduce || !el.animate) return null;
    return el.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }],
      { duration: dur || 760, delay: delay || 0, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  }
  function inView(el) { var r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }
  if ('IntersectionObserver' in window && !reduce) {
    var revObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        revObs.unobserve(e.target);
        var sib = $$('.reveal', e.target.parentElement).indexOf(e.target);
        rise(e.target, Math.min(sib, 4) * 90);
      });
    }, { rootMargin: '0px 0px 12% 0px' });
    $$('.reveal').forEach(function (el) { if (!inView(el)) revObs.observe(el); });

  }

  /* ---------- STD-29DEC slow opener: treatment tiles open one after another ----------
     Each tile rises gently, then a soft curtain lifts off its 3D picture (CSS, .is-opening), then the number, title and
     one-line summary fade in. ~950 ms per tile, 150 ms apart, once per tile, and only for tiles still below the fold
     when the page loads (nothing on screen ever blinks). Reduced motion: no animation. */
  var SOFT = 'cubic-bezier(.22,1,.36,1)';
  function openTile(t, delay) {
    t.classList.remove('is-pending');
    t.style.setProperty('--tile-delay', delay + 'ms');
    t.classList.add('is-opening');
    // the rise follows the soft ease; the fade gets its own gentler curve so the tile visibly opens over ~1 s
    var anims = [t.animate([{ transform: 'translateY(44px)' }, { transform: 'none' }], { duration: 1000, delay: delay, easing: SOFT, fill: 'backwards' }),
      t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: delay, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'backwards' })];
    $$('.tx__no, .tx__more-ico, .tx__cat, .tx__name, .tx__sum', t).forEach(function (el, k) {
      anims.push(el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 760, delay: delay + 560 + Math.min(k, 3) * 70, easing: SOFT, fill: 'backwards' }));
    });
    var done = function () { t.classList.remove('is-opening'); t.classList.add('is-open'); };
    // curtain + picture settle end at delay + 240 + 1300 ms; then hand the tile back to its normal (hover) styles
    var timer = setTimeout(done, delay + 1600);
    // safety net: if the timeline stalls, nothing stays hidden
    setTimeout(function () { anims.forEach(function (a) { try { a.finish(); } catch (e) {} }); clearTimeout(timer); done(); }, delay + 1600 + 2600);
  }
  if (!reduce && 'IntersectionObserver' in window && document.body.animate) {
    var tileObs = new IntersectionObserver(function (es) {
      var shown = es.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      shown.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
      shown.forEach(function (t, i) { tileObs.unobserve(t); openTile(t, i * 150); });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    $$('.tx[data-id]').forEach(function (t) { if (t.getBoundingClientRect().top > innerHeight) { t.classList.add('is-pending'); tileObs.observe(t); } });
  }

  /* ---------- treatment filter ---------- */
  var chips = $$('.chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $$('.tx[data-id]').forEach(function (t) { t.hidden = !(f === 'all' || t.getAttribute('data-cat') === f); });
      $$('.tx[data-id]').filter(function (t) { return !t.hidden && !t.classList.contains('is-pending') && !t.classList.contains('is-opening'); }).forEach(function (t, i) { rise(t, i * 60, 420); });
    });
  });

  /* ---------- side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, current = null;
  function openSheet(tx) {
    current = tx;
    $('#sheet-cat').textContent = $('.tx__cat', tx).textContent;
    $('#sheet-title').textContent = $('.tx__name', tx).textContent;
    $('#sheet-body').innerHTML = $('.tx__more', tx).innerHTML;
    lastFocus = document.activeElement;
    sheet.hidden = false;
    document.body.classList.add('sheet-open');
    if (!reduce && panel.animate) {
      panel.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
      $('.sheet__backdrop', sheet).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
    panel.scrollTop = 0;
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.hidden = true;
    document.body.classList.remove('sheet-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.tx[data-id] .tx__btn').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.closest('.tx')); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSheet(); return; }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var name = current && current.getAttribute('data-book');
    closeSheet();
    var input = $$('input[name="treatment"]').filter(function (i) { return i.value === name; })[0];
    if (input) input.checked = true;
    go(2);
    document.getElementById('book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- booking (sends nothing; builds a wa.me link) ---------- */
  var steps = $$('.step'), prog = $$('.booker__prog li'), daysBox = $('#days');
  function go(n) {
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    prog.forEach(function (p, i) { p.classList.toggle('is-on', i < n); });
    if (n === 3) buildLink();
  }
  $$('[data-next]').forEach(function (b) { b.addEventListener('click', function () { go(+b.closest('.step').getAttribute('data-step') + 1); }); });
  $$('[data-back]').forEach(function (b) { b.addEventListener('click', function () { go(+b.closest('.step').getAttribute('data-step') - 1); }); });

  // next 14 days from today in Kolkata; the clinic is open every day
  (function buildDays() {
    var now = kolkataNow(), base = new Date(Date.UTC(now.y, now.m, now.d)), html = '';
    for (var i = 0; i < 14; i++) {
      var d = new Date(base.getTime() + i * 86400000), wd = d.getUTCDay();
      var label = (i === 0 ? 'Today, ' : i === 1 ? 'Tomorrow, ' : '') + DAYS[wd] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
      var closedToday = i === 0 && now.min >= HOURS[wd][1] - 30;
      html += '<label class="day"><input type="radio" name="day" value="' + label + '"' + (closedToday ? ' disabled' : '') + '>' +
        '<span><b>' + (i === 0 ? 'Today' : SHORT[wd]) + '</b><i>' + d.getUTCDate() + '</i><small>' + MONTHS[d.getUTCMonth()] + '</small></span></label>';
    }
    daysBox.innerHTML = html;
    var first = $('input[name="day"]:not(:disabled)', daysBox); if (first) first.checked = true;
    daysBox.addEventListener('change', sessionNote);
    sessionNote();
  })();
  function sessionNote() {
    var d = $('input[name="day"]:checked'); var sun = d && /Sunday/.test(d.value);
    $('#eve-note').textContent = sun ? 'until 7:00 PM' : 'until 9:00 PM';
  }
  function val(name) { var i = $('input[name="' + name + '"]:checked'); return i ? i.value : ''; }
  var waGo = $('#wa-go'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), summary = $('#b-summary');
  function buildLink() {
    var name = nameIn.value.trim(), phone = phoneIn.value.trim();
    var digits = phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    var okPhone = /^[6-9]\d{9}$/.test(digits);
    var lines = ['Hello Elite Dental Studio, Panampilly Nagar. I would like to book an appointment.',
      'Treatment: ' + val('treatment'), 'Day: ' + val('day'), 'Session: ' + val('session'),
      'Name: ' + (name || '(not given)'), 'Phone: ' + (phone || '(not given)')];
    waGo.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var ready = name.length > 1 && okPhone;
    waGo.setAttribute('aria-disabled', ready ? 'false' : 'true');
    summary.textContent = ready ? lines.slice(1).join('\n') : (phone && !okPhone ? 'Please enter a 10-digit mobile number.' : 'Add your name and mobile number to continue.');
  }
  [nameIn, phoneIn].forEach(function (i) { i.addEventListener('input', buildLink); });
  $$('input[name="treatment"], input[name="session"]').forEach(function (i) { i.addEventListener('change', buildLink); });

  /* ---------- AI receptionist demo (scripted, offline) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), form = $('#chat-form'), input = $('#chat-in');
  var WA_LINK = '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
  var KB = [
    { k: /(timing|hour|open|close|sunday|today|when)/, a: function () { return 'Elite Dental Studio, Panampilly Nagar is open Monday to Saturday 9:30 AM to 9:00 PM, and Sunday 10:00 AM to 7:00 PM.\n' + statusText(kolkataNow()).text + '.'; } },
    { k: /(where|address|location|locat|direction|map|reach|landmark)/, a: '5/981 A, Main Avenue Road, Near Manorama Junction, Panampilly Nagar, Kochi, Kerala 682036. The Visit section has a Get directions button.' },
    { k: /(emergen|urgent|swell|bleed|broken|severe)/, a: 'For severe pain, swelling, a broken tooth or sudden bleeding, call the emergency contact number +91 90486 11911 and the on-duty dentist will see you as soon as possible.' },
    { k: /(phone|call|number|contact|landline|email|mail)/, a: 'Mobile and WhatsApp: +91 95671 24888\nLandline: 0484 4024 888\nEmail: elitedentalkochireception@gmail.com' },
    { k: /(implant|missing)/, a: 'Dental implants replace the root of a missing tooth with a titanium post, then a crown, bridge or denture goes on top. Your case is assessed with an X-ray and bone check first. The prosthodontics and implantology team handles it.' },
    { k: /(invisalign|aligner|brace|crooked|straight|gap|ortho)/, a: 'The clinic offers Invisalign, in-house clear aligners and orthodontics (braces or aligners). An orthodontist checks your teeth and bite first and plans the treatment from a digital scan.' },
    { k: /(root canal|rct|endo|toothache|tooth pain)/, a: 'Root canal treatment removes infected tissue from inside the tooth so it can be saved. Most cases take one to two sittings, confirmed after the first assessment. It is done by the endodontists, Dr. Jafar Vazhappully and Dr. Sreenath N.' },
    { k: /(laser|gum|bleeding gum|periodont)/, a: 'Gum treatment covers deep cleaning and gum surgery. Laser dentistry supports selected gum and soft tissue procedures, usually in a single sitting of 20 to 60 minutes, once the dentist confirms it suits you.' },
    { k: /(child|kid|son|daughter|baby|pedo|pediatric|paediatric)/, a: 'Children are seen by the pedodontists: Dr. Amal Sidharth, Dr. Megha Mohan and Dr. Theertha Dinesh. Care is planned around the child\'s age and tooth count.' },
    { k: /(doctor|dentist|specialist|who|team|mds)/, a: 'Every department is led by MDS qualified specialists, and your case goes to the doctor trained for that exact problem. The front desk can tell you who is consulting at Panampilly Nagar on your day.' },
    { k: /(emi|pay|card|upi|cash|insurance|claim|gcc)/, a: 'You can pay by cash, cards or UPI. Bajaj and Zest No Cost EMI is available on all treatments, and the clinic helps with insurance documentation, including bills for GCC insurance claims.' },
    { k: /(cost|fee|charge|how much|rate|expens)/, a: 'The cost depends on what the examination finds, so the clinic explains it with your written treatment plan. No Cost EMI is available. For a quick answer, ask the front desk on ' + WA_LINK + '.' },
    { k: /(first visit|consult|check ?up|x-?ray|scan|exam)/, a: 'Your first visit includes a full mouth examination, X-rays if anything looks unclear, and a written treatment plan listing what was found and the options available.' },
    { k: /(treatment|service|offer|do you do)/, a: 'Treatments: Dental Implants, Invisalign, Clear Aligners, Orthodontics, Root Canal Treatment, Laser Dentistry, Gum Treatment, Pediatric Dentistry, Prosthodontics, Maxillofacial & Orthognathic Surgery, Oral Medicine & Radiology, Restorative Dentistry and Cosmetic Treatments.' },
    { k: /(white|veneer|cosmetic|smile)/, a: 'Cosmetic treatments include whitening, veneers and reshaping for teeth that are healthy but not how you want them to look, planned after an examination.' },
    { k: /(book|appoint|slot|visit|reserve)/, a: 'Use the Book a visit section on this page: pick a treatment, a day and a session, and it opens WhatsApp with your details ready. Or message the clinic on ' + WA_LINK + '.' },
    { k: /(iso|award|famdent|since|how long|certif)/, a: 'Elite Dental Studio has treated patients since 2020, is ISO 9001 certified, and received the Famdent Excellence in Dentistry Award.' },
    { k: /^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, a: 'Hello! I can help with timings, location, treatments, doctors and booking for Elite Dental Studio, Panampilly Nagar.' }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < KB.length; i++) if (KB[i].k.test(s)) return typeof KB[i].a === 'function' ? KB[i].a() : KB[i].a;
    return 'I\'ll pass this to the front desk, or tap ' + WA_LINK + ' to ask them directly.';
  }
  function esc(t) { return t.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function add(html, who) { var m = document.createElement('div'); m.className = 'msg msg--' + who; m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function ask(q) {
    if (!q.trim()) return;
    add(esc(q), 'me');
    var t = add('Typing…', 'bot'); t.classList.add('msg--typing');
    setTimeout(function () { t.classList.remove('msg--typing'); t.innerHTML = answer(q).replace(/\n/g, '<br>'); log.scrollTop = log.scrollHeight; }, reduce ? 50 : 650);
  }
  var greeted = false;
  function toggleChat(open) {
    cpanel.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && !greeted) { greeted = true; add('Hello, I am the front desk assistant for Elite Dental Studio, Panampilly Nagar. Ask me about timings, location, treatments or booking.', 'bot'); }
    if (open) input.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { toggleChat(cpanel.hidden); });
  $('#chat-x').addEventListener('click', function () { toggleChat(false); fab.focus(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value; input.value = ''; ask(q); });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpanel.hidden && sheet.hidden) toggleChat(false); });

  // keep the bubble out of the way while the booking form is on a small screen
  if ('IntersectionObserver' in window) {
    var bookVis = false;
    var tuck = function () { chat.classList.toggle('is-tucked', innerWidth < 641 && cpanel.hidden && (bookVis || window.scrollY < innerHeight * .55)); };
    var bookObs = new IntersectionObserver(function (es) { bookVis = es[0].isIntersecting; tuck(); }, { threshold: .25 });
    bookObs.observe($('#booker'));
    window.addEventListener('scroll', tuck, { passive: true }); window.addEventListener('resize', tuck); tuck();
  }
  /* ---------- STD-29DEC scroll-linked strips (facilities tour, doctors) ----------
     With motion allowed, each strip pins (position: sticky) and page scroll slides its track sideways with translate3d:
     scrolling down moves it forward, scrolling up moves it back, then the section releases. One passive, rAF-throttled
     scroll listener; transform only; the wheel is never intercepted. A sideways swipe, mouse drag or sideways trackpad
     scroll on the strip, and the prev/next buttons, move the page scroll itself, so strip and page never fall out of step.
     Phones get a shorter pin (the track moves 1.6x the page). Reduced motion or no JS: a plain swipeable snap row. */
  var root = document.documentElement;
  $$('[data-strip]').forEach(function (strip) {
    var pin = $('.strip__pin', strip), view = $('.strip__view', strip), track = $('.strip__track', strip);
    var cards = Array.prototype.slice.call(track.children);
    var nowEl = $('[data-strip-now]', strip), line = $('.strip__line span', strip);
    var prevB = $('[data-strip-prev]', strip), nextB = $('[data-strip-next]', strip);
    var pinned = !reduce && typeof requestAnimationFrame === 'function' && window.CSS && CSS.supports && CSS.supports('position', 'sticky');
    var travel = 0, speed = 1, curX = 0, raf = 0;
    function cardX(i) { return cards[i].offsetLeft - cards[0].offsetLeft; }
    function maxX() { return pinned ? travel : view.scrollWidth - view.clientWidth; }
    function posX() { return pinned ? curX : view.scrollLeft; }
    function current() {
      var x = posX(), i = 0, half = cards.length > 1 ? cardX(1) / 2 : 8;
      if (x >= maxX() - 4) return cards.length - 1;
      cards.forEach(function (c, k) { if (cardX(k) <= x + half) i = k; });
      return i;
    }
    function paint() {
      var m = maxX(), x = posX();
      if (nowEl) nowEl.textContent = ('0' + (current() + 1)).slice(-2);
      if (line) line.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, x / m) : 1).toFixed(4) + ')';
      prevB.disabled = x <= 4;
      nextB.disabled = x >= m - 4;
    }
    function go(i) {
      if (maxX() <= 0) return;
      i = Math.max(0, Math.min(cards.length - 1, i));
      var x = Math.min(maxX(), cardX(i));
      if (pinned) window.scrollTo({ top: window.pageYOffset + strip.getBoundingClientRect().top + x / speed, behavior: 'smooth' });
      else view.scrollTo({ left: x, behavior: reduce ? 'auto' : 'smooth' });
    }
    prevB.addEventListener('click', function () { go(current() - 1); });
    nextB.addEventListener('click', function () { go(current() + 1); });

    if (!pinned) {
      view.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
      window.addEventListener('resize', paint);
      paint();
      return;
    }

    strip.classList.add('is-pinned');
    // progress is read from the strip's live position, so anything above changing height never knocks it out of step
    function update() {
      var dist = travel / speed;
      var p = dist > 0 ? Math.min(1, Math.max(0, -strip.getBoundingClientRect().top / dist)) : 0;
      curX = p * travel;
      track.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px,0,0)';
      paint();
    }
    function measure() {
      speed = innerWidth < 760 ? 1.6 : 1;
      travel = Math.max(0, track.offsetWidth - view.clientWidth);
      strip.style.height = Math.ceil(pin.offsetHeight + travel / speed) + 'px';
      update();
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measure); }, { passive: true });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if ('ResizeObserver' in window) new ResizeObserver(function () { requestAnimationFrame(measure); }).observe(track);
    measure();

    // the off-screen cards sit behind the strip's clip, where native lazy-loading would only fetch them as they slide in
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        $$('img', track).forEach(function (im) { im.loading = 'eager'; });
        near.disconnect();
      }, { rootMargin: '150% 0px' });
      near.observe(strip);
    }

    // gestures move the page, and the page moves the strip (1 px of strip = 1/speed px of page)
    function nudge(dx) { root.style.scrollBehavior = 'auto'; window.scrollBy(0, dx / speed); root.style.scrollBehavior = ''; }
    view.addEventListener('wheel', function (e) {
      var dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (dx && Math.abs(dx) > Math.abs(e.shiftKey ? 0 : e.deltaY)) nudge(dx * (e.deltaMode === 1 ? 16 : 1));
    }, { passive: true });
    var drag = null;
    view.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, on: false };
    }, { passive: true });
    view.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { drag.on = true; view.classList.add('is-drag'); try { view.setPointerCapture(e.pointerId); } catch (err) {} }
        else { if (Math.abs(dy) > 10) drag = null; return; }
      }
      nudge(drag.last - e.clientX);
      drag.last = e.clientX;
    }, { passive: true });
    function endDrag() { if (drag && drag.on) view.classList.remove('is-drag'); drag = null; }
    view.addEventListener('pointerup', endDrag, { passive: true });
    view.addEventListener('pointercancel', endDrag, { passive: true });
    view.addEventListener('dragstart', function (e) { e.preventDefault(); });
    view.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
    });
    // older engines without overflow: clip can still scroll the clipped view on focus; keep it at 0
    view.addEventListener('scroll', function () { if (view.scrollLeft) view.scrollLeft = 0; }, { passive: true });
  });
})();
