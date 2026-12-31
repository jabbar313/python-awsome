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
  }

  /* ---------- STD-29DEC: treatment tiles, slow opener ----------
     Tiles still below the fold at load are parked on the first frame of a paused WAAPI animation (nothing hidden in CSS).
     When they scroll in they open one after another, 150 ms apart: the tile rises, its 3D picture is unveiled by a soft
     curtain, then the number, category, title and one-line explanation fade in. Once per tile; reduced motion: none. */
  const SOFT = 'cubic-bezier(.22,1,.36,1)';
  const parked = new Map();
  const finishAll = list => list.forEach(a => { try { a.finish(); } catch (e) { /* already done */ } });
  function openTile(t, delay) {
    const list = parked.get(t);
    if (!list) return;
    parked.delete(t);
    list.forEach(a => { a.effect.updateTiming({ delay: a.effect.getTiming().delay + delay }); a.play(); });
    setTimeout(() => finishAll(list), delay + 1300 + 2600); // safety net
  }
  function flushTiles() { parked.forEach(finishAll); parked.clear(); }
  if ('IntersectionObserver' in window && !reduce && document.body.animate) {
    const tileIO = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting && parked.has(e.target)).forEach((e, i) => { tileIO.unobserve(e.target); openTile(e.target, i * 150); });
    }, { rootMargin: '0px 0px -6% 0px', threshold: .2 });
    $$('.tile').forEach(t => {
      if (t.getBoundingClientRect().top < innerHeight) return; // already on screen at load: leave it alone
      const img = $('.tile__media img', t);
      const list = [
        t.animate([{ opacity: 0, transform: 'translateY(46px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 950, easing: SOFT, fill: 'backwards' }),
        img.animate([{ clipPath: 'inset(100% 0 0 0)', transform: 'scale(1.14)' }, { clipPath: 'inset(0% 0 0 0)', transform: 'none' }], { duration: 1000, delay: 160, easing: SOFT, fill: 'backwards' }),
        ...$$('.tile__n, .tile__cat, .tile__name, .tile__sum', t).map((el, j) => el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 420 + j * 70, easing: SOFT, fill: 'backwards' }))
      ];
      list.forEach(a => { a.pause(); a.currentTime = 0; });
      parked.set(t, list);
      tileIO.observe(t);
    });
  }

  /* ---------- treatment filter ---------- */
  const chips = $$('.chip');
  chips.forEach(c => c.addEventListener('click', () => {
    flushTiles();
    const f = c.dataset.filter;
    chips.forEach(x => { const on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    let i = 0;
    $$('.tile').forEach(t => {
      const show = f === 'all' || t.dataset.cat === f;
      t.hidden = !show;
      if (show) rise(t, (i++) * 60, 14, 520);
    });
  }));

  /* ---------- STD-29DEC: scroll-linked strips (specialist team, clinic tour) ----------
     With motion allowed, each strip's pin sticks and the page scroll moves its track sideways (translate3d, progress 0..1
     across the pin); scrolling up moves it back. Page scroll is the single source of truth: a horizontal drag or swipe
     scrolls the page by the same amount and prev/next scroll the page to a card, so all three stay in sync.
     One passive, rAF-throttled scroll listener per strip; the wheel is never intercepted.
     Reduced motion (or no JS): a plain swipeable snap row, prev/next scroll the row itself. */
  function strip(root) {
    const pin = $('.hs__pin', root), view = $('.hs__view', root), track = $('.hs__track', root);
    const items = [...track.children], now = $('[data-strip-now]', root), bar = $('[data-strip-bar]', root);
    const prevB = $('[data-strip-prev]', root), nextB = $('[data-strip-next]', root);
    const pinned = !reduce && 'requestAnimationFrame' in window;
    let travel = 0, k = 1, top = 0, curX = 0, raf = 0;
    const padL = () => items[0].offsetLeft;
    const posX = () => pinned ? curX : view.scrollLeft;
    const maxX = () => pinned ? travel : view.scrollWidth - view.clientWidth;
    const itemX = i => Math.max(0, Math.min(maxX(), items[i].offsetLeft - padL()));
    function current() {
      if (posX() >= maxX() - 4) return items.length - 1;
      let i = 0;
      items.forEach((it, j) => { if (itemX(j) <= posX() + it.offsetWidth / 2) i = j; }); // the card at least half in view
      return i;
    }
    function paint() {
      const m = maxX();
      now.textContent = String(current() + 1).padStart(2, '0');
      bar.style.transform = `scaleX(${(m > 0 ? Math.max(.06, posX() / m) : 1).toFixed(4)})`;
      prevB.disabled = posX() <= 4;
      nextB.disabled = posX() >= m - 4;
    }
    // step to the nearest card position on either side (positions near the end clamp to the same value)
    const stepX = dir => {
      const xs = items.map((it, j) => itemX(j)), x = posX();
      // T-143: skip a card edge closer than 24 px so every click moves a whole card
      return dir > 0 ? (xs.find(v => v > x + 24) ?? maxX()) : xs.filter(v => v < x - 24).pop() ?? 0;
    };
    function go(dir) {
      const x = stepX(dir);
      if (pinned) scrollTo({ top: scrollY + root.getBoundingClientRect().top - top + x * k + 1, behavior: 'smooth' });
      else view.scrollTo({ left: x, behavior: reduce ? 'auto' : 'smooth' });
    }
    prevB.addEventListener('click', () => go(-1));
    nextB.addEventListener('click', () => go(1));
    view.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      go(e.key === 'ArrowRight' ? 1 : -1);
    });
    if (!pinned) {
      view.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); }, { passive: true });
      addEventListener('resize', paint, { passive: true });
      paint();
      return;
    }
    root.classList.add('is-pinned');
    const paintPin = () => {
      const len = travel * k;
      const p = len ? Math.min(1, Math.max(0, (top - root.getBoundingClientRect().top) / len)) : 0;
      curX = p * travel;
      track.style.transform = `translate3d(${(-curX).toFixed(1)}px, 0, 0)`;
      paint();
    };
    const measure = () => {
      k = innerWidth < 768 ? .6 : 1; // phones: a shorter pin (the strip moves a little faster than the page)
      travel = Math.max(0, track.offsetWidth - view.clientWidth);
      const stackH = stack.getBoundingClientRect().height, bottomBar = innerWidth < 768 ? 64 : 0;
      top = Math.round(Math.max(stackH + 12, (innerHeight - bottomBar + stackH - pin.offsetHeight) / 2));
      pin.style.top = top + 'px';
      root.style.height = Math.round(pin.offsetHeight + travel * k) + 'px';
      paintPin();
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paintPin(); }); }, { passive: true });
    addEventListener('resize', () => requestAnimationFrame(measure), { passive: true });
    addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
    // Drag (mouse) or a sideways swipe (touch-action: pan-y leaves vertical swipes to the browser) scrolls the page.
    let drag = null;
    view.addEventListener('pointerdown', e => { if (e.button === 0) drag = { id: e.pointerId, x: e.clientX, y: scrollY, on: false }; }, { passive: true });
    view.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(dx) < 6) return;
        drag.on = true;
        view.classList.add('is-dragging');
        try { view.setPointerCapture(e.pointerId); } catch (err) { /* pointer gone */ }
      }
      scrollTo({ top: drag.y - dx * k, behavior: 'instant' });
    }, { passive: true });
    const endDrag = () => { if (drag) { view.classList.remove('is-dragging'); drag = null; } };
    view.addEventListener('pointerup', endDrag, { passive: true });
    view.addEventListener('pointercancel', endDrag, { passive: true });
    // Frames waiting off to the side sit behind the pin's clip, where lazy-loading would fetch them late. Load them early.
    const imgs = $$('img', track);
    if (imgs.length && 'IntersectionObserver' in window) {
      const near = new IntersectionObserver(en => { if (en[0].isIntersecting) { imgs.forEach(im => { im.loading = 'eager'; }); near.disconnect(); } }, { rootMargin: '150% 0px' });
      near.observe(root);
    }
  }
  $$('[data-strip]').forEach(strip);

  /* ---------- T-143 v4: the doctors' ring (all 7 doctors on one rotating carousel) ----------
     The page scroll is the only driver: the section is a sticky stage inside a taller block, and the pin's scroll progress
     p (0..1) sets the ring position pos = 0..6 (scroll down turns it forward, scroll up turns it back). Each step is eased so
     the front card rests flat for a moment, but pos never goes backwards while you scroll forwards. No timer, no autoplay,
     and the wheel is never intercepted: past the last doctor the page simply carries on.
     Arrows, the arrow keys and a sideways swipe scroll the page to the matching position, so scroll keeps driving it.
     Reduced motion (or no JS): static cards, no rotation. */
  function ring(root) {
    const pin = $('.ring__pin', root), stage = $('.ring__stage', root), cards = $$('.rcard', root), N = cards.length;
    const now = $('[data-ring-now]', root), bar = $('[data-ring-bar]', root);
    const prevB = $('[data-ring-prev]', root), nextB = $('[data-ring-next]', root);
    const bios = $$('[data-bio]');
    if (reduce || !('requestAnimationFrame' in window) || !N) return;
    root.classList.add('is-live');
    let top = 0, travel = 0, cw = 260, raf = 0, pos = 0, front = -1, pending = null;
    const ease = t => t - Math.sin(2 * Math.PI * t) * .85 / (2 * Math.PI); // flat-ish at each card, always increasing
    const progress = () => travel ? Math.min(1, Math.max(0, (top - root.getBoundingClientRect().top) / travel)) : 0;
    function place() {
      const phone = innerWidth < 768;
      const R = cw * (phone ? 1.5 : 2.05), P = phone ? 900 : 1500;
      cards.forEach((c, i) => {
        let d = ((i - pos) % N + N) % N;
        if (d > N / 2) d -= N; // signed distance from the front, -3.5..3.5 (the ring wraps)
        const ad = Math.abs(d), s = Math.sign(d);
        const deg = s * (Math.min(ad, 1) * 38 + Math.max(0, ad - 1) * 30); // neighbours turned 38 deg, the next ones 68 deg
        const rad = deg * Math.PI / 180;
        const x = R * Math.sin(rad) + s * Math.max(0, ad - 1) * cw * (phone ? .12 : .3), z = R * (Math.cos(rad) - 1);
        const o = Math.min(1, Math.max(0, (2.9 - ad) / .7));
        c.style.transform = `perspective(${P}px) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${deg.toFixed(2)}deg)`;
        c.style.opacity = o.toFixed(3);
        c.style.visibility = o < .02 ? 'hidden' : '';
        c.style.zIndex = String(20 - Math.round(ad * 4));
        c.style.setProperty('--veil', Math.min(.55, ad * .26).toFixed(3));
      });
      const f = Math.min(N - 1, Math.max(0, Math.round(pos)));
      if (f !== front) {
        front = f;
        cards.forEach((c, i) => c.classList.toggle('is-front', i === f));
        now.textContent = String(f + 1).padStart(2, '0');
        root.dataset.front = f;
        bios.forEach(b => b.classList.toggle('is-on', +b.dataset.bio === f));
      }
      bar.style.transform = `scaleX(${Math.max(.06, pos / (N - 1)).toFixed(4)})`;
      prevB.disabled = f <= 0;
      nextB.disabled = f >= N - 1;
    }
    function paint() {
      const u = progress() * (N - 1), k = Math.min(N - 2, Math.floor(u));
      pos = k + ease(u - k);
      root.dataset.pos = pos.toFixed(3);
      place();
    }
    function measure() {
      const phone = innerWidth < 768;
      cw = cards[0].offsetWidth;
      root.style.setProperty('--stage-h', Math.round(cards[0].offsetHeight + (phone || innerHeight <= 760 ? 60 : 84)) + 'px');
      const step = phone ? Math.min(300, Math.max(200, innerHeight * .34)) : Math.min(360, Math.max(240, innerHeight * .4));
      travel = Math.round(step * (N - 1));
      const stackH = stack.getBoundingClientRect().height, bottomBar = phone ? 64 : 0;
      top = Math.round(Math.max(stackH + 12, (innerHeight - bottomBar + stackH - pin.offsetHeight) / 2));
      pin.style.top = top + 'px';
      root.style.height = Math.round(pin.offsetHeight + travel) + 'px';
      paint();
    }
    // scroll the page so that card i is at the front
    const yFor = i => scrollY + root.getBoundingClientRect().top - top + (i / (N - 1)) * travel;
    function goTo(i) {
      i = Math.min(N - 1, Math.max(0, i));
      pending = { i, t: performance.now() };
      scrollTo({ top: Math.round(yFor(i)) + (i ? 1 : 0), behavior: 'smooth' });
    }
    const base = () => (pending && performance.now() - pending.t < 900) ? pending.i : front;
    prevB.addEventListener('click', () => goTo(base() - 1));
    nextB.addEventListener('click', () => goTo(base() + 1));
    stage.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      goTo(base() + (e.key === 'ArrowRight' ? 1 : -1));
    });
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); }, { passive: true });
    addEventListener('resize', () => requestAnimationFrame(measure), { passive: true });
    addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
    // Drag (mouse) or a sideways swipe (touch-action: pan-y leaves vertical swipes to the browser): the page scrolls with
    // the finger (one card width = one doctor), and on release it settles on the nearest doctor in the swipe direction.
    let drag = null;
    stage.addEventListener('pointerdown', e => { if (e.button === 0) drag = { id: e.pointerId, x: e.clientX, y: scrollY, f: front, on: false, dx: 0 }; }, { passive: true });
    stage.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(drag.dx) < 8) return;
        drag.on = true;
        stage.classList.add('is-dragging');
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* pointer gone */ }
      }
      scrollTo({ top: drag.y - drag.dx * (travel / (N - 1)) / (cw * .9), behavior: 'instant' });
    }, { passive: true });
    const endDrag = () => {
      if (!drag) return;
      const d = drag; drag = null;
      stage.classList.remove('is-dragging');
      if (!d.on) return;
      let t = Math.round(pos);
      if (Math.abs(d.dx) > 30 && t === d.f) t += d.dx < 0 ? 1 : -1;
      goTo(t);
    };
    stage.addEventListener('pointerup', endDrag, { passive: true });
    stage.addEventListener('pointercancel', endDrag, { passive: true });
    // the cards behind the front one sit in the clipped stage, where lazy-loading would fetch them late: load them early
    if ('IntersectionObserver' in window) {
      const near = new IntersectionObserver(en => { if (en[0].isIntersecting) { $$('img', root).forEach(im => { im.loading = 'eager'; }); near.disconnect(); } }, { rootMargin: '150% 0px' });
      near.observe(root);
    }
  }
  $$('[data-ring]').forEach(ring);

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
