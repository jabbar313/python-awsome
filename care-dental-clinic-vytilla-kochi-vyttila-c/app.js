/* Care Dental Clinic, Vyttila: concept preview by Tayhami Labs.
   Vanilla JS, no network calls. Every piece of content is in the HTML; this file only adds behaviour. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '919567681423';
  const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const EASE = 'cubic-bezier(.2,.8,.2,1)';

  /* ---------- layout: fixed top stack height ---------- */
  const topstack = $('#topstack');
  const header = $('#header');
  const setTop = () => document.documentElement.style.setProperty('--top-h', topstack.offsetHeight + 'px');
  setTop();
  if ('ResizeObserver' in window) new ResizeObserver(setTop).observe(topstack);
  const onScrollHeader = () => header.classList.toggle('is-scrolled', scrollY > 12);
  onScrollHeader();
  addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- motion helper (content is visible without JS; WAAPI only animates in) ---------- */
  const rise = (el, { delay = 0, dur = 800, y = 26, scale = 1 } = {}) => {
    if (reduce || !el.animate) return;
    const a = el.animate(
      [{ opacity: 0, transform: `translateY(${y}px) scale(${scale})` }, { opacity: 1, transform: 'none' }],
      { duration: dur, delay, easing: EASE, fill: 'backwards' }
    );
    setTimeout(() => { try { a.finish(); } catch (e) { /* already done */ } }, delay + dur + 2600); // safety net
  };

  /* ---------- opening hours (Asia/Kolkata) ---------- */
  // From their website: Mon to Sat 10:00 AM to 8:00 PM; Sunday by appointment only.
  const OPEN = 10 * 60, CLOSE = 20 * 60;
  const isOpenDay = d => d >= 1 && d <= 6;
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const ist = () => {
    const parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(new Date()).forEach(p => { parts[p.type] = p.value; });
    const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    return { dow, min: (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10), y: +parts.year, m: +parts.month, d: +parts.day };
  };
  const statusNow = () => {
    const t = ist();
    if (isOpenDay(t.dow) && t.min >= OPEN && t.min < CLOSE) return { open: true, text: 'Open now · until 8:00 PM' };
    if (isOpenDay(t.dow) && t.min < OPEN) return { open: false, text: 'Closed now · opens 10:00 AM today' };
    let n = 1; while (!isOpenDay((t.dow + n) % 7)) n++;
    const when = n === 1 ? 'tomorrow' : DAYS[(t.dow + n) % 7];
    return { open: false, text: `Closed now · opens ${when} 10:00 AM`, sunday: t.dow === 0 };
  };
  const paintStatus = () => {
    const s = statusNow();
    $$('[data-status]').forEach(el => {
      el.textContent = s.text;
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      el.title = 'Mon to Sat, 10:00 AM to 8:00 PM. Sunday by appointment only.';
    });
  };
  paintStatus();
  setInterval(paintStatus, 60000);
  {
    const row = $(`.hours tr[data-day="${ist().dow}"]`);
    if (row) {
      row.classList.add('is-today');
      const pill = document.createElement('span');
      pill.className = 'today-pill'; pill.textContent = 'Today';
      row.querySelector('th').appendChild(pill);
    }
  }

  /* ---------- hero entrance + collage parallax ---------- */
  $$('[data-hero]').forEach((el, i) => rise(el, { delay: 80 + i * 90, dur: 900, y: 22 }));
  $$('.hero__collage .tile').forEach((el, i) => rise(el, { delay: 260 + i * 140, dur: 1100, y: 40, scale: .96 }));
  const tiles = $$('[data-par]');
  if (!reduce && tiles.length) {
    let ticking = false;
    const par = () => {
      ticking = false;
      if (innerWidth <= 900) { tiles.forEach(t => { t.style.translate = ''; }); return; }
      const y = Math.min(scrollY, 900);
      tiles.forEach(t => { t.style.translate = `0 ${(y * parseFloat(t.dataset.par)).toFixed(1)}px`; });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true });
    addEventListener('resize', par);
  }

  /* ---------- scroll reveals ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      let i = 0;
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        rise(e.target, { delay: i++ * 90, dur: 850, y: 28 });
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    $$('.reveal').forEach(el => io.observe(el));

    // treatment tiles rise in one by one (~260 ms stagger) when the grid scrolls in
    const grid = $('#tx-grid');
    const tio = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      $$('.tx:not([hidden])', grid).forEach((t, k) => rise(t, { delay: k * 260, dur: 760, y: 36 }));
      tio.disconnect();
    }, { threshold: 0.12 });
    tio.observe(grid);
  }

  /* ---------- treatment filter ---------- */
  const chips = $$('.chip');
  chips.forEach(chip => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    chips.forEach(c => { const on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
    let k = 0;
    $$('.tx').forEach(t => {
      const show = f === 'all' || t.dataset.cat === f;
      t.hidden = !show;
      if (show) rise(t, { delay: k++ * 70, dur: 500, y: 14 });
    });
  }));

  /* ---------- treatment side sheet ---------- */
  const sheet = $('#sheet');
  const panel = $('.sheet__panel', sheet);
  const sheetBody = $('#sheet-body');
  const BOOK_VALUE = {
    general: 'General Dentistry', cosmetic: 'Cosmetic Dentistry', implants: 'Dental Implants', orthodontics: 'Orthodontics & Aligner Treatment',
    rootcanal: 'Root Canal Treatment', pediatric: 'Pediatric Dentistry', perio: 'Periodontal & Laser Treatment', surgery: 'Oral Surgery', makeover: 'Smile Makeover'
  };
  let lastFocus = null, closeTimer = null, currentId = null;

  const openSheet = tx => {
    clearTimeout(closeTimer);
    currentId = tx.dataset.id;
    const title = $('.tx__title', tx).textContent;
    $('#sheet-num').textContent = `${$('.tx__num', tx).textContent} of 09`;
    $('#sheet-title').textContent = title;
    sheetBody.innerHTML = $('.tx__more', tx).innerHTML;
    $$('.docs li[data-doc]', sheetBody).forEach(li => {
      const slug = li.dataset.doc;
      const wrap = document.createElement('span');
      while (li.firstChild) wrap.appendChild(li.firstChild);
      const pic = document.createElement('picture');
      pic.innerHTML = `<source srcset="assets/team/${slug}.webp" type="image/webp"><img src="assets/team/${slug}.jpg" width="56" height="56" alt="" decoding="async">`;
      li.append(pic, wrap);
    });
    $('#sheet-wa').href = waLink(`Hello Care Dental Clinic, I'd like to ask about ${title}.`);
    lastFocus = document.activeElement;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('is-open')));
    $('.sheet__close', sheet).focus({ preventScroll: true });
  };
  const closeSheet = (restoreFocus = true) => {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.body.style.overflow = '';
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => { sheet.hidden = true; }, reduce ? 0 : 420);
    if (restoreFocus && lastFocus) lastFocus.focus({ preventScroll: true });
  };
  $$('.tx').forEach(tx => $('.tx__btn', tx).addEventListener('click', () => openSheet(tx)));
  $$('[data-close]', sheet).forEach(el => el.addEventListener('click', () => closeSheet()));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!sheet.hidden) closeSheet(); else if (!chatPanel.hidden) toggleChat(false); }
    if (e.key === 'Tab' && !sheet.hidden) {
      const f = $$('button, a[href], input', panel).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- booking widget (sends nothing; ends in a wa.me link) ---------- */
  const form = $('#book-form');
  const errs = n => $(`[data-err="${n}"]`, form);
  const showStep = n => {
    $$('.step', form).forEach(s => s.classList.toggle('is-active', +s.dataset.step === n));
    $$('.steps-bar li', form).forEach(li => { const k = +li.dataset.bar; li.classList.toggle('is-on', k === n); li.classList.toggle('is-done', k < n); });
    if (n === 3) updateWa();
  };
  const val = name => { const c = $(`input[name="${name}"]:checked`, form); return c ? c.value : ''; };

  // next 14 days, in clinic time
  {
    const t = ist();
    const box = $('#days');
    const fmt = (o, d) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'UTC' }, o)).format(d);
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      const dow = d.getUTCDay();
      const past = i === 0 && (!isOpenDay(dow) ? false : t.min >= CLOSE - 30);
      const value = `${fmt({ weekday: 'long' }, d)}, ${fmt({ day: 'numeric', month: 'long' }, d)}${dow === 0 ? ' (Sunday, by appointment request)' : ''}`;
      const label = document.createElement('label');
      label.className = 'day';
      label.innerHTML = `<input type="radio" name="day" value="${value}"${past || (i === 0 && dow === 0 && t.min >= CLOSE) ? ' disabled' : ''}>` +
        `<span class="day__w">${i === 0 ? 'Today' : fmt({ weekday: 'short' }, d)}</span><span class="day__d">${d.getUTCDate()}</span>` +
        `<span class="day__m">${fmt({ month: 'short' }, d)}</span>${dow === 0 ? '<span class="day__tag">By request</span>' : ''}`;
      box.appendChild(label);
    }
  }

  const name = $('#b-name'), phone = $('#b-phone'), go = $('#wa-go');
  const cleanPhone = p => { let d = p.replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return d; };
  const updateWa = () => {
    const rows = [['Treatment', val('treatment')], ['Day', val('day')], ['Session', val('session')]];
    $('#b-summary').innerHTML = rows.map(([k, v]) => `<span class="k">${k}</span><span class="v">${v || 'Not chosen'}</span>`).join('');
    const msg = ["Hello Care Dental Clinic, I'd like to request an appointment.",
      `Treatment: ${val('treatment')}`, `Day: ${val('day')}`, `Session: ${val('session')}`,
      `Name: ${name.value.trim()}`, `Phone: ${phone.value.trim()}`].join('\n');
    go.href = waLink(msg);
  };
  form.addEventListener('change', updateWa);
  [name, phone].forEach(i => i.addEventListener('input', () => { updateWa(); errs(3).textContent = ''; }));
  $$('[data-next]', form).forEach(b => b.addEventListener('click', () => {
    const n = +b.closest('.step').dataset.step;
    if (n === 1 && !val('treatment')) { errs(1).textContent = 'Please pick a treatment (or Other / Consultation).'; return; }
    if (n === 2 && !val('day')) { errs(2).textContent = 'Please pick a day.'; return; }
    if (n === 2 && !val('session')) { errs(2).textContent = 'Please pick morning, afternoon or evening.'; return; }
    errs(n).textContent = '';
    showStep(n + 1);
    const q = $('.step.is-active .step__q', form); if (q) q.setAttribute('tabindex', '-1'), q.focus({ preventScroll: true });
  }));
  $$('[data-back]', form).forEach(b => b.addEventListener('click', () => showStep(+b.closest('.step').dataset.step - 1)));
  form.addEventListener('change', e => { if (e.target.name === 'treatment') errs(1).textContent = ''; if (e.target.name === 'day' || e.target.name === 'session') errs(2).textContent = ''; });
  form.addEventListener('submit', e => e.preventDefault());
  go.addEventListener('click', e => {
    updateWa();
    if (name.value.trim().length < 2) { e.preventDefault(); errs(3).textContent = 'Please add your name.'; name.focus(); return; }
    if (!/^[6-9]\d{9}$/.test(cleanPhone(phone.value))) { e.preventDefault(); errs(3).textContent = 'Please add a 10-digit mobile number.'; phone.focus(); }
  });
  $('#sheet-book').addEventListener('click', () => {
    const v = BOOK_VALUE[currentId];
    const r = $$('input[name="treatment"]', form).find(i => i.value === v);
    if (r) { r.checked = true; errs(1).textContent = ''; }
    closeSheet(false);
    showStep(2);
    setTimeout(() => $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 60);
  });

  /* ---------- AI receptionist demo (scripted, no network) ---------- */
  const chat = $('#chat'), fab = $('#chat-fab'), chatPanel = $('#chat-panel'), log = $('#chat-log'), input = $('#chat-in');
  chat.hidden = false;
  const MAPS = 'https://www.google.com/maps/search/?api=1&query=Care+Dental+Clinic+Kaniyampuzha+Road+Vyttila+Kochi';
  const WA_A = `<a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a>`;
  const FALLBACK = `I'll pass this to the front desk, or tap ${WA_A} to ask them directly.`;
  const INTENTS = [
    [/sunday/, () => `Sunday appointments are available by request. Please contact the clinic in advance on ${WA_A} or call <a href="tel:+919567681423">+91 95676 81423</a>.`],
    [/(price|cost|fee|charge|rate|how much|emi|insurance|discount|offer|package)/, () => FALLBACK],
    [/(time|timing|hour|open|close|when)/, () => `We're open Monday to Saturday, 10:00 AM to 8:00 PM. Sunday is by appointment only, so please contact us in advance. Right now: ${statusNow().text}.`],
    [/(where|address|location|locat|direction|map|reach|route|landmark|hub)/, () => `Kaniyampuzha Road, Vyttila Hub, near SBI ATM, Vyttila, Kochi, Ernakulam, Kerala 682019. Look for the orange sign above the SBI ATM. <a href="${MAPS}" target="_blank" rel="noopener">Open in Google Maps</a>`],
    [/whatsapp/, () => `Message the clinic on <a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp, +91 95676 81423</a>.`],
    [/(e-?mail|mail id)/, () => `Email <a href="mailto:info@caredentalclinickochi.com">info@caredentalclinickochi.com</a>.`],
    [/(phone|call|number|contact|mobile)/, () => `Call or WhatsApp <a href="tel:+919567681423">+91 95676 81423</a>. You can also reach the clinic on <a href="tel:+919847401342">+91 98474 01342</a>.`],
    [/(align|invisalign|illusion|brace|crooked|straight|ortho)/, () => `Yes. Care Dental Clinic is a Certified Invisalign Provider and a Certified Illusion Aligner Provider, and also offers traditional braces. Dr. Rohit B (Orthodontist &amp; Dentofacial Specialist) and Dr. Swetha Binoy (Certified Invisalign Provider) are on the team.`],
    [/(implant|missing|replace)/, () => `Dental implants are handled by Dr. Manu Johns, Prosthodontist &amp; Implantologist. Implants replace missing teeth and support crowns or bridges.`],
    [/(root canal|rct|endo|infect|toothache|tooth ache|pain)/, () => `Root canal treatment is done by Dr. Ashna Beegam, Endodontist, using rotary endodontics. If a tooth hurts, call <a href="tel:+919567681423">+91 95676 81423</a> and the front desk will find you a slot.`],
    [/(kid|child|son|daughter|baby|pediatric|paediatric|pedo)/, () => `Yes. Dr. Malini V (Pediatric Dentist) and Dr. Sreelakshmi (Pedodontist) see children, and the clinic has a kids play area. Care includes fluoride treatments, sealants and habit counselling.`],
    [/(gum|bleed|laser|perio|depigment)/, () => `Gum care is with Dr. Neethu Mary, Periodontist &amp; Laser Specialist: gingivitis and periodontitis care, laser gum surgery and gum depigmentation.`],
    [/(wisdom|extract|surgery|surgeon|remov)/, () => `Oral surgery, including wisdom tooth removal and bone grafting, is with Dr. Mohamed Azharudeen S A, Oral &amp; Maxillofacial Surgeon. Sedation options are available.`],
    [/(whiten|veneer|cosmetic|bonding|smile|makeover|aesthetic)/, () => `Cosmetic care (whitening, veneers, bonding, contouring) is with Dr. Mohammed Sajadh, Aesthetic Specialist. A Smile Makeover is planned across the team's specialists.`],
    [/(clean|scal|check ?-?up|x-?ray|cavity|polish)/, () => `General Dentistry covers checkups, professional scaling and polishing, digital X-rays and cavity protection.`],
    [/(doctor|dentist|\bdr\b|team|specialist|who)/, () => `Dr. Binoy K P is the Chief Dental Surgeon and Dr. Swetha Binoy the Resident Dental Surgeon, with specialists in orthodontics, endodontics, pediatric dentistry, oral surgery, gum care, aesthetics and implants. <a href="#team" data-chat-close>See the team</a>`],
    [/(book|appointment|appoint|slot|visit|consult)/, () => `Use the <a href="#book" data-chat-close>booking form</a> on this page (three quick steps), or ${WA_A}. An appointment is confirmed once the clinic team gets back to you.`],
    [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, () => `Hello! Ask me about timings, location, treatments or booking.`],
    [/(thank|thanks)/, () => `You're welcome. See you at the clinic!`]
  ];
  const add = (html, who) => {
    const m = document.createElement('div');
    m.className = `msg msg--${who}`;
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
    return m;
  };
  const answer = q => {
    const t = q.toLowerCase();
    const hit = INTENTS.find(([re]) => re.test(t));
    return hit ? hit[1]() : FALLBACK;
  };
  const ask = q => {
    q = q.trim(); if (!q) return;
    add(q, 'me');
    const typing = add('Typing...', 'bot'); typing.classList.add('msg--typing');
    setTimeout(() => { typing.remove(); add(answer(q), 'bot'); }, reduce ? 150 : 650);
  };
  let greeted = false;
  function toggleChat(open) {
    chatPanel.hidden = !open;
    fab.setAttribute('aria-expanded', open);
    if (open) {
      if (!greeted) { add("Hello! I'm the demo front desk for Care Dental Clinic, Vyttila. Ask me about timings, location, treatments or booking.", 'bot'); greeted = true; }
      input.focus({ preventScroll: true });
    }
  }
  fab.addEventListener('click', () => toggleChat(chatPanel.hidden));
  $('#chat-x').addEventListener('click', () => { toggleChat(false); fab.focus(); });
  $('#chat-form').addEventListener('submit', e => { e.preventDefault(); ask(input.value); input.value = ''; });
  $$('#chat-quick button').forEach(b => b.addEventListener('click', () => ask(b.dataset.q)));
  log.addEventListener('click', e => { if (e.target.closest('[data-chat-close]') && innerWidth <= 900) toggleChat(false); });

  // keep the bubble out of the way while the booking form is on screen (phones)
  if ('IntersectionObserver' in window) {
    const bio = new IntersectionObserver(([e]) => {
      chat.style.visibility = e.isIntersecting && innerWidth <= 900 && chatPanel.hidden ? 'hidden' : '';
    }, { threshold: 0.25 });
    bio.observe($('.booker-shell'));
  }
})();
