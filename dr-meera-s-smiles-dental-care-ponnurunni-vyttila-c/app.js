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

    // Treatment tiles: slow opener (STD-29DEC). A tile still below the fold is held at its first frame by a paused
    // animation (JS only, so with JS off or reduced motion every tile simply shows). In view, tiles open one after
    // another, 150 ms apart: the tile rises (850 ms), a soft curtain lifts off its 3D picture (CSS, 950 ms), then the
    // title, speciality, line and "seen by" fade in (700 ms each). Once per tile.
    var OPEN_EASE = 'cubic-bezier(.22, 1, .36, 1)', tileQueue = 0, tileQueueAt = 0;
    var openTile = function (el) {
      var hold = el._hold; if (!hold) return;
      el._hold = null;
      var now = performance.now();
      if (now - tileQueueAt > 400) tileQueue = 0; // a new batch starts its stagger from zero
      tileQueueAt = now;
      var d = tileQueue++ * 150;
      hold.effect.updateTiming({ delay: d });
      hold.currentTime = 0;
      hold.onfinish = function () { hold.cancel(); };
      hold.play();
      el.style.setProperty('--tile-delay', (d + 160) + 'ms');
      el.classList.add('is-opening');
      $$('.tx__name, .tx__spec, .tx__desc, .tx__docs', el).forEach(function (t, k) {
        anim(t, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: d + 480 + k * 70, easing: OPEN_EASE, fill: 'backwards' });
      });
    };
    var tileIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { openTile(en.target); tileIo.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    $$('.tx').forEach(function (el) {
      if (el.getBoundingClientRect().top <= window.innerHeight || !el.animate) return;
      var hold = el.animate([{ opacity: 0, transform: 'translateY(48px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 850, easing: OPEN_EASE, fill: 'backwards' });
      hold.pause(); hold.currentTime = 0;
      el._hold = hold;
      tileIo.observe(el);
    });
    // Using the filter opens any tile still waiting, so a tile can never stay held.
    $$('#tx-chips .chip').forEach(function (c) { c.addEventListener('click', function () { $$('.tx').forEach(function (el) { if (el._hold) { tileIo.unobserve(el); el._hold.cancel(); el._hold = null; } }); }); });
    window.addEventListener('beforeprint', function () { $$('.tx').forEach(function (el) { if (el._hold) { el._hold.cancel(); el._hold = null; } }); });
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
    endo: { name: 'Root canal care', spec: 'Endodontics', img: 'radiographs', docs: ['meera', 'binila', 'gayathri'],
      desc: 'Endodontics is care for the inside of a tooth. When the soft pulp inside is infected or inflamed, root canal treatment cleans and seals the tooth, with the aim of keeping your own tooth in place.' },
    cosmetic: { name: 'Cosmetic dentistry', spec: 'Cosmetic', img: 'cosmetic', docs: ['meera'],
      desc: 'Cosmetic dentistry looks at how your teeth appear: their shape, their shade and the line of your smile. What suits you is discussed and planned with you at a consultation.' },
    ortho: { name: 'Orthodontics', spec: 'Braces and alignment', img: 'orthodontics', docs: ['prashant'],
      desc: 'Orthodontics uses braces and other appliances to move teeth into line and to correct how the upper and lower teeth meet. It starts with an assessment of your bite.' },
    perio: { name: 'Gum care', spec: 'Periodontics', img: 'periodontal', docs: ['arya', 'sreeja'],
      desc: 'Periodontics is the diagnosis and treatment of the gums and the tissues that hold teeth in place, from deep cleaning to the care of gum disease.' },
    implant: { name: 'Dental implants', spec: 'Implantology', img: 'implants', docs: ['sreeja'],
      desc: 'A dental implant is a fixed post placed in the jawbone to carry a replacement tooth. Planning starts with a check of the gums and the bone that will hold it.' },
    surgery: { name: 'Oral surgery', spec: 'Oral and maxillofacial surgery', img: 'surgical', docs: ['prakriti', 'manum', 'alto'],
      desc: 'Oral and maxillofacial surgery covers surgery of the mouth, jaws and face, including tooth extractions such as wisdom teeth.' },
    prosth: { name: 'Crowns, bridges and dentures', spec: 'Prosthodontics', img: 'prosthetic', docs: ['manuj'],
      desc: 'Prosthodontics rebuilds damaged teeth and replaces missing ones, using crowns, bridges and dentures made to fit your mouth.' },
    paed: { name: "Children's dentistry", spec: 'Paediatric dentistry', img: 'paediatric', docs: ['radha', 'mrudula'],
      desc: 'Paediatric dentistry is dental care for babies, children and teenagers: check-ups, early advice for parents and treatment at a pace that suits a child.' },
    general: { name: 'General dentistry', spec: 'Everyday care', img: 'restorative', docs: ['mrudula'],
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
      '<div class="sheet__media"><picture><source srcset="assets/3d/' + t.img + '.webp" type="image/webp"><img src="assets/3d/' + t.img + '.jpg" width="800" height="533" alt="" decoding="async" onerror="this.style.visibility=\'hidden\'"></picture></div>' +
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

  /* ---------- Scroll-linked strips (STD-29DEC): team and clinic photos ----------
     With motion allowed, each strip section pins (sticky) and the page scroll slides its track sideways with
     translate3d: scrolling down moves it forward, scrolling up moves it back. Desktop maps 1 px of scroll to 1 px of
     travel; phones get a shorter pin (1.6 px of travel per px). If the pinned layout would not fit the screen height,
     the strip stays a native row whose scrollLeft follows the page scroll instead. Swiping or dragging sideways and
     the prev/next buttons move the page scroll, so strip, bar and buttons stay in step. One passive scroll listener,
     rAF-throttled; the wheel is never intercepted. Reduced motion (or no JS): a plain swipeable snap row. */
  var strips = $$('[data-strip]').map(function (sec) {
    return { sec: sec, pin: $('.strip-pin', sec), view: $('.strip-view', sec), track: $('.strip-track', sec),
      items: $$('.strip-track > *', sec), bar: $('.strip-bar span', sec), prev: $('[data-strip-prev]', sec), next: $('[data-strip-next]', sec),
      mode: 'row', travel: 0, len: 0, x: 0, speed: 1, off: 0, ours: -1, raf: 0 };
  });
  var canMove = !reduced && typeof requestAnimationFrame === 'function';
  var htmlStyle = document.documentElement.style;
  function jump(d) { htmlStyle.scrollBehavior = 'auto'; window.scrollBy(0, d); htmlStyle.scrollBehavior = ''; }
  function sMax(s) { return s.mode === 'pin' ? s.travel : Math.max(0, s.view.scrollWidth - s.view.clientWidth); }
  function sPos(s) { return s.mode === 'pin' ? s.x : s.view.scrollLeft; }
  function sItemX(s, i) { return Math.max(0, Math.min(sMax(s), s.items[i].offsetLeft - s.items[0].offsetLeft)); }
  function sCurrent(s) {
    var x = sPos(s), i = 0;
    if (x >= sMax(s) - 4) return s.items.length - 1;
    s.items.forEach(function (it, k) { if (sItemX(s, k) <= x + 8) i = k; });
    return i;
  }
  function sPaint(s, x, m) {
    s.bar.style.transform = 'scaleX(' + (m ? Math.min(1, x / m) : 1).toFixed(4) + ')';
    s.prev.disabled = x <= 4;
    s.next.disabled = x >= m - 4;
  }
  // Linked fallback window: starts as the row enters (its top at 95% of the screen) and ends with the row just under
  // the fixed top bar, so the travel is spread over as much page scroll as possible while the whole row, last card
  // included, is still on screen when it stops. The bar height is read on measure, never per frame.
  var stripTopH = 0;
  function linkedQ(vr) { var vh = window.innerHeight, a = vh * 0.95, b = Math.min(stripTopH + 4, vh * 0.25); return Math.min(1, Math.max(0, (a - vr.top) / (a - b))); }
  function sUpdate(s, r) {
    if (s.mode === 'pin') {
      var p = s.len ? Math.min(1, Math.max(0, -r.top / s.len)) : 0;
      s.x = p * s.travel;
      s.track.style.transform = 'translate3d(' + (-s.x).toFixed(1) + 'px, 0, 0)';
      sPaint(s, s.x, s.travel);
    } else if (s.mode === 'linked') {
      var t = Math.min(s.max, Math.max(0, linkedQ(r) * s.max + s.off));
      if (Math.abs(t - s.ours) > 0.5) { s.ours = t; s.view.scrollLeft = t; }
      sPaint(s, t, s.max);
    }
  }
  function sMeasure(s) {
    if (!canMove) { s.mode = 'row'; sPaint(s, s.view.scrollLeft, sMax(s)); return; }
    s.speed = window.innerWidth < 768 ? 1.6 : 1;
    // Try the pinned layout; keep it only when it fits the screen height.
    s.sec.classList.remove('is-linked');
    s.sec.classList.add('is-pinned');
    s.track.style.transform = '';
    s.sec.style.height = '';
    var cs = getComputedStyle(s.pin);
    var need = s.pin.firstElementChild.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    if (need <= s.pin.clientHeight + 1) {
      s.mode = 'pin';
      s.travel = Math.max(0, s.track.scrollWidth - s.view.clientWidth);
      s.len = Math.round(s.travel / s.speed);
      s.sec.style.height = (s.pin.offsetHeight + s.len) + 'px';
      sUpdate(s, s.sec.getBoundingClientRect());
    } else {
      s.mode = 'linked';
      s.sec.classList.remove('is-pinned');
      s.sec.classList.add('is-linked');
      s.travel = s.len = 0; s.ours = -1;
      s.max = sMax(s);
      sUpdate(s, s.view.getBoundingClientRect());
    }
  }
  function sGo(s, i) {
    i = Math.max(0, Math.min(s.items.length - 1, i));
    if (s.mode === 'pin') window.scrollTo({ top: window.pageYOffset + s.sec.getBoundingClientRect().top + sItemX(s, i) / s.speed, behavior: 'smooth' });
    else s.view.scrollTo({ left: sItemX(s, i), behavior: reduced ? 'auto' : 'smooth' });
  }
  strips.forEach(function (s) {
    s.prev.addEventListener('click', function () { sGo(s, sCurrent(s) - 1); });
    s.next.addEventListener('click', function () { sGo(s, sCurrent(s) + 1); });
    s.view.addEventListener('keydown', function (e) {
      if (s.mode !== 'pin') return; // a native row already scrolls with the arrow keys
      if (e.key === 'ArrowRight') { e.preventDefault(); sGo(s, sCurrent(s) + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); sGo(s, sCurrent(s) - 1); }
    });
    // Native row (reduced motion, or the linked fallback): a swipe moves the row; keep the bar and buttons in step,
    // and in the linked fallback remember the swipe as an offset so the next page scroll carries on from there.
    s.view.addEventListener('scroll', function () {
      if (s.mode === 'pin') return;
      if (s.mode === 'linked' && Math.abs(s.view.scrollLeft - s.ours) > 2) { s.off = s.view.scrollLeft - linkedQ(s.view.getBoundingClientRect()) * s.max; s.ours = s.view.scrollLeft; }
      if (!s.raf) s.raf = requestAnimationFrame(function () { s.raf = 0; sPaint(s, s.view.scrollLeft, sMax(s)); });
    }, { passive: true });
    if (!canMove) return;
    // Pinned: a sideways drag or swipe on the strip scrolls the page, which moves the strip (one source of truth).
    var drag = null;
    var endDrag = function () { drag = null; s.view.classList.remove('is-dragging'); };
    s.view.addEventListener('pointerdown', function (e) {
      if (s.mode !== 'pin' || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
    }, { passive: true });
    s.view.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
        drag.on = true;
        s.view.classList.add('is-dragging');
        if (window.getSelection) window.getSelection().removeAllRanges();
        try { s.view.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
      }
      drag.x = e.clientX;
      var rel = -s.sec.getBoundingClientRect().top, d = -dx / s.speed;
      if (rel >= 0 && rel <= s.len) d = Math.max(-rel, Math.min(s.len - rel, d));
      if (d) jump(d);
    }, { passive: true });
    s.view.addEventListener('pointerup', endDrag, { passive: true });
    s.view.addEventListener('pointercancel', endDrag, { passive: true });
    // A sideways trackpad swipe over the pinned strip does the same.
    s.view.addEventListener('wheel', function (e) {
      if (s.mode === 'pin' && Math.abs(e.deltaX) > Math.abs(e.deltaY)) jump(e.deltaX / s.speed);
    }, { passive: true });
  });
  if (strips.length) {
    var stripRaf = 0;
    var stripsTick = function () {
      stripRaf = 0;
      // Read every position first, then write, so the frame never thrashes layout.
      var rects = strips.map(function (s) { return s.mode === 'pin' ? s.sec.getBoundingClientRect() : s.mode === 'linked' ? s.view.getBoundingClientRect() : null; });
      strips.forEach(function (s, i) { if (rects[i]) sUpdate(s, rects[i]); });
    };
    var measureAll = function () { stripTopH = top ? top.offsetHeight : 0; strips.forEach(sMeasure); };
    measureAll();
    window.addEventListener('resize', function () { requestAnimationFrame(measureAll); });
    window.addEventListener('load', measureAll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureAll);
    if (canMove) window.addEventListener('scroll', function () { if (!stripRaf) stripRaf = requestAnimationFrame(stripsTick); }, { passive: true });
  }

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
