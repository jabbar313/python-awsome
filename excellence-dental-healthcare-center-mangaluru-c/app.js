/* Excellence Dental Healthcare Center: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Everything on the page is readable without it. */
(function () {
  'use strict';

  var PHONE = '919008008040';
  var TEL = '+919008008040';
  var PHONE_SHOWN = '+91 90 08 008 040';
  var CLINIC = 'Excellence Dental Healthcare Center';
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=Excellence%20Dental%20Healthcare%20Center%20Mangalore';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.2,.7,.2,1)';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var wa = function (text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); };

  /* ---------- sticky header state ---------- */
  var header = $('#header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- scroll reveals (Web Animations; nothing is hidden before an element is reached) ---------- */
  var canAnimate = !reduce && 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function';
  function rise(el, delay, dist, dur) {
    el.animate([{ opacity: 0, transform: 'translateY(' + dist + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: dur, delay: delay, easing: EASE, fill: 'backwards' });
  }
  if (canAnimate) {
    var revealIO = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      batch.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left; });
      batch.forEach(function (el, i) { revealIO.unobserve(el); rise(el, i * 90, 28, 850); });
    }, { threshold: 0 });
    $$('.reveal').forEach(function (el) { revealIO.observe(el); });

    /* treatment tiles rise one by one (about 260 ms apart) as the grid scrolls in */
    var tileIO = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      batch.sort(function (a, b) { var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return (ra.top - rb.top) || (ra.left - rb.left); });
      batch.forEach(function (el, i) { tileIO.unobserve(el); rise(el, i * 260, 36, 760); });
    }, { threshold: 0 });
    $$('.tx').forEach(function (el) { tileIO.observe(el); });
  }

  /* ---------- founder timeline progress line ---------- */
  var tl = $('#timeline');
  if (tl && !reduce) {
    var tlTick = function () {
      var r = tl.getBoundingClientRect();
      var p = (window.innerHeight * 0.7 - r.top) / r.height;
      tl.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
    };
    window.addEventListener('scroll', tlTick, { passive: true });
    window.addEventListener('resize', tlTick);
    tlTick();
  }

  /* ---------- treatment filter ---------- */
  var tiles = $$('.tx');
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { var on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var shown = [];
      tiles.forEach(function (t) { var ok = f === 'all' || t.getAttribute('data-cat') === f; t.hidden = !ok; if (ok) shown.push(t); });
      if (!reduce && typeof Element.prototype.animate === 'function') shown.forEach(function (t, i) { rise(t, i * 60, 16, 420); });
    });
  });

  /* ---------- treatment side sheet ---------- */
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, closeTimer = null, current = null;
  function openSheet(tile) {
    clearTimeout(closeTimer);
    current = tile;
    var name = $('.tx__name', tile).textContent;
    $('#sheet-num').textContent = 'Treatment ' + $('.tx__num', tile).textContent + ' of 12';
    $('#sheet-title').textContent = name;
    $('#sheet-body').innerHTML = $('.tx__more', tile).innerHTML;
    $('#sheet-wa').href = wa('Hello ' + CLINIC + ', I have a question about ' + name + '.');
    lastFocus = document.activeElement;
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('is-open'); }); });
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet(keepFocus) {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () { sheet.hidden = true; }, reduce ? 0 : 420);
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  tiles.forEach(function (t) { $('.tx__open', t).addEventListener('click', function () { openSheet(t); }); });
  $$('[data-close]', sheet).forEach(function (b) { b.addEventListener('click', function () { closeSheet(); }); });
  document.addEventListener('keydown', function (e) {
    if (sheet.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); }
    if (e.key === 'Tab') {
      var f = $$('button, a[href]', panel).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#sheet-book').addEventListener('click', function () {
    var name = current ? $('.tx__name', current).textContent : '';
    closeSheet(true);
    var input = $$('input[name="treatment"]').filter(function (i) { return i.value === name; })[0];
    if (input) { input.checked = true; input.dispatchEvent(new Event('change', { bubbles: true })); goStep(2); }
    $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- clinic photo lightbox ---------- */
  var lb = $('#lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbOpener = null;
    $$('.shot__link').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        lbOpener = a;
        var src = $('img', a);
        var img = new Image();
        img.className = 'lightbox__img';
        img.src = a.getAttribute('href');
        img.width = src.getAttribute('width'); img.height = src.getAttribute('height');
        img.alt = src.alt;
        var media = $('#lb-media'); media.innerHTML = ''; media.appendChild(img);
        $('#lb-cap').textContent = a.parentNode.querySelector('figcaption').textContent;
        lb.showModal();
        $('.lightbox__close', lb).focus();
      });
    });
    $('.lightbox__close', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('close', function () { if (lbOpener) lbOpener.focus({ preventScroll: true }); });
  }

  /* ---------- 3-step booking (builds a wa.me link, sends nothing) ---------- */
  var form = $('#book-form');
  var optsBox = $('#tx-opts');
  tiles.forEach(function (t) {
    var name = $('.tx__name', t).textContent;
    var l = document.createElement('label'); l.className = 'opt';
    l.innerHTML = '<input type="radio" name="treatment"><span></span>';
    $('input', l).value = name; $('span', l).textContent = name;
    optsBox.appendChild(l);
  });

  var IST = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  var daysBox = $('#days');
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  for (var i = 0; i < 14; i++) {
    var d = new Date(IST.getFullYear(), IST.getMonth(), IST.getDate() + i);
    var label = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : WD[d.getDay()].slice(0, 3);
    var value = WD[d.getDay()] + ', ' + d.getDate() + ' ' + MO[d.getMonth()] + ' ' + d.getFullYear();
    var l = document.createElement('label'); l.className = 'day';
    l.innerHTML = '<input type="radio" name="day"><span><small></small><strong></strong><em></em></span>';
    $('input', l).value = value;
    $('small', l).textContent = label; $('strong', l).textContent = d.getDate(); $('em', l).textContent = MO[d.getMonth()].slice(0, 3);
    daysBox.appendChild(l);
  }

  var steps = $$('.step', form), dots = $$('.booker__steps li');
  function val(n) { var x = $('input[name="' + n + '"]:checked', form); return x ? x.value : ''; }
  function goStep(n) {
    steps.forEach(function (s) { var on = s.getAttribute('data-step') === String(n); s.hidden = !on; s.classList.toggle('is-active', on); });
    dots.forEach(function (d) { d.classList.toggle('is-on', +d.getAttribute('data-dot') <= n); });
    sync();
  }
  var go = $('#wa-go'), nameIn = $('#b-name'), phoneIn = $('#b-phone'), summary = $('#b-summary');
  function sync() {
    $('[data-step="1"] [data-next]', form).disabled = !val('treatment');
    $('[data-step="2"] [data-next]', form).disabled = !(val('day') && val('session'));
    var name = nameIn.value.trim(), phone = phoneIn.value.trim();
    var ok = name.length >= 2 && phone.replace(/\D/g, '').length >= 10;
    var msg = 'Hello ' + CLINIC + ', I would like to book an appointment.\n' +
      'Treatment: ' + val('treatment') + '\nPreferred day: ' + val('day') + '\nSession: ' + val('session') +
      '\nName: ' + name + '\nPhone: ' + phone;
    go.href = ok ? wa(msg) : 'https://wa.me/' + PHONE;
    go.classList.toggle('is-disabled', !ok);
    go.setAttribute('aria-disabled', ok ? 'false' : 'true');
    summary.innerHTML = '';
    if (val('treatment')) {
      [['Treatment', val('treatment')], ['Day', val('day')], ['Session', val('session')]].forEach(function (p) {
        if (!p[1]) return;
        var row = document.createElement('div'); row.innerHTML = '<b></b> '; $('b', row).textContent = p[0] + ':';
        row.appendChild(document.createTextNode(p[1])); summary.appendChild(row);
      });
    }
  }
  form.addEventListener('change', sync);
  form.addEventListener('input', sync);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(+b.closest('.step').getAttribute('data-step') + 1); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(+b.closest('.step').getAttribute('data-step') - 1); }); });
  go.addEventListener('click', function (e) { if (go.classList.contains('is-disabled')) { e.preventDefault(); (nameIn.value.trim().length < 2 ? nameIn : phoneIn).focus(); } });
  sync();

  /* ---------- AI receptionist demo (scripted, answers only from the clinic's own facts) ---------- */
  var chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), cin = $('#chat-in');
  var waLink = '<a href="' + wa('Hello ' + CLINIC + ', I have a question.') + '" target="_blank" rel="noopener">WhatsApp</a>';
  var FRONT = "I'll pass this to the front desk, or tap " + waLink + ' to ask the clinic directly.';
  var RULES = [
    [/(\bprice|\bcost|\bfees?\b|\bcharge|\brates?\b|how much|\brs\b|rupee|₹|discount)/, "Fees aren't listed on their website. " + FRONT],
    [/(timing|hour|open|close|when|sunday|saturday|today|tomorrow|time)/, "Their current website doesn't list timings, so please call <a href=\"tel:" + TEL + "\">" + PHONE_SHOWN + "</a> to confirm timings, or tap " + waLink + '.'],
    [/(where|address|locat|direction|map|reach|route|landmark)/, CLINIC + ' is in Mangaluru, Karnataka, in the heart of Mangalore. <a href="' + MAPS + '" target="_blank" rel="noopener">Open in Google Maps</a>.'],
    [/(book|appointment|slot|visit|consult)/, 'Use the booking form on this page: pick a treatment, a day and a session, and it opens WhatsApp with your details ready to send. Or message ' + waLink + ' at ' + PHONE_SHOWN + '.'],
    [/(phone|call|number|contact|whatsapp|email|mail)/, 'Mobile and WhatsApp: <a href="tel:' + TEL + '">' + PHONE_SHOWN + '</a>. Email: <a href="mailto:excellencedental@gmail.com">excellencedental@gmail.com</a>.'],
    [/(ortho|brace|align|invisalign|crooked|straight|bite)/, 'Orthodontics is with Dr Siddharth Shetty, Orthodontist. His page says he is Invisalign&trade; certified and trained in micro-implants and lingual orthodontics. The founder, Dr V. Surendra Shetty, is an orthodontist too.'],
    [/(root canal|rct|microscope|endo)/, 'Root canal treatment is done under the microscope, and their site lists single visit root canal treatment. Dr Karthik Shetty and Dr Raksha Bhat are the endodontists on the team.'],
    [/(implant|missing tooth|missing teeth|lost tooth)/, 'They describe comprehensive dental implant solutions. Dr Karthik Shetty is specialized in Endodontics and Oral Implantology.'],
    [/(child|kid|children|son|daughter|baby|paedo|pedo|pediatric)/, 'Child dentistry is on their list. Dr Nanditha Hegde is the paedodontist on the team.'],
    [/(gum|bleed|perio|scaling|cleaning)/, 'Gum care (periodontics), dental cleaning and scaling are on their list. Dr Mranali Shetty is the periodontist.'],
    [/(surgery|surgeon|wisdom|extract|impaction|frenectom|orthognathic)/, 'Minor oral surgery, including extractions and impactions, is with Dr Arvind Ramanathan, Oral Surgeon.'],
    [/(crown|bridge|denture|prosth|\bcaps?\b)/, 'Crowns, bridges and dentures come under prosthodontics, with Dr Sudhakar Bhat, Prosthodontist.'],
    [/(whiten|veneer|cosmetic|smile|aesthetic|colour|color|yellow)/, 'Cosmetic dentistry, tooth whitening and dental veneers are all on their treatment list. Which one suits you is for the dentist to say: ' + FRONT],
    [/(founder|surendra|history|since|1974|started|establish)/, 'Dr V. Surendra Shetty founded Excellence in 1974. He is a former Pro Vice Chancellor of Manipal University and a former Dean of Manipal College of Dental Sciences, Mangalore. <a href="#founder">Read his story</a>.'],
    [/(doctor|dentist|team|specialist|who)/, 'Team Excellence: Dr V. Surendra Shetty (founder, orthodontist), Dr Siddharth Shetty (orthodontist), Dr Karthik Shetty (endodontics and oral implantology), Dr Sudhakar Bhat (prosthodontist), Dr Arvind Ramanathan (oral surgeon), Dr Mranali Shetty (periodontist), Dr Raksha Bhat (endodontist) and Dr Nanditha Hegde (paedodontist).'],
    [/(treatment|service|offer|do you do|provide|procedure)/, 'Their treatments: General Dentistry, Orthodontics, Root Canal Treatment, Dental Implants, Cosmetic Dentistry, Tooth Whitening, Dental Veneers, Prosthodontics, Periodontics, Child Dentistry, Minor Oral Surgery and Micro Dentistry. Ask me about any of them.'],
    [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, 'Hello! Ask me about treatments, doctors, location or booking at ' + CLINIC + '.'],
    [/(thank|\bok\b|okay|great)/, "You're welcome. If you need anything else, I'm here."]
  ];
  function reply(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(s)) return RULES[i][1];
    return FRONT;
  }
  function add(html, who) {
    var m = document.createElement('div'); m.className = 'msg msg--' + who;
    var p = document.createElement('p');
    if (who === 'me') p.textContent = html; else p.innerHTML = html;
    m.appendChild(p); log.appendChild(m); log.scrollTop = log.scrollHeight;
    return m;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    add(q, 'me');
    var t = add('Typing...', 'bot'); t.classList.add('msg--typing');
    setTimeout(function () { t.remove(); add(reply(q), 'bot'); }, reduce ? 150 : 650);
  }
  var greeted = false;
  function setChat(open) {
    cpanel.hidden = !open;
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && !greeted) { greeted = true; add('Hello! I can answer questions about ' + CLINIC + ': treatments, doctors, location and booking. What would you like to know?', 'bot'); }
    if (open) cin.focus({ preventScroll: true });
  }
  fab.addEventListener('click', function () { setChat(cpanel.hidden); });
  $('#chat-x').addEventListener('click', function () { setChat(false); fab.focus(); });
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); ask(cin.value); cin.value = ''; });
  $$('#chat-quick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpanel.hidden && sheet.hidden) setChat(false); });

  /* on phones, keep the chat bubble out of the way of the cover CTAs and the booking form */
  var bookerSeen = false;
  function tuckChat() {
    var phone = window.innerWidth <= 760;
    var tucked = phone && cpanel.hidden && (window.scrollY < window.innerHeight * 0.6 || bookerSeen);
    chat.classList.toggle('is-tucked', tucked);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { bookerSeen = e.isIntersecting; }); tuckChat(); }, { threshold: 0.25 }).observe($('#booker'));
  }
  window.addEventListener('scroll', tuckChat, { passive: true });
  window.addEventListener('resize', tuckChat);
  tuckChat();
})();
