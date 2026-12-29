/* Dr. Meera's Smiles Dental Care: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '917909130303';
  var PHONE_LABEL = '+91 79091 30303';
  var CLINIC = "Dr. Meera's Smiles Dental Care";
  var ADDRESS = 'Service Rd, Ponnurunni East, Chalikkavattom, Vyttila, Kochi, Ernakulam, Keralam 682019';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent("Dr. Meera's Smiles Dental Care, Service Rd, Ponnurunni East, Vyttila, Kochi 682019");
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function anim(el, frames, opts) { if (reduced || !el || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Fixed top offset ---------- */
  var top = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header condense (IntersectionObserver, no scroll listener) ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:80px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Time in Asia/Kolkata ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  // Hours from the lead record: Mon to Sat 10 AM to 7 PM, Sun 10 AM to 1 PM.
  var OPEN = 600;
  function closeAt(day) { return day === 0 ? 780 : 1140; }
  function closeLabel(day) { return day === 0 ? '1:00 PM' : '7:00 PM'; }
  function status() {
    var t = istNow(), d = t.day, m = t.mins;
    if (m >= OPEN && m < closeAt(d)) return { open: true, text: 'Open now, until ' + closeLabel(d), short: 'Open until ' + closeLabel(d) };
    if (m < OPEN) return { open: false, text: 'Closed now, opens at 10:00 AM', short: 'Opens 10:00 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 10:00 AM', short: 'Opens tomorrow 10 AM' };
  }
  function renderStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = el.classList.contains('status--sm') ? s.short : s.text;
    });
    var today = istNow().day;
    $$('.hours__table tr').forEach(function (tr) {
      var on = +tr.getAttribute('data-day') === today;
      tr.classList.toggle('is-today', on);
      if (on) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro (no opacity baked into CSS; WAAPI fill backwards) ---------- */
  $$('[data-intro]').forEach(function (el, i) {
    anim(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 110, easing: EASE, fill: 'backwards' });
  });
  // The three cards deal in one after another, from the back of the stack to the front.
  $$('.pcard').forEach(function (el, i) {
    anim(el, [{ opacity: 0, translate: '0 60px', scale: '.94' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 1200, delay: 260 + i * 170, easing: EASE, fill: 'backwards' });
  });

  /* ---------- Card stack: gentle pointer parallax on desktop (each card moves by its own depth) ---------- */
  var stack = $('#stack');
  if (!reduced && stack && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)').matches) {
    var hero = $('.hero'), raf = 0, px = 0, py = 0;
    var apply = function () { raf = 0; stack.style.setProperty('--px', px.toFixed(3)); stack.style.setProperty('--py', py.toFixed(3)); };
    hero.addEventListener('pointermove', function (e) {
      var r = stack.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width)) * -0.5;
      py = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height)) * -0.4;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener('pointerleave', function () { px = py = 0; if (!raf) raf = requestAnimationFrame(apply); });
  }

  /* ---------- Scroll reveals (only for content still below the fold) ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(sib, 5) * 80, easing: EASE, fill: 'backwards' });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el); });

    // Treatment tiles rise in one by one, slowly, about 260 ms apart.
    var tileIo = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (en) { return en.isIntersecting; });
      shown.forEach(function (en, i) {
        anim(en.target, [{ opacity: 0, transform: 'translateY(46px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1400, delay: i * 260, easing: EASE, fill: 'backwards' });
        tileIo.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.tx').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) tileIo.observe(el); });
  }

  /* ---------- Doctors and treatments (all from the clinic's listed team) ---------- */
  var DOCS = {
    meera: ['Dr. Meera Gopalakrishnan', 'Director, Endodontist & Cosmetic Dentist', 'MG'],
    binila: ['Dr. Binila S Babu', 'Endodontics', 'BB'],
    gayathri: ['Dr. Gayathri U', 'Endodontics', 'GU'],
    prashant: ['Dr. Prashant Pratap', 'Orthodontics', 'PP'],
    arya: ['Dr. Arya Ranjit', 'Periodontology', 'AR'],
    sreeja: ['Dr. Sreeja Aravind', 'Periodontics & Implantology', 'SA'],
    prakriti: ['Dr. Prakriti Sasindran', 'Oral & Maxillofacial Surgery', 'PS'],
    manum: ['Dr. Manu Mohandas', 'Oral & Maxillofacial Surgery', 'MM'],
    alto: ['Dr. Alto Franc', 'Oral & Maxillofacial Surgery', 'AF'],
    manuj: ['Dr. Manu Johns', 'Prosthodontics', 'MJ'],
    radha: ['Dr. S. Radhakrishnan', 'Paediatric Dentistry', 'SR'],
    mrudula: ['Dr. Mrudula Balan', 'General & Paediatric Dentistry', 'MB']
  };
  var TX = {
    endo: { name: 'Root canal care', spec: 'Endodontics', icon: 't-endo', docs: ['meera', 'binila', 'gayathri'],
      desc: 'Endodontics is care for the inside of a tooth. When the soft pulp inside is infected or inflamed, root canal treatment cleans and seals the tooth, with the aim of keeping your own tooth in place.' },
    cosmetic: { name: 'Cosmetic dentistry', spec: 'Cosmetic', icon: 't-cosmetic', docs: ['meera'],
      desc: 'Cosmetic dentistry looks at how your teeth appear: their shape, their shade and the line of your smile. What suits you is discussed and planned with you at a consultation.' },
    ortho: { name: 'Orthodontics', spec: 'Braces and alignment', icon: 't-ortho', docs: ['prashant'],
      desc: 'Orthodontics uses braces and other appliances to move teeth into line and to correct how the upper and lower teeth meet. It starts with an assessment of your bite.' },
    perio: { name: 'Gum care', spec: 'Periodontics', icon: 't-perio', docs: ['arya', 'sreeja'],
      desc: 'Periodontics is the diagnosis and treatment of the gums and the tissues that hold teeth in place, from deep cleaning to the care of gum disease.' },
    implant: { name: 'Dental implants', spec: 'Implantology', icon: 't-implant', docs: ['sreeja'],
      desc: 'A dental implant is a fixed post placed in the jawbone to carry a replacement tooth. Planning starts with a check of the gums and the bone that will hold it.' },
    surgery: { name: 'Oral surgery', spec: 'Oral and maxillofacial surgery', icon: 't-surgery', docs: ['prakriti', 'manum', 'alto'],
      desc: 'Oral and maxillofacial surgery covers surgery of the mouth, jaws and face, including tooth extractions such as wisdom teeth.' },
    prosth: { name: 'Crowns, bridges and dentures', spec: 'Prosthodontics', icon: 't-prosth', docs: ['manuj'],
      desc: 'Prosthodontics rebuilds damaged teeth and replaces missing ones, using crowns, bridges and dentures made to fit your mouth.' },
    paed: { name: "Children's dentistry", spec: 'Paediatric dentistry', icon: 't-child', docs: ['radha', 'mrudula'],
      desc: 'Paediatric dentistry is dental care for babies, children and teenagers: check-ups, early advice for parents and treatment at a pace that suits a child.' },
    general: { name: 'General dentistry', spec: 'Everyday care', icon: 't-general', docs: ['mrudula'],
      desc: 'Check-ups, cleaning, fillings and everyday care for the family. If you are not sure what you need, this is the place to start.' }
  };

  /* ---------- Treatment filter ---------- */
  var chips = $$('#tx-chips .chip'), cards = $$('#tx-grid .tx'), count = $('#tx-count');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter'), shown = 0;
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
      cards.forEach(function (card) {
        var match = f === 'all' || card.getAttribute('data-tags').split(' ').indexOf(f) > -1;
        card.hidden = !match;
        if (match) { anim(card, [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: shown * 60, easing: EASE, fill: 'backwards' }); shown++; }
      });
      count.textContent = f === 'all' ? 'Showing all 9 areas of care' : 'Showing ' + shown + ' of 9 areas for "' + chip.textContent + '"';
    });
  });

  /* ---------- Treatment side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), body = $('#sheet-body'), lastFocus = null;
  function openSheet(id, trigger) {
    var t = TX[id]; if (!t) return;
    lastFocus = trigger || document.activeElement;
    body.innerHTML =
      '<div class="sheet__icon" aria-hidden="true"><svg><use href="#' + t.icon + '"/></svg></div>' +
      '<p class="sheet__spec">' + esc(t.spec) + '</p>' +
      '<h2 class="sheet__title" id="sheet-title">' + esc(t.name) + '</h2>' +
      '<p class="sheet__desc">' + esc(t.desc) + '</p>' +
      '<p class="sheet__label">Who sees it</p><div class="sheet__docs">' +
      t.docs.map(function (k) { var d = DOCS[k]; return '<div class="sheet__doc"><span class="mono" aria-hidden="true">' + d[2] + '</span><span><strong>' + esc(d[0]) + '</strong><span>' + esc(d[1]) + '</span></span></div>'; }).join('') + '</div>' +
      '<p class="sheet__note">Every mouth is different. The dentist will explain the options for your own case at the visit.</p>' +
      '<div class="sheet__ctas"><button class="btn btn--olive" type="button" data-book="' + id + '">Book this treatment</button>' +
      '<a class="btn btn--ghost" href="' + wa('Hello ' + CLINIC + ', I have a question about ' + t.name.toLowerCase() + '.') + '" target="_blank" rel="noopener">Ask on WhatsApp</a></div>';
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    anim(panel, [{ transform: mobile ? 'translateY(60px)' : 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 750, easing: EASE });
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: EASE });
    panel.focus();
  }
  function closeSheet() {
    if (sheet.hidden) return;
    // Cancel any opening animation first, so Close works at any moment.
    if (panel.getAnimations) panel.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var sc = $('.sheet__scrim', sheet); if (sc.getAnimations) sc.getAnimations().forEach(function (x) { x.cancel(); });
    var closed = false;
    var done = function () { if (closed) return; closed = true; sheet.hidden = true; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    var a = anim(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px)' }], { duration: 200, easing: 'cubic-bezier(.4, 0, 1, 1)' });
    if (a) { a.onfinish = done; setTimeout(done, 260); } else done();
  }
  cards.forEach(function (card) {
    $('.tx__open', card).addEventListener('click', function (e) { openSheet(card.getAttribute('data-id'), e.currentTarget); });
  });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
    var b = e.target.closest('[data-book]');
    if (b) { var id = b.getAttribute('data-book'); closeSheet(); setTimeout(function () { bookTreatment(TX[id].name); }, 280); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Booking widget (sends nothing; ends in a wa.me link) ---------- */
  var form = $('#booker'), steps = $$('.step', form), inds = $$('.steps__item', form), cur = 1;
  var daysWrap = $('#days'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go'), summary = $('#summary');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function buildDays() {
    var t = istNow(), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      var wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = MONTHS[dt.getUTCMonth()];
      var closed = i === 0 && t.mins >= closeAt(wd);
      var label = DAY_NAMES[wd] + ', ' + dd + ' ' + mo + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '');
      html += '<label class="day"><input type="radio" name="day" value="' + label + '" data-wd="' + wd + '" data-today="' + (i === 0) + '"' + (closed ? ' disabled' : '') + ' aria-label="' + label + (closed ? ', closed for today' : '') + '">' +
        '<span><span class="day__w">' + (i === 0 ? 'Today' : WD[wd]) + '</span><span class="day__d">' + dd + '</span><span class="day__m">' + mo + '</span></span></label>';
    }
    daysWrap.innerHTML = html;
  }
  buildDays();

  function sessionGuard() {
    var day = form.querySelector('input[name="day"]:checked'), t = istNow();
    var wd = day ? +day.getAttribute('data-wd') : -1, isToday = day && day.getAttribute('data-today') === 'true';
    $$('input[name="session"]', form).forEach(function (s, i) {
      var off = false;
      if (i === 1 && wd === 0) off = true; // Sunday: morning only
      if (isToday && t.mins >= (i === 0 ? 780 : closeAt(wd))) off = true;
      s.disabled = off;
      if (off && s.checked) s.checked = false;
    });
  }
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function phoneOk() { var d = phoneIn.value.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return /^[6-9]\d{9}$/.test(d); }
  function nameOk() { return nameIn.value.trim().length >= 2; }
  function updateNext() {
    $('[data-step="1"] [data-next]', form).disabled = !val('treatment');
    $('[data-step="2"] [data-next]', form).disabled = !(val('day') && val('session'));
  }
  function message() {
    return 'Hello ' + CLINIC + ', I would like to book an appointment.\n' +
      'Treatment: ' + val('treatment') + '\n' +
      'Preferred day: ' + val('day') + '\n' +
      'Session: ' + val('session') + '\n' +
      'Name: ' + nameIn.value.trim() + '\n' +
      'Phone: ' + phoneIn.value.trim();
  }
  function updateFinal() {
    var ok = nameOk() && phoneOk();
    waGo.href = wa(message());
    waGo.setAttribute('aria-disabled', String(!ok));
    summary.innerHTML = '<dl><dt>Treatment</dt><dd>' + esc(val('treatment')) + '</dd><dt>Day</dt><dd>' + esc(val('day')) + '</dd><dt>Session</dt><dd>' + esc(val('session')) + '</dd>' +
      (nameIn.value.trim() ? '<dt>Name</dt><dd>' + esc(nameIn.value.trim()) + '</dd>' : '') +
      (phoneIn.value.trim() ? '<dt>Phone</dt><dd>' + esc(phoneIn.value.trim()) + '</dd>' : '') + '</dl>';
  }
  function go(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    inds.forEach(function (li) { var k = +li.getAttribute('data-step-ind'); li.classList.toggle('is-current', k === n); li.classList.toggle('is-done', k < n); });
    anim($('.step.is-active', form), [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE });
    if (n === 3) updateFinal();
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'day') sessionGuard(); updateNext(); });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) go(Math.min(3, cur + 1));
    if (e.target.closest('[data-back]')) go(Math.max(1, cur - 1));
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  function validate(inp) {
    var ok = inp === nameIn ? nameOk() : phoneOk();
    var err = document.getElementById(inp.id + '-err');
    inp.setAttribute('aria-invalid', String(!ok));
    if (ok) inp.removeAttribute('aria-describedby'); else inp.setAttribute('aria-describedby', err.id);
    err.hidden = ok;
    return ok;
  }
  [nameIn, phoneIn].forEach(function (inp) {
    inp.addEventListener('input', function () { if (inp.getAttribute('aria-invalid') === 'true') validate(inp); updateFinal(); });
    inp.addEventListener('blur', function () { if (inp.value) validate(inp); });
  });
  waGo.addEventListener('click', function (e) {
    var a = validate(nameIn), b = validate(phoneIn);
    if (!(a && b)) { e.preventDefault(); (a ? phoneIn : nameIn).focus(); }
  });
  function bookTreatment(value) {
    var r = form.querySelector('input[name="treatment"][value="' + value.replace(/"/g, '\\"') + '"]');
    if (r) { r.checked = true; updateNext(); go(2); }
    $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  updateNext();

  /* ---------- AI receptionist demo (scripted, answers only from the clinic's facts) ---------- */
  var chat = $('#chat'), chatPanel = $('#chat-panel'), fab = $('#chat-fab'), log = $('#chat-log'), chatForm = $('#chat-form'), chatIn = $('#chat-in');
  var HOURS_TEXT = 'Monday to Saturday, 10:00 AM to 7:00 PM.\nSunday, 10:00 AM to 1:00 PM.\nThese are the timings listed for the clinic, so a quick call to confirm is a good idea.';
  var FALLBACK = "I'll pass this to the front desk, or tap WhatsApp to ask them directly: " + PHONE_LABEL + '.';
  function docsFor(id) { return TX[id].docs.map(function (k) { return DOCS[k][0]; }).join(', '); }
  var RULES = [
    { k: /(price|cost|\bfees?\b|charge|\brates?\b|how much|insurance|\bemi\b|parking|whiten|bleach|aligner|invisalign|laser|xray|x-ray|instagram|emergency|\boffers?\b|discount)/, a: function () { return FALLBACK; } },
    { k: /(sunday)/, a: function () { return 'On Sundays the clinic is open 10:00 AM to 1:00 PM. Please call to confirm before you visit.'; } },
    { k: /(time|timing|hour|open|close|when)/, a: function () { return HOURS_TEXT; } },
    { k: /(where|address|location|locate|direction|map|reach|vyttila|route)/, a: function () { return 'We are at ' + ADDRESS + '.\nGoogle Maps: ' + MAPS; } },
    { k: /(root canal|endodont|nerve|pulp)/, a: function () { return 'Root canal care (endodontics) is seen by ' + docsFor('endo') + '.'; } },
    { k: /(cosmetic|smile design|veneer)/, a: function () { return 'Cosmetic dentistry is seen by Dr. Meera Gopalakrishnan, the Director, who is an endodontist and cosmetic dentist.'; } },
    { k: /(brace|orthodont|crooked|straight|align)/, a: function () { return 'Orthodontics (braces) is seen by ' + docsFor('ortho') + '.'; } },
    { k: /(implant)/, a: function () { return 'Dental implants are seen by ' + docsFor('implant') + ' (Periodontics & Implantology).'; } },
    { k: /(gum|bleed|periodon|clean|scal)/, a: function () { return 'Gum care is seen by ' + docsFor('perio') + '. For a routine clean, general dentistry with ' + docsFor('general') + ' is a good start.'; } },
    { k: /(wisdom|extract|surgery|surgeon|jaw|remove)/, a: function () { return 'Oral and maxillofacial surgery, including extractions such as wisdom teeth, is seen by ' + docsFor('surgery') + '.'; } },
    { k: /(crown|bridge|denture|\bcaps?\b|missing|prosth)/, a: function () { return 'Crowns, bridges and dentures (prosthodontics) are seen by ' + docsFor('prosth') + '.'; } },
    { k: /(child|\bkids?\b|baby|\bson\b|daughter|paediatric|pediatric)/, a: function () { return "Children's dentistry is seen by " + docsFor('paed') + '.'; } },
    { k: /(meera|director|founder)/, a: function () { return 'Dr. Meera Gopalakrishnan is the Director. She is an endodontist and cosmetic dentist.'; } },
    { k: /(doctor|dentist|team|specialist|\bwho\b)/, a: function () { return 'The clinic is directed by Dr. Meera Gopalakrishnan (Endodontist & Cosmetic Dentist). The team includes specialists in orthodontics, endodontics, gums and implants, oral surgery, prosthodontics and children\'s dentistry. See the Team section for every name.'; } },
    { k: /(book|appoint|slot|visit|consult)/, a: function () { return 'You can use the booking form on this page: pick a treatment, a day and a session, and it opens WhatsApp with your request ready. Or call ' + PHONE_LABEL + '.'; } },
    { k: /(phone|call|number|whatsapp|contact|mobile)/, a: function () { return 'Call or WhatsApp ' + PHONE_LABEL + '.'; } },
    { k: /(mail|email)/, a: function () { return 'Email: drmeera@smilesdentalcare.in'; } },
    { k: /(facebook)/, a: function () { return 'The clinic\'s Facebook page: facebook.com/1773549966268569'; } },
    { k: /(since|how long|how old|\byears?\b|establish)/, a: function () { return 'The clinic has been running since 2006.'; } },
    { k: /^(hi|hello|hey|namaskaram|good (morning|afternoon|evening))/, a: function () { return 'Hello! Ask me about timings, the location, the doctors or booking.'; } }
  ];
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i].k.test(s)) return RULES[i].a();
    return FALLBACK;
  }
  function linkify(text) {
    return esc(text).replace(/(https:\/\/www\.google\.com\/maps\/search\/\?api=1&amp;query=[^\s]+)/, '<a href="$1" target="_blank" rel="noopener">Open the map</a>')
      .replace(/\+91 79091 30303/, '<a href="https://wa.me/' + PHONE + '" target="_blank" rel="noopener">+91 79091 30303</a>');
  }
  function addMsg(text, who) {
    var m = document.createElement('div');
    m.className = 'msg msg--' + who;
    if (who === 'bot') m.innerHTML = linkify(text); else m.textContent = text;
    log.appendChild(m);
    anim(m, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: EASE });
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg(q, 'me');
    var typing = addMsg('Typing...', 'bot'); typing.classList.add('msg--typing');
    setTimeout(function () { typing.remove(); addMsg(answer(q), 'bot'); }, reduced ? 50 : 550);
  }
  var greeted = false;
  function setChat(open) {
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!greeted) { greeted = true; addMsg('Hello, this is the front desk assistant for ' + CLINIC + '. Ask me about timings, the location, the doctors or booking.', 'bot'); }
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE });
      chatIn.focus({ preventScroll: true });
    } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { setChat(chatPanel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); });
  chatForm.addEventListener('submit', function (e) { e.preventDefault(); ask(chatIn.value); chatIn.value = ''; });
  $('#chat-quick').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) ask(b.getAttribute('data-q')); });

  // Keep the bubble out of the way while the booking form is on screen on small phones.
  if ('IntersectionObserver' in window) {
    var mq = window.matchMedia('(max-width: 767px)');
    new IntersectionObserver(function (e) { chat.classList.toggle('is-tucked', mq.matches && e[0].isIntersecting && chatPanel.hidden); }, { threshold: 0.25 }).observe($('.booker-shell'));
  }
})();
