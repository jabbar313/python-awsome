/* Dentcraft Multispecialty Dental Clinic: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Everything on the page is readable without it. */
(function () {
  'use strict';

  var WA = '919037214726';
  var TEL = '+919037214726';
  // Real hours (sources): Mon-Sat 9:30 AM-6 PM, Sun 3-6 PM. Minutes from midnight, Asia/Kolkata.
  var HOURS = { 0: [900, 1080], 1: [570, 1080], 2: [570, 1080], 3: [570, 1080], 4: [570, 1080], 5: [570, 1080], 6: [570, 1080] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22,.8,.22,1)';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- time helpers (Asia/Kolkata) ---------- */
  function kolkata() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    var h = parseInt(parts.hour, 10) % 24;
    return { y: +parts.year, m: +parts.month, d: +parts.day, wd: wd, min: h * 60 + parseInt(parts.minute, 10) };
  }
  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM';
    var hh = h % 12 || 12;
    return hh + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap;
  }
  function span(day) { var r = HOURS[day]; return fmt(r[0]) + ' to ' + fmt(r[1]); }
  function status() {
    var n = kolkata(), r = HOURS[n.wd];
    if (n.min >= r[0] && n.min < r[1]) return { open: true, text: 'Open now, until ' + fmt(r[1]) };
    if (n.min < r[0]) return { open: false, text: 'Closed now, opens today at ' + fmt(r[0]) };
    for (var i = 1; i <= 7; i++) {
      var d = (n.wd + i) % 7;
      return { open: false, text: 'Closed now, opens ' + (i === 1 ? 'tomorrow' : DAYS[d]) + ' at ' + fmt(HOURS[d][0]) };
    }
  }

  /* ---------- open badge + today's hours ---------- */
  function paintStatus() {
    var s = status(), n = kolkata();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      el.classList.add('is-live');
      $('.status__text', el).textContent = s.text;
    });
    $$('[data-today-hours]').forEach(function (el) { el.textContent = DAYS[n.wd] + ', ' + span(n.wd); });
    $$('#week li').forEach(function (li) {
      var today = +li.getAttribute('data-day') === n.wd;
      li.classList.toggle('is-today', today);
      if (today) li.setAttribute('aria-current', 'date'); else li.removeAttribute('aria-current');
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- banner height -> layout offset ---------- */
  var bannerWrap = $('.banner-wrap');
  function syncBanner() { document.documentElement.style.setProperty('--bh', bannerWrap.offsetHeight + 'px'); }
  syncBanner();
  if ('ResizeObserver' in window) new ResizeObserver(syncBanner).observe(bannerWrap);
  else window.addEventListener('resize', syncBanner);

  /* ---------- header shadow once the hero scrolls away ---------- */
  var head = $('.site-head'), hero = $('.hero');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { head.classList.toggle('is-stuck', !e[0].isIntersecting); }, { rootMargin: '-140px 0px 0px 0px' }).observe(hero);
  }

  /* ---------- motion helpers (WAAPI, fill backwards: nothing is hidden by CSS) ---------- */
  function rise(el, delay, dist, dur) {
    if (reduce || !el.animate) return;
    var a = el.animate([{ opacity: 0, transform: 'translateY(' + (dist || 28) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: dur || 800, delay: delay || 0, easing: EASE, fill: 'backwards' });
    // safety net: whatever happens, the element is fully shown 2.6 s after its start
    setTimeout(function () { try { a.finish(); } catch (e) { /* already done */ } }, (delay || 0) + 2600);
  }

  // hero entrance on load
  $$('[data-hero]').forEach(function (el, i) { rise(el, 80 + i * 110, 22, 900); });

  // scroll reveals for elements that start below the fold
  var revealIO = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      revealIO.unobserve(e.target);
      rise(e.target, 0, 30, 850);
    });
  }, { rootMargin: '0px 0px 12% 0px' }) : null;
  $$('[data-reveal]').forEach(function (el) {
    if (!revealIO) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave it
    revealIO.observe(el);
  });

  /* ---------- visit-reason tiles: staggered rise, filter, side sheet ---------- */
  var tiles = $$('.tile');
  var grid = $('#tiles');
  if ('IntersectionObserver' in window && !reduce && grid.getBoundingClientRect().top > window.innerHeight * 0.6) {
    var tileIO = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      tileIO.disconnect();
      tiles.filter(function (t) { return !t.hidden; }).forEach(function (t, i) { rise(t, i * 260, 46, 760); });
    }, { rootMargin: '0px 0px 4% 0px' });
    tileIO.observe(grid);
  }

  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.getAttribute('data-cat') === f;
        t.hidden = !show;
        if (show) rise(t, shown++ * 90, 18, 500);
      });
    });
  });

  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastTile = null, currentReason = '';
  function openSheet(tile) {
    lastTile = tile;
    var btn = $('.tile__btn', tile);
    currentReason = $('.tile__title', tile).textContent.trim();
    $('#sheet-title').textContent = currentReason;
    $('.sheet__short', sheet).textContent = $('.tile__short', tile).textContent.trim();
    $('.sheet__body', sheet).innerHTML = $('.tile__more', tile).innerHTML;
    $('.sheet__ic', sheet).innerHTML = $('.tile__ic', tile).innerHTML;
    $('[data-book]', sheet).setAttribute('data-book', tile.getAttribute('data-id'));
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    if (!reduce && panel.animate) {
      var mobile = window.matchMedia('(max-width: 760px)').matches;
      panel.animate([{ transform: mobile ? 'translateY(100%)' : 'translateX(100%)' }, { transform: 'none' }], { duration: 480, easing: EASE });
      $('.sheet__backdrop', sheet).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    }
    $('.sheet__close', sheet).focus({ preventScroll: true });
    btn.setAttribute('aria-expanded', 'true');
  }
  function closeSheet(returnFocus) {
    if (sheet.hidden) return;
    panel.getAnimations && panel.getAnimations().forEach(function (a) { a.cancel(); });
    sheet.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastTile) {
      var b = $('.tile__btn', lastTile);
      b.setAttribute('aria-expanded', 'false');
      if (returnFocus !== false) b.focus({ preventScroll: true });
    }
  }
  tiles.forEach(function (t) { $('.tile__btn', t).addEventListener('click', function () { openSheet(t); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) { e.preventDefault(); closeSheet(); }
    if (e.key === 'Tab' && !sheet.hidden) {
      var f = $$('button, a[href]', panel);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('[data-book]', sheet).addEventListener('click', function () {
    var reason = currentReason;
    closeSheet(false);
    var input = $$('input[name="reason"]').filter(function (i) { return i.value === reason; })[0];
    if (input) input.checked = true;
    goStep(2);
    $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- booking widget: reason -> day + session -> name/phone -> wa.me ---------- */
  var form = $('#booker');
  var steps = $$('.step', form);
  var dayBox = $('#days');
  var today = kolkata();
  for (var i = 0; i < 14; i++) {
    var dt = new Date(Date.UTC(today.y, today.m - 1, today.d + i));
    var wd = dt.getUTCDay();
    var label = DAYS[wd] + ' ' + dt.getUTCDate() + ' ' + dt.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
    var lab = document.createElement('label');
    lab.className = 'day';
    lab.innerHTML = '<input type="radio" name="day" value="' + label + '" data-wd="' + wd + '" data-offset="' + i + '">' +
      '<span><b>' + (i === 0 ? 'Today' : i === 1 ? 'Tmrw' : DAYS[wd].slice(0, 3)) + '</b><strong>' + dt.getUTCDate() + '</strong><i>' +
      dt.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }) + '</i></span>';
    lab.setAttribute('aria-label', (i === 0 ? 'Today, ' : '') + label);
    dayBox.appendChild(lab);
  }
  var sessions = $$('input[name="session"]');
  function sessionOK(s, day) {
    var wdN = +day.getAttribute('data-wd'), r = HOURS[wdN];
    var st = +s.getAttribute('data-start'), en = +s.getAttribute('data-end');
    if (st < r[0] || en > r[1]) return false; // outside that day's hours (Sunday mornings)
    if (+day.getAttribute('data-offset') === 0 && kolkata().min >= en) return false; // already over today
    return true;
  }
  function refreshDays() {
    $$('input[name="day"]').forEach(function (d) {
      var any = sessions.some(function (s) { return sessionOK(s, d); });
      d.disabled = !any;
      if (!any && d.checked) d.checked = false;
    });
  }
  function refreshSessions() {
    var day = $('input[name="day"]:checked');
    sessions.forEach(function (s) {
      s.disabled = day ? !sessionOK(s, day) : false;
      if (s.disabled && s.checked) s.checked = false;
    });
  }
  refreshDays();
  dayBox.addEventListener('change', refreshSessions);

  function goStep(n) {
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    $$('.progress li', form).forEach(function (li) { li.classList.toggle('is-on', +li.getAttribute('data-dot') <= n); });
    if (n === 2) { refreshDays(); refreshSessions(); }
    if (n === 3) buildLink();
    var active = steps[n - 1];
    if (!reduce && active.animate) active.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
  }
  function err(id, msg) { $('#' + id).textContent = msg || ''; }
  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      var n = +b.closest('.step').getAttribute('data-step');
      if (n === 1) {
        if (!$('input[name="reason"]:checked')) return err('err-1', 'Choose what the visit is for.');
        err('err-1'); goStep(2);
      } else if (n === 2) {
        if (!$('input[name="day"]:checked')) return err('err-2', 'Choose a day.');
        if (!$('input[name="session"]:checked')) return err('err-2', 'Choose a part of the day.');
        err('err-2'); goStep(3);
      }
    });
  });
  $$('[data-back]', form).forEach(function (b) {
    b.addEventListener('click', function () { goStep(+b.closest('.step').getAttribute('data-step') - 1); });
  });

  var nameIn = $('#b-name'), phoneIn = $('#b-phone'), waGo = $('#wa-go');
  function val(sel) { var el = $(sel); return el ? el.value : ''; }
  function phoneValid(p) { var d = p.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''); return /^[6-9]\d{9}$/.test(d); }
  function buildLink() {
    var reason = val('input[name="reason"]:checked'), day = val('input[name="day"]:checked'), sess = val('input[name="session"]:checked');
    var name = nameIn.value.trim(), phone = phoneIn.value.trim();
    var lines = ['Hello Dentcraft, I would like to book a visit.'];
    if (reason) lines.push('Reason: ' + reason);
    if (day) lines.push('Day: ' + day);
    if (sess) lines.push('Session: ' + sess);
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    lines.push('Please confirm a time. Thank you.');
    waGo.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var sum = $('#summary');
    sum.innerHTML = '';
    [['Visit', reason], ['Day', day], ['Session', sess]].forEach(function (p) {
      if (!p[1]) return;
      var row = document.createElement('div');
      var b = document.createElement('b'); b.textContent = p[0] + ': ';
      row.appendChild(b); row.appendChild(document.createTextNode(p[1]));
      sum.appendChild(row);
    });
  }
  [nameIn, phoneIn].forEach(function (el) { el.addEventListener('input', function () { buildLink(); if (el === phoneIn) { phoneIn.removeAttribute('aria-invalid'); err('err-phone'); } }); });
  form.addEventListener('change', buildLink);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  waGo.addEventListener('click', function (e) {
    if (!nameIn.value.trim()) { e.preventDefault(); nameIn.focus(); err('err-phone', 'Add the name the visit is for.'); return; }
    if (!phoneValid(phoneIn.value)) { e.preventDefault(); phoneIn.setAttribute('aria-invalid', 'true'); phoneIn.focus(); err('err-phone', 'Enter a 10-digit mobile number.'); }
  });

  /* ---------- AI receptionist demo (scripted, answers only from the facts) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), cin = $('#chat-in');
  var FALLBACK = 'I\'ll pass this to the front desk, or tap <a href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Dentcraft, I have a question.') + '" target="_blank" rel="noopener">WhatsApp</a> to ask them directly.';
  function answer(q) {
    var t = q.toLowerCase();
    if (/brace|align|implant|root canal|\brct\b|clean|scal|whiten|crown|cap\b|extract|remov|wisdom|denture|filling|x-?ray|fee|cost|charge|price|rate|insur|park|child|kid|emergenc/.test(t)) return FALLBACK;
    if (/sunday|\bsun\b/.test(t)) return 'Yes. On Sundays Dentcraft is open from 3 PM to 6 PM.';
    if (/time|timing|hour|open|close|when|today|now/.test(t)) return 'Dentcraft is open Monday to Saturday, 9:30 AM to 6 PM, and Sunday, 3 PM to 6 PM. Right now: ' + status().text + '.';
    if (/where|address|locat|direction|map|reach|route|landmark|paramelpad|guru/.test(t)) return 'Ground Floor, Guru Complex, Main Road, Paramelpady, Thrissur, Kerala 679106. The Find us section has a Google Maps link.';
    if (/call|phone|number|contact|whatsapp|mobile/.test(t)) return 'You can call or WhatsApp the clinic on <a href="tel:' + TEL + '">+91 90372 14726</a>.';
    if (/mail/.test(t)) return 'The clinic\'s email is <a href="mailto:dentcraftotp@gmail.com">dentcraftotp@gmail.com</a>.';
    if (/doctor|dentist|arun|\bdr\b/.test(t)) return 'Dr. Arun V. is the dentist at Dentcraft Multispecialty Dental Clinic.';
    if (/book|appoint|slot|visit|consult/.test(t)) return 'Use the booking form on this page: pick a reason, a day and a part of the day, and it opens WhatsApp with your details filled in. The clinic then confirms a time.';
    if (/^(hi|hello|hey|hai|namaste|good (morning|afternoon|evening))\b/.test(t.trim())) return 'Hello! Ask me about timings, the address or booking a visit.';
    if (/thank/.test(t)) return 'You are welcome. Take care!';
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
    var typing = addMsg('Typing...', 'bot');
    typing.classList.add('msg--typing');
    setTimeout(function () { typing.classList.remove('msg--typing'); typing.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, 550);
  }
  function setChat(open) {
    cpanel.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { if (!reduce && cpanel.animate) cpanel.animate([{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE }); cin.focus({ preventScroll: true }); }
  }
  fab.addEventListener('click', function () { setChat(cpanel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); fab.focus(); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(cin.value); cin.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpanel.hidden && sheet.hidden) { setChat(false); fab.focus(); } });

  // On phones, tuck the bubble away while the hero or the booking form is on screen so it never covers them.
  if ('IntersectionObserver' in window) {
    var inView = { hero: true, book: false };
    var tuck = function () { chat.classList.toggle('is-tucked', (inView.hero || inView.book) && cpanel.hidden); };
    new IntersectionObserver(function (e) { inView.hero = e[0].isIntersecting; tuck(); }, { rootMargin: '0px 0px -35% 0px' }).observe(hero);
    new IntersectionObserver(function (e) { inView.book = e[0].isIntersecting; tuck(); }, { threshold: 0.15 }).observe($('#booker'));
  }
})();
