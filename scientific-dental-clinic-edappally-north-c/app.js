/* Scientific Dental Clinic, concept preview by Tayhami Labs. Vanilla JS, no network calls. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canAnimate = !reduce && 'IntersectionObserver' in window && !!Element.prototype.animate;
  const EASE = 'cubic-bezier(.16,1,.3,1)';
  const WA = '918867856566';
  const PHONE = '+91 88678 56566';
  const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

  /* ---------- Header: dark glass over the photo, light glass after it ---------- */
  const header = $('#site-header');
  const hero = $('.hero');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => header.classList.toggle('is-solid', !e.isIntersecting), { rootMargin: '-100px 0px 0px 0px' }).observe(hero);
  }

  /* ---------- Hero settles in (transform and blur only, never hidden) ---------- */
  if (!reduce && Element.prototype.animate) {
    $('.hero__img').animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 2400, easing: EASE });
    $$('.hero__content > *').forEach((el, i) => el.animate(
      [{ transform: 'translateY(26px)', filter: 'blur(6px)' }, { transform: 'none', filter: 'blur(0px)' }],
      { duration: 1100, delay: 100 + i * 110, easing: EASE, fill: 'backwards' }));
  }

  /* ---------- Scroll reveals: arm while off screen, play on entry, 2.6 s safety net ---------- */
  function reveal(container, getItems, { stagger = 90, y = 34, dur = 900, onPlay } = {}) {
    if (!canAnimate) { if (onPlay) onPlay(); return; }
    let anims = [];
    const play = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      play.disconnect();
      anims.forEach(a => a.play());
      if (onPlay) onPlay();
      const total = Math.max(0, anims.length - 1) * stagger + dur;
      setTimeout(() => anims.forEach(a => { try { a.finish(); } catch (_) { /* already done */ } }), total + 2600);
    }, { rootMargin: '0px 0px -12% 0px' });
    const arm = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      arm.disconnect();
      if (en.boundingClientRect.top < innerHeight * 0.9) { if (onPlay) onPlay(); return; } // already on screen: leave it visible
      anims = getItems().map((el, i) => {
        const a = el.animate([{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
          { duration: dur, delay: i * stagger, easing: EASE, fill: 'both' });
        a.pause();
        a.onfinish = () => a.cancel(); // hand control back to CSS (hover lifts etc.)
        return a;
      });
      play.observe(container);
    }, { rootMargin: '0px 0px 70% 0px' });
    arm.observe(container);
  }

  // Treatment tiles rise in one by one (slow, 260 ms stagger)
  const tilesEl = $('#tiles');
  reveal(tilesEl, () => $$('.tile', tilesEl).filter(t => !t.hidden), { stagger: 260, y: 44, dur: 950 });
  $$('.sec-head').forEach(h => reveal(h, () => [...h.children], { stagger: 120 }));
  reveal($('.team'), () => $$('.doc'), { stagger: 160 });
  reveal($('.bento'), () => [$('.bento__photo'), ...$$('.bento .cell')], { stagger: 130 });
  reveal($('.timeline'), () => $$('.timeline li'), { stagger: 110, y: 24 });
  reveal($('.booking'), () => [$('.booking__intro'), $('.booker-shell')], { stagger: 160 });
  reveal($('.visit'), () => [$('.visit__card'), $('.visit__map')], { stagger: 160 });

  // Readout numbers count up when they come into view
  const counters = $$('[data-count]').filter(el => !el.hasAttribute('data-plain'));
  reveal($('.readout'), () => $$('.readout__item'), {
    stagger: 110, y: 20,
    onPlay: () => {
      if (reduce) return;
      counters.forEach(el => {
        const to = +el.dataset.count, t0 = performance.now(), d = 1400;
        const step = now => { const p = Math.min(1, (now - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
    }
  });

  /* ---------- Treatment filter ---------- */
  const chips = $$('.chip');
  chips.forEach(ch => ch.addEventListener('click', () => {
    const f = ch.dataset.filter;
    chips.forEach(c => { const on = c === ch; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
    const shown = [];
    $$('.tile', tilesEl).forEach(t => { const show = f === 'all' || t.dataset.cat === f; t.hidden = !show; if (show) shown.push(t); });
    tilesEl.classList.toggle('is-filtered', f !== 'all');
    if (!reduce && Element.prototype.animate) shown.forEach((t, i) => t.animate(
      [{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }],
      { duration: 600, delay: i * 70, easing: EASE, fill: 'backwards' }));
  }));

  /* ---------- Treatment side sheet ---------- */
  const sheet = $('#sheet');
  const panel = $('.sheet__panel', sheet);
  const backdrop = $('.sheet__backdrop', sheet);
  const BOOK_MAP = {
    implants: 'Dental implants', 'same-visit': 'Dental implants', bone: 'Bone grafting or sinus lift', revision: 'Implant revision care',
    dentures: 'Loose dentures', smile: 'Smile designing or veneers', 'full-mouth': 'Full mouth rehabilitation', whitening: 'Whitening or spacing',
    gums: 'Gum care', laser: 'Gum care', sensitivity: 'Tooth pain or emergency', jaw: 'Jaw pain or clicking',
    extraction: 'Tooth pain or emergency', emergency: 'Tooth pain or emergency', checkup: 'Check-up and cleaning'
  };
  let sheetOpen = false, lastFocus = null, currentId = null, closeTimer = 0;

  function openSheet(tile) {
    clearTimeout(closeTimer);
    currentId = tile.dataset.id;
    $('#sheet-cat').textContent = $('.tile__cat', tile).textContent;
    $('#sheet-title').textContent = $('.tile__btn', tile).textContent;
    $('#sheet-body').innerHTML = `<p class="sheet__lead">${$('.tile__line', tile).textContent}</p>${$('.tile__more', tile).innerHTML}`;
    lastFocus = $('.tile__btn', tile);
    sheet.hidden = false;
    sheetOpen = true;
    document.documentElement.classList.add('is-locked');
    panel.getAnimations().forEach(a => a.cancel());
    backdrop.getAnimations().forEach(a => a.cancel());
    if (!reduce) {
      panel.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 560, easing: EASE });
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
    }
    $('.sheet__close', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    document.documentElement.classList.remove('is-locked');
    panel.getAnimations().forEach(a => a.cancel());
    backdrop.getAnimations().forEach(a => a.cancel());
    const done = () => { if (!sheetOpen) sheet.hidden = true; };
    if (reduce) done();
    else {
      panel.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 280, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
      backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
      closeTimer = setTimeout(() => { done(); panel.getAnimations().forEach(a => a.cancel()); backdrop.getAnimations().forEach(a => a.cancel()); }, 290);
    }
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $$('.tile', tilesEl).forEach(t => t.addEventListener('click', () => openSheet(t)));
  $$('[data-close]', sheet).forEach(b => b.addEventListener('click', closeSheet));
  sheet.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('button, a[href], input', panel).filter(x => x.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  $('#sheet-book').addEventListener('click', () => {
    const val = BOOK_MAP[currentId] || 'Not sure yet';
    closeSheet();
    const r = $(`input[name="treatment"][value="${val}"]`);
    if (r) r.checked = true;
    goStep(2);
    $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- Clinic photo pins (tap toggles on touch) ---------- */
  $$('.pin__dot').forEach(d => d.addEventListener('click', () => {
    const li = d.closest('.pin'), was = li.classList.contains('is-open');
    $$('.pin').forEach(p => p.classList.remove('is-open'));
    if (!was) li.classList.add('is-open');
  }));

  /* ---------- Booking widget: 3 steps, sends nothing, ends in wa.me ---------- */
  const form = $('#booker');
  const steps = $$('.step', form);
  const bars = $$('.booker__progress span', form);
  const daysEl = $('#days');
  const waGo = $('#wa-go');
  const nameIn = $('#b-name'), phoneIn = $('#b-phone');

  // next 14 days in Asia/Kolkata (timings are not published, so every day is selectable; the clinic confirms)
  const partsOf = d => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long' })
    .formatToParts(d).filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
  daysEl.innerHTML = '';
  for (let i = 0; i < 14; i++) {
    const p = partsOf(new Date(Date.now() + i * 864e5));
    const value = `${p.weekday} ${p.day} ${p.month}`;
    const top = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : p.weekday.slice(0, 3);
    const lab = document.createElement('label');
    lab.className = 'day';
    lab.innerHTML = `<input type="radio" name="day" value="${value}" aria-label="${value}"><span><small>${top}</small><b>${p.day}</b><small>${p.month.slice(0, 3)}</small></span>`;
    daysEl.appendChild(lab);
  }

  const val = n => (form.querySelector(`input[name="${n}"]:checked`) || {}).value || '';
  function message() {
    const lines = ['Hello Scientific Dental Clinic, I would like to request a visit.'];
    if (val('treatment')) lines.push(`Treatment: ${val('treatment')}`);
    if (val('day')) lines.push(`Preferred day: ${val('day')}`);
    if (val('session')) lines.push(`Session: ${val('session')}`);
    if (nameIn.value.trim()) lines.push(`Name: ${nameIn.value.trim()}`);
    if (phoneIn.value.trim()) lines.push(`Phone: ${phoneIn.value.trim()}`);
    lines.push('Please confirm a time.');
    return lines.join('\n');
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function update() {
    waGo.href = waLink(message());
    const rows = [['Treatment', val('treatment')], ['Day', val('day')], ['Session', val('session')]].filter(r => r[1]);
    $('#summary').innerHTML = rows.length ? `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '';
  }
  function goStep(n) {
    steps.forEach(s => s.classList.toggle('is-active', +s.dataset.step === n));
    bars.forEach((b, i) => b.classList.toggle('is-on', i < n));
    $$('[data-err]', form).forEach(e => { e.hidden = true; });
    const act = steps[n - 1];
    if (!reduce && Element.prototype.animate) act.animate([{ transform: 'translateX(18px)', filter: 'blur(3px)' }, { transform: 'none', filter: 'blur(0px)' }], { duration: 450, easing: EASE });
    update();
  }
  form.addEventListener('change', update);
  form.addEventListener('input', update);
  form.addEventListener('submit', e => e.preventDefault());
  $$('[data-next]', form).forEach(b => b.addEventListener('click', () => {
    const s = b.closest('.step'), n = +s.dataset.step;
    const ok = n === 1 ? !!val('treatment') : !!(val('day') && val('session'));
    if (!ok) { $('[data-err]', s).hidden = false; return; }
    goStep(n + 1);
    const first = $('input', steps[n]);
    if (first && n + 1 === 3) first.focus({ preventScroll: true });
  }));
  $$('[data-back]', form).forEach(b => b.addEventListener('click', () => goStep(+b.closest('.step').dataset.step - 1)));
  waGo.addEventListener('click', e => {
    const digits = phoneIn.value.replace(/\D/g, '');
    const badName = !nameIn.value.trim(), badPhone = digits.length < 10;
    nameIn.setAttribute('aria-invalid', String(badName));
    phoneIn.setAttribute('aria-invalid', String(badPhone));
    if (badName || badPhone) { e.preventDefault(); (badName ? nameIn : phoneIn).focus(); return; }
    update();
  });
  update();

  /* ---------- AI receptionist demo: scripted, offline, facts only ---------- */
  const chat = $('#chat'), fab = $('#chat-fab'), cpanel = $('#chat-panel'), log = $('#chat-log'), cin = $('#chat-in');
  const wa = `<a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a>`;
  const tel = `<a href="tel:+918867856566">${PHONE}</a>`;
  const FRONT = `I'll pass this to the front desk, or tap ${wa} to ask the clinic directly.`;
  const KB = [
    [/(price|cost|fee|charge|rate|expens|afford|budget|cheap)/, `Prices are not listed on this page. ${FRONT}`],
    [/(timing|time|hour|open|close|when|sunday|saturday)/, `The current website does not list timings, so please call ${tel} or message on ${wa} to confirm before you visit.`],
    [/(pain|emergency|broken|chipped|swell|urgent|ache|hurt)/, `For tooth pain or a broken tooth, the clinic lists immediate evaluation, plus same-day root canal, same-day extraction and same-day tooth replacement. Please call ${tel} now.`],
    [/(bone|graft|sinus)/, 'Bone grafting, tissue grafting and sinus lift are listed. The clinic says sinus grafting, socket grafting and ridge augmentation are done routinely, with two piezoelectric bone surgery units. Dr. Jonathan Varghese Thomas lists guided bone regeneration and sinus lift.'],
    [/(denture)/, 'Loose dentures can be stabilised with ball, locator, equator and hader clip attachments. This sits with Dr. Joshua Thomas Meenathathil, Consultant Prosthodontist & Implantologist.'],
    [/(implant|missing|replace|all.on|full mouth)/, 'Yes. Dental implants have been the clinic\'s main focus since 2000: single, multiple and full mouth. It works with 20+ implant systems, including Straumann, Nobel Biocare, Zimmer and BioHorizons, with digital planning and an in-house lab.'],
    [/(smile|veneer|whiten|onlay|inlay|cosmetic|spacing|crowd)/, 'Smile designing, veneers, inlays, onlays, teeth whitening and spacing or crowding correction are listed. Smile design is part of Dr. Joshua Thomas Meenathathil\'s expertise.'],
    [/(jaw|tmj|tmd|click|grind|bruxism|clench)/, 'Jaw pain, clicking and grinding (bruxism) are listed. Dr. Joshua Thomas Meenathathil\'s expertise includes non-surgical treatment of TMJ disorders.'],
    [/(gum|bleed|perio|laser|sensitiv)/, 'Gum care is listed: bleeding or swollen gums, gum surgery, crown lengthening, laser therapy, dark gums and tooth sensitivity. Dr. Jonathan Varghese Thomas is the Consultant Periodontist & Implantologist.'],
    [/(check|clean|scal|x.?ray|screen|hygien)/, 'Check-up and cleaning covers teeth, gums and tongue, plus X-ray check-up, oral cancer screening and habit breaking evaluation.'],
    [/(wisdom|extract|remove)/, 'Third molar (wisdom tooth) extraction and atraumatic extraction are listed. Dr. Biju Thomas Meenathathil is a Consultant Oral & Maxillofacial Surgeon.'],
    [/(doctor|dentist|specialist|surgeon|who|team|biju|joshua|jonathan|thomas)/, 'Three specialists: Dr. Biju Thomas Meenathathil (BDS, FFDRCSI (Ireland), FICOI (USA)), Consultant Oral & Maxillofacial Surgeon and Implantologist; Dr. Joshua Thomas Meenathathil (BDS, MDS, FICOI (USA), MICOI (USA)), Consultant Prosthodontist & Implantologist; and Dr. Jonathan Varghese Thomas (BDS, MDS, FICOI (USA)), Consultant Periodontist & Implantologist.'],
    [/(dubai|jlt|uae)/, 'Dr. Thomas also runs an exclusive dental implant clinic in Dubai\'s JLT district, opened in 2010.'],
    [/(hotel|stay|travel|overseas|abroad|international|accommodation|countr)/, `Patients from over 30 countries have come for implant care, and since 2023 dental care and hospitality share one facility in Kerala. For travel plans, ${FRONT}`],
    [/(where|address|location|map|direction|reach|edappally|kochi|cochin|ernakulam)/, 'Scientific Dental Clinic, 36/2284 A, Kunnumpuram, Edappally North, Ernakulam, Kerala 682024. The Visit section has a Google Maps link.'],
    [/(phone|call|number|contact|email|mail)/, `Call or WhatsApp ${tel}, or email <a href="mailto:info@scientificdentalclinic.com">info@scientificdentalclinic.com</a>.`],
    [/(book|appointment|visit|consult|whatsapp|slot)/, `Use the three-step booking on this page, or message the clinic on ${wa}. The front desk confirms the time.`],
    [/(lab|steril|equipment|technolog|cad|digital|machine)/, 'The clinic has an in-house implant lab with digital planning and CAD-CAM prosthetics, five physiodispensers, two piezoelectric bone surgery units and a diligent sterilization protocol.'],
    [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/, 'Hello. Ask me about treatments, the specialists, the location or how to book.']
  ];
  function answer(q) {
    const s = q.toLowerCase();
    for (const [re, a] of KB) if (re.test(s)) return a;
    return FRONT;
  }
  function add(html, who) {
    const p = document.createElement('p');
    p.className = `msg msg--${who}`;
    if (who === 'me') p.textContent = html; else p.innerHTML = html;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }
  function ask(q) {
    q = q.trim();
    if (!q) return;
    add(q, 'me');
    const typing = add('<i></i><i></i><i></i>', 'bot');
    typing.classList.add('msg--typing');
    typing.setAttribute('aria-label', 'typing');
    setTimeout(() => { typing.remove(); add(answer(q), 'bot'); }, reduce ? 150 : 650);
  }
  function setChat(open) {
    cpanel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) { cin.focus({ preventScroll: true }); if (!reduce) cpanel.animate([{ transform: 'translateY(14px) scale(.98)' }, { transform: 'none' }], { duration: 420, easing: EASE }); }
  }
  fab.addEventListener('click', () => setChat(cpanel.hidden));
  $('#chat-x').addEventListener('click', () => { setChat(false); fab.focus(); });
  $('#chat-form').addEventListener('submit', e => { e.preventDefault(); ask(cin.value); cin.value = ''; });
  $$('#chat-quick button').forEach(b => b.addEventListener('click', () => ask(b.dataset.q)));

  // Keep the bubble out of the way of the booking form on phones
  if ('IntersectionObserver' in window) {
    let heroVis = true, bookVis = false;
    const sync = () => chat.classList.toggle('is-tucked', (heroVis || bookVis) && cpanel.hidden);
    new IntersectionObserver(([e]) => { bookVis = e.isIntersecting; sync(); }, { rootMargin: '-20% 0px -20% 0px' }).observe($('.booker-shell'));
    new IntersectionObserver(([e]) => { heroVis = e.intersectionRatio > 0.45; sync(); }, { threshold: [0, 0.45, 1] }).observe(hero);
  }

  /* ---------- Esc closes whatever is open ---------- */
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (sheetOpen) closeSheet();
    else if (!cpanel.hidden) { setChat(false); fab.focus(); }
    $$('.pin').forEach(p => p.classList.remove('is-open'));
  });
})();
