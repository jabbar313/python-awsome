/* Maria Dental Speciality Centre, Ollur: concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(function () {
  'use strict';

  var PHONE = '919037499690';
  var PHONE_LABEL = '+91 90374 99690';
  var LANDLINE_LABEL = '0487 235 8100';
  var EMAIL = 'mariadentc@gmail.com';
  var ADDRESS = 'Akkara Towers, Ollur Main Road, Ollur Junction, near Mary Matha Church, Ollur, Thrissur, Kerala 680306';
  var HOURS_TEXT = 'Monday to Saturday, 9:00 AM to 6:00 PM.';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.16, 1, .3, 1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* Animations only ever run FROM a hidden state TO the natural visible state (fill: backwards),
     so nothing is left at opacity 0 if an animation never starts. */
  function anim(el, frames, opts) { if (reduced || !el.animate) return null; return el.animate(frames, opts); }

  /* ---------- Fixed top offset ---------- */
  var top = $('#site-top');
  function setTop() { document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(top);
  window.addEventListener('resize', setTop);

  /* ---------- Header shadow once the page moves (IntersectionObserver, no scroll listener) ---------- */
  var header = $('#header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:40px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(function (e) { header.classList.toggle('is-condensed', !e[0].isIntersecting); }).observe(sentinel);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-btn'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) $$('a', nav).forEach(function (a, i) { anim(a, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 60 + i * 60, easing: EASE, fill: 'backwards' }); });
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Time in Asia/Kolkata and the open-now badge ---------- */
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function istNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
    return { day: wd, mins: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  var OPEN = 9 * 60, CLOSE = 18 * 60; /* Mon to Sat, 9 AM to 6 PM (the listed hours) */
  function status() {
    var t = istNow(), d = t.day, m = t.mins;
    if (d !== 0 && m >= OPEN && m < CLOSE) return { open: true, text: 'Open now, until 6 PM' };
    if (d !== 0 && m < OPEN) return { open: false, text: 'Closed now, opens at 9 AM' };
    if (d === 6 || d === 0) return { open: false, text: 'Closed now, opens Monday at 9 AM' };
    return { open: false, text: 'Closed now, opens tomorrow at 9 AM' };
  }
  function renderStatus() {
    var s = status();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('.status__text', el).textContent = s.text;
    });
    var today = istNow().day;
    $$('.hours tr').forEach(function (tr) {
      var on = +tr.getAttribute('data-day') === today;
      tr.classList.toggle('is-today', on);
      if (on) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Hero intro ---------- */
  (function () {
    var bits = [$('.hero .status'), $$('.hero__title .line')[0], $$('.hero__title .line')[1], $('.hero__sub'), $('.hero__ctas')];
    bits.forEach(function (el, i) {
      if (el) anim(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 120 + i * 110, easing: EASE, fill: 'backwards' });
    });
    $$('.hero__shapes .blob').forEach(function (b, i) {
      anim(b, [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 1400, delay: i * 90, easing: EASE, fill: 'backwards' });
    });
  })();

  /* ---------- Gentle pointer parallax on the shapes (desktop, motion allowed) ---------- */
  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    var shapes = $('#shapes'), heroEl = $('.hero'), raf = 0, tx = 0, ty = 0;
    var depth = { 'blob--sun': 18, 'blob--peach': 30, 'blob--gold': 40, 'blob--ink': 52, 'blob--ring': 12, 'blob--mist': 8 };
    var blobs = $$('.blob', shapes);
    heroEl.addEventListener('pointermove', function (e) {
      var r = heroEl.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        blobs.forEach(function (b) { var k = depth[b.classList[1]] || 10; b.style.translate = (-tx * k).toFixed(1) + 'px ' + (-ty * k).toFixed(1) + 'px'; });
      });
    });
    heroEl.addEventListener('pointerleave', function () { blobs.forEach(function (b) { b.style.translate = ''; }); });
    blobs.forEach(function (b) { b.style.transition = 'translate 1.2s ' + EASE; });
  }

  /* ---------- Scroll reveals ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var sibs = $$('.reveal', en.target.parentElement), i = Math.max(0, sibs.indexOf(en.target));
        anim(en.target, [{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(i, 4) * 90, easing: EASE, fill: 'backwards' });
      });
    }, { threshold: 0, rootMargin: '0px 0px 0px 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });

    /* Treatment tiles rise one by one, slow 260 ms stagger */
    var grid = $('#tx-grid');
    var tio = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      tio.disconnect();
      $$('.tx', grid).forEach(function (t, i) {
        anim(t, [{ opacity: 0, transform: 'translateY(56px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: i * 260, easing: EASE, fill: 'backwards' });
      });
    }, { threshold: 0 });
    tio.observe(grid);
  }

  /* ---------- Treatment side sheet ---------- */
  var TX = {
    implants: { title: 'Dental implants', book: 'Dental implants' },
    braces: { title: 'Braces', book: 'Braces' },
    scan: { title: 'Intraoral scanning', book: 'Intraoral scanning' }
  };
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), sheetBody = $('#sheet-body'), sheetArt = $('#sheet-art');
  var lastFocus = null, currentTx = null, closing = null;
  function openSheet(id, trigger) {
    var note = $('#note-' + id); if (!note) return;
    if (closing) { closing.cancel(); closing = null; }
    currentTx = id; lastFocus = trigger || document.activeElement;
    sheetBody.innerHTML = note.innerHTML.replace('<h3>', '<h3 id="sheet-title">');
    var art = $('.tx[data-tx="' + id + '"] .tx__art');
    sheetArt.className = 'sheet__art sheet__art--' + id;
    sheetArt.innerHTML = art ? art.outerHTML : '';
    $('#sheet-wa').href = wa('Hello Maria Dental, I have a question about ' + TX[id].title.toLowerCase() + '.');
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var mobile = window.matchMedia('(max-width: 900px)').matches;
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: EASE, fill: 'backwards' });
    anim(panel, [{ transform: mobile ? 'translateY(100%)' : 'translateX(100%)' }, { transform: 'none' }], { duration: 650, easing: EASE, fill: 'backwards' });
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    var finish = function () { closing = null; sheet.hidden = true; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    if (reduced || !panel.animate) return finish();
    var mobile = window.matchMedia('(max-width: 900px)').matches;
    $('.sheet__scrim', sheet).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    closing = panel.animate([{ transform: 'none' }, { transform: mobile ? 'translateY(100%)' : 'translateX(100%)' }], { duration: 300, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
    closing.onfinish = function () { $('.sheet__scrim', sheet).getAnimations().forEach(function (a) { a.cancel(); }); if (closing) closing.cancel(); finish(); };
  }
  $$('.tx').forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-tx'), b); }); });
  $$('[data-close]', sheet).forEach(function (c) { c.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) setChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href], input', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var id = currentTx;
    closeSheet();
    var input = $('input[name="treatment"][value="' + TX[id].book + '"]');
    if (input) input.checked = true;
    goStep(2);
    setTimeout(function () { $('#book').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 60);
  });

  /* ---------- Booking widget (sends nothing; ends in a wa.me link) ---------- */
  var booker = $('#booker'), daysEl = $('#days');
  (function buildDays() {
    var t = istNow(), base = new Date(Date.UTC(t.y, t.m - 1, t.d)), html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(base.getTime() + i * 864e5), wd = dt.getUTCDay();
      var label = (i === 0 ? 'Today, ' : i === 1 ? 'Tomorrow, ' : '') + DAY_NAMES[wd] + ' ' + dt.getUTCDate() + ' ' + MON[dt.getUTCMonth()];
      var closedToday = i === 0 && t.mins >= CLOSE - 30;
      var dis = wd === 0 || closedToday;
      html += '<label class="day"><input type="radio" name="day" value="' + esc(label) + '"' + (dis ? ' disabled' : '') + '>' +
        '<span><small>' + (i === 0 ? 'Today' : DAY_NAMES[wd].slice(0, 3)) + '</small><b>' + dt.getUTCDate() + '</b><small>' + MON[dt.getUTCMonth()] + '</small></span>' +
        (dis ? '<span class="sr-only">' + (wd === 0 ? ' (Sunday, not in the listed hours)' : ' (too late today)') + '</span>' : '') + '</label>';
    }
    daysEl.innerHTML = html;
  })();
  var step = 1;
  function goStep(n) {
    step = n;
    $$('.step', booker).forEach(function (s) {
      var on = +s.getAttribute('data-step') === n;
      s.classList.toggle('is-active', on);
      if (on) anim(s, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE, fill: 'backwards' });
    });
    $$('.pip', booker).forEach(function (p) { p.classList.toggle('is-on', +p.getAttribute('data-pip') <= n); });
    $$('.step__err', booker).forEach(function (e) { e.hidden = true; });
    updateLink();
  }
  function val(name) { var i = $('input[name="' + name + '"]:checked', booker); return i ? i.value : ''; }
  function valid(n) {
    if (n === 1) return !!val('treatment');
    if (n === 2) return !!val('day') && !!val('session');
    return true;
  }
  $$('[data-next]', booker).forEach(function (b) {
    b.addEventListener('click', function () {
      if (!valid(step)) { $('.step.is-active .step__err', booker).hidden = false; return; }
      goStep(step + 1);
      var first = $('.step.is-active input:not(:disabled)', booker); if (first) first.focus({ preventScroll: true });
    });
  });
  $$('[data-back]', booker).forEach(function (b) { b.addEventListener('click', function () { goStep(step - 1); }); });
  function updateLink() {
    var name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    var lines = ['Hello Maria Dental, I would like to book a visit.'];
    if (val('treatment')) lines.push('Treatment: ' + val('treatment'));
    if (val('day')) lines.push('Day: ' + val('day'));
    if (val('session')) lines.push('Session: ' + val('session'));
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    $('#wa-go').href = wa(lines.join('\n'));
    var s = $('#summary');
    s.innerHTML = val('treatment') ? '<strong>' + esc(val('treatment')) + '</strong>' + (val('day') ? ', ' + esc(val('day')) : '') + (val('session') ? ', ' + esc(val('session').toLowerCase()) : '') : '';
  }
  booker.addEventListener('input', updateLink);
  booker.addEventListener('change', function () { updateLink(); $$('.step__err', booker).forEach(function (e) { e.hidden = true; }); });
  booker.addEventListener('submit', function (e) { e.preventDefault(); });
  updateLink();

  /* ---------- Chat bubble: scripted AI receptionist demo, facts only, no network ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), form = $('#chat-form'), input = $('#chat-in');
  var FALLBACK = "I'll pass this to the front desk, or tap WhatsApp to message the clinic now: " + PHONE_LABEL + '.';
  var ANSWERS = [
    { k: /(time|timing|hour|open|close|when)/, a: 'The clinic lists ' + HOURS_TEXT + ' Another listing shows 9:30 AM to 5:30 PM, so please call to confirm timings before you travel.' },
    { k: /sunday/, a: 'The listed hours are Monday to Saturday. Sunday is not listed, so please call ' + PHONE_LABEL + ' to confirm.' },
    { k: /(implant|missing tooth|missing teeth|replace)/, a: 'Yes, the clinic lists dental implants. The dentist checks your gums and bone first and explains the plan. Tap Book to choose a day.' },
    { k: /(brace|orthodon|crooked|align|straight)/, a: 'Yes, the clinic lists braces. The dentist explains your own plan after an examination. Tap Book to choose a day.' },
    { k: /(scan|intraoral|impression|digital)/, a: 'Yes, the clinic lists intraoral scanning: a handheld scanner takes a digital 3D record of your teeth instead of a putty impression.' },
    { k: /(treatment|service|offer|do you do|speciali)/, a: 'The clinic lists dental implants, braces and intraoral scanning. For anything else, ask the front desk on WhatsApp: ' + PHONE_LABEL + '.' },
    { k: /(doctor|dentist|arun|francis|who)/, a: 'The doctor listed for the clinic is Dr. Arun Francis.' },
    { k: /(where|address|location|direction|map|reach|find)/, a: 'The clinic is at ' + ADDRESS + '. Open the Visit section for a Google Maps link.' },
    { k: /(book|appointment|slot|visit)/, a: 'Use the Book section: pick a treatment, a day and morning or afternoon, then it opens WhatsApp with your details. Nothing is sent until you press send.' },
    { k: /(phone|call|number|contact|whatsapp)/, a: 'Mobile and WhatsApp: ' + PHONE_LABEL + '. Clinic phone: ' + LANDLINE_LABEL + '. Email: ' + EMAIL + '.' },
    { k: /(email|mail)/, a: 'The clinic email is ' + EMAIL + '.' },
    { k: /(year|experience|since|how long|old)/, a: 'Maria Dental Speciality Centre describes about 16 years of service in Ollur.' }
  ];
  function reply(q) {
    var s = q.toLowerCase();
    if (/(cost|fee|charge|rate|how much|expens|price)/.test(s)) return 'Fees are not listed here. ' + FALLBACK;
    for (var i = 0; i < ANSWERS.length; i++) if (ANSWERS[i].k.test(s)) return ANSWERS[i].a;
    return FALLBACK;
  }
  function addMsg(text, who) {
    var m = document.createElement('p');
    m.className = 'msg msg--' + who;
    m.textContent = text;
    log.appendChild(m);
    anim(m, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE, fill: 'backwards' });
    log.scrollTop = log.scrollHeight;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg(q, 'me');
    setTimeout(function () { addMsg(reply(q), 'bot'); }, reduced ? 0 : 450);
  }
  var greeted = false;
  function setChat(open) {
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!greeted) { greeted = true; addMsg('Hello, this is a demo receptionist for Maria Dental Speciality Centre. Ask about timings, treatments or how to find the clinic.', 'bot'); }
      anim(chatPanel, [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE, fill: 'backwards' });
      input.focus({ preventScroll: true });
    }
  }
  fab.addEventListener('click', function () { setChat(chatPanel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); fab.focus(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });

  /* Keep the bubble out of the way of the hero buttons and the booking form on small screens */
  if ('IntersectionObserver' in window) {
    var inView = {};
    var tuck = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { inView[en.target.id] = en.isIntersecting; });
      chat.classList.toggle('is-tucked', (inView.top || inView.book) && window.matchMedia('(max-width: 900px)').matches && chatPanel.hidden);
    }, { threshold: 0.15 });
    tuck.observe($('#top')); tuck.observe($('#book'));
  }
})();
