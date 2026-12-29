/* Dr Nevin's and Dr Jefna's Family Dental Clinic: concept preview by Tayhami Labs.
   Vanilla JS, no network. Everything works without this file; it only adds behaviour. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '919846446333';
  const PHONE = '+91 98464 46333';
  const GREETING = 'Hello Dr Nevin’s and Dr Jefna’s Family Dental Clinic, I would like to book a visit.';
  const EASE = 'cubic-bezier(.32,.72,0,1)';

  /* ---------- fixed top stack height ---------- */
  const stack = $('#topstack');
  const setStack = () => document.documentElement.style.setProperty('--stack-h', Math.ceil(stack.getBoundingClientRect().height) + 'px');
  setStack();
  if ('ResizeObserver' in window) new ResizeObserver(setStack).observe(stack);
  else addEventListener('resize', setStack);

  /* ---------- hours (Asia/Kolkata): Mon to Sat 9:00 to 21:00, Sunday closed ---------- */
  const OPEN = 9 * 60, CLOSE = 21 * 60;
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function nowIST() {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', weekday: 'short' })
      .formatToParts(new Date()).reduce((o, p) => (o[p.type] = p.value, o), {});
    const y = +parts.year, m = +parts.month, d = +parts.day;
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return { y, m, d, dow, min: (+parts.hour) * 60 + (+parts.minute) };
  }
  const isOpenDay = dow => dow !== 0;
  function status() {
    const t = nowIST();
    if (isOpenDay(t.dow) && t.min >= OPEN && t.min < CLOSE) return { open: true, text: 'Open now, until 9 PM' };
    if (isOpenDay(t.dow) && t.min < OPEN) return { open: false, text: 'Closed now, opens today at 9 AM' };
    let n = (t.dow + 1) % 7, label = 'tomorrow';
    if (!isOpenDay(n)) { n = (n + 1) % 7; label = DAYS[n]; }
    return { open: false, text: `Closed now, opens ${label} at 9 AM` };
  }
  function paintStatus() {
    const s = status();
    $$('[data-status]').forEach(el => { el.textContent = s.text; el.classList.toggle('is-open', s.open); el.classList.toggle('is-closed', !s.open); });
    const dow = nowIST().dow;
    $$('.hours__table tr').forEach(tr => tr.classList.toggle('is-today', +tr.dataset.day === dow));
    return s;
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- reveal on scroll (WAAPI; elements are visible by default) ---------- */
  function rise(el, delay = 0, dist = 26, dur = 900) {
    if (reduce || !el.animate) return;
    const a = el.animate([{ opacity: 0, transform: `translateY(${dist}px)` }, { opacity: 1, transform: 'none' }], { duration: dur, delay, easing: EASE, fill: 'backwards' });
    setTimeout(() => { try { a.finish(); } catch (e) { /* already done */ } }, delay + dur + 2600); // safety net
  }
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const sibs = $$('.reveal', e.target.parentElement);
      rise(e.target, Math.max(0, sibs.indexOf(e.target)) * 90 % 450);
    }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('.reveal').forEach(el => io.observe(el));

    /* treatment tiles: rise one by one, about 260 ms apart, when the grid scrolls in */
    const tilesIO = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      tilesIO.disconnect();
      $$('.tile:not([hidden])').forEach((t, i) => rise(t, i * 260, 34, 820));
    }), { threshold: .12 });
    tilesIO.observe($('#tiles'));
  }

  /* ---------- treatment filter ---------- */
  const chips = $$('.chip');
  chips.forEach(c => c.addEventListener('click', () => {
    const f = c.dataset.filter;
    chips.forEach(x => { const on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    let i = 0;
    $$('.tile').forEach(t => {
      const show = f === 'all' || t.dataset.cat === f;
      t.hidden = !show;
      if (show) rise(t, (i++) * 60, 14, 520);
    });
  }));

  /* ---------- treatment side sheet ---------- */
  const TX_VALUE = { rct: 'Root canal treatment', veneers: 'Veneers', gums: 'Gum care', whitening: 'Teeth whitening', implants: 'Dental implants', children: 'Children dentistry and preventive care',
    crowns: 'Bridges and crowns', restorative: 'Restorative care', ortho: 'Orthodontic correction', laser: 'Laser dentistry', smile: 'Smile designing', aligners: 'Clear aligners' };
  const sheet = $('#sheet');
  let lastTrigger = null, sheetTimer = 0, sheetId = null;
  function openSheet(tile, trigger) {
    clearTimeout(sheetTimer);
    sheetId = tile.dataset.id;
    $('#sheet-cat').textContent = $('.tile__cat', tile).textContent;
    $('#sheet-title').textContent = $('.tile__name', tile).textContent;
    $('#sheet-body').innerHTML = $('.tile__more', tile).innerHTML;
    lastTrigger = trigger;
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('is-open')));
    $('#sheet-title').focus({ preventScroll: true });
  }
  function closeSheet(returnFocus = true) {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    clearTimeout(sheetTimer);
    sheetTimer = setTimeout(() => { sheet.hidden = true; }, reduce ? 0 : 420);
    if (returnFocus && lastTrigger) lastTrigger.focus({ preventScroll: true });
  }
  $$('.tile').forEach(t => $('.tile__btn', t).addEventListener('click', e => openSheet(t, e.currentTarget)));
  $$('[data-close]', sheet).forEach(b => b.addEventListener('click', () => closeSheet()));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!sheet.hidden) closeSheet();
    else if (!$('#chat-panel').hidden) toggleChat(false);
  });
  $('#sheet-book').addEventListener('click', () => {
    pickTreatment(TX_VALUE[sheetId]);
    closeSheet(false);
    goStep(2);
    $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- booking widget (sends nothing; ends in a wa.me link) ---------- */
  const form = $('#booker');
  const steps = $$('.step', form);
  const dots = $$('.steps__i', form);
  let current = 1;
  function goStep(n) {
    current = n;
    steps.forEach(s => s.classList.toggle('is-active', +s.dataset.step === n));
    dots.forEach(d => { const k = +d.dataset.dot; d.classList.toggle('is-active', k === n); d.classList.toggle('is-done', k < n); });
    $$('.step__err', form).forEach(e => e.hidden = true);
    update();
  }
  function pickTreatment(v) {
    const r = $$('input[name="treatment"]', form).find(i => i.value === v);
    if (r) r.checked = true;
  }
  // days: today plus the next 13, Sundays disabled, today disabled once closed
  const daysBox = $('#days');
  (function buildDays() {
    const t = nowIST();
    const base = Date.UTC(t.y, t.m - 1, t.d);
    for (let i = 0; i < 14; i++) {
      const d = new Date(base + i * 864e5);
      const dow = d.getUTCDay();
      const value = `${DAYS[dow]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
      const closed = dow === 0 || (i === 0 && t.min >= CLOSE - 30);
      const lab = document.createElement('label');
      lab.className = 'day';
      lab.innerHTML = `<input type="radio" name="day" value="${value}"${closed ? ' disabled' : ''}><span>${i === 0 ? 'Today' : DAYS[dow].slice(0, 3)}<b>${d.getUTCDate()}</b>${MONTHS[d.getUTCMonth()].slice(0, 3)}</span>`;
      lab.querySelector('input').setAttribute('aria-label', value + (closed ? ', closed' : ''));
      daysBox.appendChild(lab);
    }
  })();
  const val = n => { const i = $(`input[name="${n}"]:checked`, form); return i ? i.value : ''; };
  function message() {
    const lines = [GREETING];
    if (val('treatment')) lines.push('Treatment: ' + val('treatment'));
    if (val('clinic')) lines.push('Clinic: ' + val('clinic'));
    if (val('day')) lines.push('Day: ' + val('day'));
    if (val('session')) lines.push('Session: ' + val('session'));
    const name = $('#b-name').value.trim(), phone = $('#b-phone').value.trim();
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    return lines.join('\n');
  }
  function update() {
    $('#wa-go').href = `https://wa.me/${WA}?text=${encodeURIComponent(message())}`;
    const bits = [val('treatment'), val('clinic') && val('clinic') + ' clinic', val('day'), val('session') && val('session').toLowerCase()].filter(Boolean);
    $('#summary').textContent = current === 3 && bits.length ? 'Your request: ' + bits.join(', ') + '.' : '';
  }
  form.addEventListener('change', update);
  form.addEventListener('input', update);
  form.addEventListener('submit', e => e.preventDefault());
  $$('[data-next]', form).forEach(b => b.addEventListener('click', () => {
    if (current === 1 && !val('treatment')) { $('[data-err="1"]', form).hidden = false; return; }
    if (current === 2 && (!val('day') || !val('session'))) { $('[data-err="2"]', form).hidden = false; return; }
    goStep(current + 1);
    const q = $('.step.is-active .step__q', form);
    if (q) { q.setAttribute('tabindex', '-1'); q.focus({ preventScroll: true }); }
  }));
  $$('[data-back]', form).forEach(b => b.addEventListener('click', () => goStep(current - 1)));
  $$('.quick__chip').forEach(a => a.addEventListener('click', () => { pickTreatment(a.dataset.tx); goStep(2); }));
  goStep(1);

  /* ---------- AI receptionist demo (scripted, answers only from the clinic's facts) ---------- */
  const log = $('#chat-log'), panel = $('#chat-panel'), fab = $('#chat-fab');
  const waLink = { href: `https://wa.me/${WA}?text=${encodeURIComponent('Hello Dr Nevin’s and Dr Jefna’s Family Dental Clinic, I have a question.')}`, label: 'Open WhatsApp' };
  const FALLBACK = { t: "I'll pass this to the front desk, or tap WhatsApp and the team will reply.", link: waLink };
  const RULES = [
    [/\b(price|cost|fee|fees|charge|rate|how much|insurance|emergency|walk.?in)\b/i, () => FALLBACK],
    [/\b(open|timing|timings|hours?|time|close|closed|sunday|today)\b/i, () => ({ t: `We are open Monday to Saturday, 9:00 AM to 9:00 PM. Sunday closed.\nRight now: ${status().text}.` })],
    [/\b(implants?|missing tooth|missing teeth)\b/i, () => ({ t: 'Yes. Dental implants are placed by our periodontists and implantologists, Dr. Sajil John and Dr. Winston George (BDS, MDS).' })],
    [/\b(braces|aligners?|orthodont\w*|crooked|straighten|bite|gaps?)\b/i, () => ({ t: 'Our orthodontist, Dr. Akhil Gopi (BDS, MDS), offers braces and clear aligners for children, teens and adults.' })],
    [/\b(kids?|child|children|baby|son|daughter|paediatric|pediatric)\b/i, () => ({ t: 'Yes. Dr. Dileep Menon, our paediatric dentist, cares for children from infancy through adolescence, and we have a dedicated kids\' room.' })],
    [/\b(root canal|rct|endodont\w*)\b/i, () => ({ t: 'Root canal treatment and consultation by a specialist doctor is available on all working days. Dr. Nevin Thomas is our endodontist and clinical head.' })],
    [/\b(gum|gums|bleeding|periodont\w*)\b/i, () => ({ t: 'Gum care is looked after by our periodontists, Dr. Sajil John and Dr. Winston George. Bleeding, swollen or receding gums are worth a check.' })],
    [/\b(whiten\w*|veneers?|smile|cosmetic)\b/i, () => ({ t: 'We offer veneers, teeth whitening and smile designing. Each starts with a consultation so the plan suits your face and your goals.' })],
    [/\b(crowns?|bridges?|prosthodont\w*|dentures?)\b/i, () => ({ t: 'Bridges and crowns are handled by our prosthodontist, Dr. Manu (BDS, MDS).' })],
    [/\b(laser)\b/i, () => ({ t: 'Laser dentistry is used for selected procedures. The dentist will tell you whether it suits your treatment.' })],
    [/\b(where|location|locations|address|direction|directions|map|branch|fort kochi|palluruthy)\b/i, () => ({ t: 'We have two clinics in Kochi:\nFort Kochi: KB Jacob Rd, Amaravathy, Fort Kochi, Kochi, Kerala 682001.\nPalluruthy: Suriyani palli junction, Palluruthy P.O 682006, near Thoppumpady.' })],
    [/\b(doctors?|dentists?|specialists?|team|who)\b/i, () => ({ t: 'Our team: Dr. Nevin Thomas (Endodontist & Clinical Head), Dr. Jefna Nevin (Chief Dental Surgeon), Dr. Akhil Gopi (Orthodontist), Dr. Manu (Prosthodontist), Dr. Sajil John and Dr. Winston George (Periodontists & Implantologists) and Dr. Dileep Menon (Paediatric Dentist).' })],
    [/\b(book|appointment|appoint|visit|slot)\b/i, () => ({ t: `You can use the booking form on this page, or message us on WhatsApp at ${PHONE}.`, link: waLink })],
    [/\b(phone|call|number|contact|email|mail|whatsapp)\b/i, () => ({ t: `Mobile and WhatsApp: ${PHONE}\nLandline: 0484 223 8333\nEmail: drnevinsfdc@gmail.com` })],
    [/\b(parking|park)\b/i, () => ({ t: 'Both clinics offer convenient access and parking.' })],
    [/\b(iso|certified|certificates?|quality)\b/i, () => ({ t: 'The clinic is ISO 9001:2015 certified. Certificates also include the International Implant Foundation and the Cochin Implant Institute.' })],
    [/\b(steril\w*|hygiene|clean|infection)\b/i, () => ({ t: 'We follow strict sterilization and infection control practices on all instruments and in every treatment room.' })],
    [/\b(tourism|tourist|travel\w*|abroad|guest room|stay)\b/i, () => ({ t: 'Travelling to Kerala? You can combine dental care with your time in Kochi, and the clinic has a guest room. The front desk can help you plan.', link: waLink })],
    [/^\s*(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i, () => ({ t: 'Hello! Ask me about timings, locations, treatments or our doctors.' })]
  ];
  function answer(q) { for (const [re, fn] of RULES) if (re.test(q)) return fn(); return FALLBACK; }
  function say(who, a) {
    const m = document.createElement('div');
    m.className = 'msg msg--' + who;
    m.textContent = a.t;
    if (a.link) { m.appendChild(document.createElement('br')); const l = document.createElement('a'); l.href = a.link.href; l.target = '_blank'; l.rel = 'noopener'; l.textContent = a.link.label; m.appendChild(l); }
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    say('me', { t: q });
    setTimeout(() => say('bot', answer(q)), reduce ? 0 : 450);
  }
  let greeted = false;
  function toggleChat(open) {
    panel.hidden = !open;
    fab.setAttribute('aria-expanded', open);
    if (open && !greeted) { greeted = true; say('bot', { t: 'Hello, I am the front desk demo. Ask about timings, locations, treatments or our doctors.' }); }
    if (open) { $('#chat-in').focus({ preventScroll: true }); if (!reduce && panel.animate) panel.animate([{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE }); }
    else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', () => toggleChat(panel.hidden));
  // on phones, keep the bubble out of the way while the hero booking card is on screen
  if ('IntersectionObserver' in window) {
    const chatBox = $('#chat');
    new IntersectionObserver(([e]) => chatBox.classList.toggle('is-tucked', e.isIntersecting && innerWidth < 768 && panel.hidden), { threshold: .15 }).observe($('.hero__book'));
  }
  $('#chat-x').addEventListener('click', () => toggleChat(false));
  $('#chat-form').addEventListener('submit', e => { e.preventDefault(); const i = $('#chat-in'); ask(i.value); i.value = ''; });
  $$('#chat-quick button').forEach(b => b.addEventListener('click', () => ask(b.dataset.q)));
})();
