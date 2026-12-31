/* Elite Dental Studio, Eranhipalam (Calicut) · concept preview by Tayhami Labs
   Vanilla JS, no network calls. Nothing is sent from this page: booking ends in a wa.me link the visitor sends. */
(function () {
  'use strict';
  var PHONE = '919745072555';
  var EASE = 'cubic-bezier(.22,1,.36,1)';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function anim(el, frames, opts) { if (reduce || !el || !el.animate) return null; return el.animate(frames, opts); }
  function wa(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Fixed top offset (banner + header) ---------- */
  var bar = $('#topbar'), hdr = $('#hdr');
  function setTop() {
    root.style.setProperty('--bar-h', bar.offsetHeight + 'px');
    root.style.setProperty('--hdr-h', $('.hdr__in').offsetHeight + 'px');
  }
  setTop();
  window.addEventListener('resize', setTop, { passive: true });
  function onScrollHdr() { hdr.classList.toggle('is-stuck', window.pageYOffset > 8); }
  window.addEventListener('scroll', onScrollHdr, { passive: true });
  onScrollHdr();

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menuBtn'), nav = $('#nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('click', function (e) { if (nav.classList.contains('is-open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false); });

  /* ---------- In-page links: smooth in JS (no CSS smooth scroll, so scroll-linked rows never lag) ---------- */
  var tween = 0;
  function scrollToY(y, dur) {
    cancelAnimationFrame(tween);
    var from = window.pageYOffset, d = y - from, t0 = 0;
    if (reduce || !dur || Math.abs(d) < 2) { window.scrollTo({ top: y, behavior: 'instant' }); return; }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      window.scrollTo({ top: from + d * e, behavior: 'instant' });
      if (k < 1) tween = requestAnimationFrame(step);
    }
    tween = requestAnimationFrame(step);
  }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, function () { cancelAnimationFrame(tween); }, { passive: true }); });
  $$('a[href^="#"]:not([data-open])').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1), t = id && document.getElementById(id);
      if (!t) return;
      e.preventDefault();
      var off = parseFloat(getComputedStyle(root).getPropertyValue('--bar-h')) + hdr.offsetHeight + 8;
      var y = id === 'top' ? 0 : t.getBoundingClientRect().top + window.pageYOffset - off;
      scrollToY(Math.max(0, y), Math.min(1100, 400 + Math.abs(y - window.pageYOffset) / 6));
      if (history.replaceState) history.replaceState(null, '', '#' + id);
    });
  });
  var navLinks = $$('.hdr__nav a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) navLinks.forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['treatments', 'doctors', 'clinic', 'hours', 'visit'].forEach(function (id) { var el = document.getElementById(id); if (el) secObs.observe(el); });
  }

  /* ---------- Open now (Asia/Kolkata) ---------- */
  var HOURS = { 0: [570, 1080], 1: [570, 1260], 2: [570, 1260], 3: [570, 1260], 4: [570, 1260], 5: [570, 1260], 6: [570, 1260] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; }
  function istNow() {
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false, year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
      return { day: wd, min: (+parts.hour % 24) * 60 + (+parts.minute), y: +parts.year, mo: +parts.month, d: +parts.day };
    } catch (e) { var n = new Date(); return { day: n.getDay(), min: n.getHours() * 60 + n.getMinutes(), y: n.getFullYear(), mo: n.getMonth() + 1, d: n.getDate() }; }
  }
  function status(now) {
    var h = HOURS[now.day];
    if (now.min >= h[0] && now.min < h[1]) return { open: true, text: 'Open now', sub: 'Until ' + fmt(h[1]) + ' today' };
    if (now.min < h[0]) return { open: false, text: 'Closed now', sub: 'Opens today at ' + fmt(h[0]) };
    var nd = (now.day + 1) % 7;
    return { open: false, text: 'Closed now', sub: 'Opens tomorrow at ' + fmt(HOURS[nd][0]) };
  }
  function paintStatus() {
    var now = istNow(), s = status(now);
    $$('[data-status]').forEach(function (el) { el.textContent = s.text; el.classList.toggle('is-closed', !s.open); });
    $$('[data-status-sub]').forEach(function (el) { el.textContent = s.sub; });
    $$('.hours__table tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-day') === now.day); });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- Hero intro + section reveals (nothing hidden in CSS; 2.6 s safety net) ---------- */
  var running = [];
  $$('[data-intro]').forEach(function (el, i) {
    var a = anim(el, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 80 + i * 110, easing: EASE, fill: 'backwards' });
    if (a) running.push(a);
  });
  setTimeout(function () { running.forEach(function (a) { if (a.playState !== 'finished') a.finish(); }); }, 2600);
  if (!reduce && 'IntersectionObserver' in window) {
    var revObs = new IntersectionObserver(function (es) {
      var shown = es.filter(function (e) { return e.isIntersecting; });
      shown.forEach(function (e, i) {
        revObs.unobserve(e.target);
        var a = anim(e.target, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: i * 90, easing: EASE, fill: 'backwards' });
        if (a) setTimeout(function () { if (a.playState !== 'finished') a.finish(); }, 2600 + i * 90);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) revObs.observe(el); });
  }

  /* ---------- Treatment tiles: slow opener ----------
     Tiles below the fold at load get their opening animations created and held on frame one (JS only, so with JS off
     every tile is simply visible). When a tile enters the viewport it plays: rise, then a teal curtain lifts off the
     3D picture, then the text fades in. Tiles entering together open 150 ms apart. Once per tile. */
  var tiles = $$('.tile');
  tiles.forEach(function (t) { var c = document.createElement('span'); c.className = 'tile__curtain'; c.setAttribute('aria-hidden', 'true'); $('.tile__pic', t).appendChild(c); });
  if (!reduce && Element.prototype.animate && 'IntersectionObserver' in window) {
    var held = new Map();
    var hold = function (t) {
      var pic = $('.tile__pic img', t), cur = $('.tile__curtain', t), txt = $('.tile__txt', t), plus = $('.tile__plus', t);
      var list = [
        [t, [{ opacity: 0, transform: 'translateY(46px)' }, { opacity: 1, transform: 'none' }], 0, 1000],
        [cur, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 260, 1000],
        [pic, [{ transform: 'scale(1.12)', filter: 'blur(6px)' }, { transform: 'scale(1)', filter: 'blur(0)' }], 260, 1100],
        [txt, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 560, 800]
      ];
      if (plus) list.push([plus, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 820, 600]);
      var anims = list.map(function (d) { var a = d[0].animate(d[1], { duration: d[3], delay: d[2], easing: EASE, fill: 'backwards' }); a.pause(); a._base = d[2]; return a; });
      held.set(t, anims);
      t.classList.add('is-pending');
    };
    var play = function (t, delay) {
      var anims = held.get(t); if (!anims) return;
      held.delete(t);
      t.classList.remove('is-pending'); t.classList.add('is-opening');
      anims.forEach(function (a) { try { a.effect.updateTiming({ delay: a._base + delay }); a.play(); } catch (err) { a.cancel(); } });
      var end = delay + 1700;
      setTimeout(function () { t.classList.remove('is-opening'); t.classList.add('is-open'); }, end);
      setTimeout(function () { anims.forEach(function (a) { if (a.playState !== 'finished') a.finish(); }); }, end + 2600);
    };
    var tileObs = new IntersectionObserver(function (es) {
      var shown = es.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      shown.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
      shown.forEach(function (t, i) { tileObs.unobserve(t); play(t, i * 150); });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    tiles.forEach(function (t) { if (t.getBoundingClientRect().top > window.innerHeight) { hold(t); tileObs.observe(t); } });
    window.addEventListener('beforeprint', function () { held.forEach(function (anims) { anims.forEach(function (a) { a.cancel(); }); }); held.clear(); });
  }

  /* ---------- Treatment details + side sheet ---------- */
  var TX = {
    implants: { cat: 'Replace a tooth', t: 'Dental Implants', img: 'implants', book: 'Dental implants',
      p: ['A dental implant is a small titanium post placed in the jawbone to replace the root of a missing tooth. Once it has bonded with the bone, a crown, bridge or denture is fixed on top, without leaning on the teeth next to it.',
          'Gum health, bone support, bite and medical history are checked first, and the implant plan is confirmed only after your X-ray and bone assessment.'],
      who: 'Who does it: Dr. Amrita Sathianathan, Prosthodontics & Implantology (BDS, MDS).' },
    invisalign: { cat: 'Straighten teeth', t: 'Invisalign & Clear Aligners', img: 'invisalign', book: 'Invisalign / clear aligners',
      p: ['Invisalign uses a series of clear, removable plastic trays. Each set is changed every one to two weeks and gradually shifts teeth into position, without metal wires. You take them out to eat, brush and floss.',
          'It is used for crowding, gaps and bite problems. How long it takes depends on your case and is confirmed by your orthodontist after the scan.'],
      who: 'Who does it: Dr. Vidhu S, Invisalign Certified Orthodontist (BDS, MDS).' },
    braces: { cat: 'Straighten teeth', t: 'Braces', img: 'orthodontics', book: 'Braces',
      p: ['Braces move crooked, crowded or gapped teeth into a better bite over a planned series of visits.',
          'Your orthodontist checks your teeth, bite and X-rays first, then explains whether braces or aligners suit you better.'],
      who: 'Who does it: Dr. Vidhu S, Orthodontics (BDS, MDS).' },
    rootcanal: { cat: 'Inside the tooth', t: 'Root Canal Treatment', img: 'rootcanal', book: 'Root canal treatment',
      p: ['Root canal treatment removes infected or damaged pulp from inside a tooth, cleans and shapes the canals, and seals them. The aim is to keep the natural tooth instead of removing it.',
          'Signs worth a check: a toothache that is worse at night, sensitivity that does not settle, gum swelling, or pain when biting. Your dentist confirms the number of sittings after the first X-ray.'],
      who: "Who does it: the clinic's endodontics team." },
    paediatric: { cat: 'Children', t: 'Paediatric Dentistry', img: 'paediatric', book: "Children's dentistry",
      p: ['Check-ups, fillings, sealants and preventive care for children, planned around their age and the teeth they have.',
          'The pedodontists explain each step in a way that suits the child, and keep parents involved throughout.'],
      who: 'Who does it: Dr. Amal Sidharth (Managing Director) and Dr. Megha Mohan, Pedodontics & Preventive Dentistry (BDS, MDS).' },
    laser: { cat: 'Gums & soft tissue', t: 'Laser Dentistry', img: 'laser', book: 'Gum or laser treatment',
      p: ['Laser dentistry uses focused light for selected gum and soft tissue procedures, such as treating gum infection.',
          'Not every problem needs a laser. Your dentist confirms whether it is the right approach after examining your gums.'],
      who: "Who does it: the clinic's laser dentistry team." },
    gums: { cat: 'Gums', t: 'Advanced Gum Treatments', img: 'periodontal', book: 'Gum or laser treatment',
      p: ['If your gums bleed when you brush, feel sore, look swollen or are pulling away from your teeth, it is worth a check. Treatment ranges from deep cleaning to gum surgery, depending on what the examination shows.',
          'Gum disease left alone can affect the bone that holds teeth in place, so it is worth having it looked at early.'],
      who: "Who does it: the clinic's periodontics team." },
    crowns: { cat: 'Replace a tooth', t: 'Crowns & Bridges', img: 'prosthetic', book: 'Crowns or bridges',
      p: ['A crown covers and protects a weakened or heavily filled tooth. A bridge replaces one or more missing teeth by joining a false tooth to the teeth on either side.',
          'Both are made to fit your bite and the teeth around them, after an examination and X-ray.'],
      who: 'Who does it: Dr. Amrita Sathianathan, Prosthodontics (BDS, MDS).' },
    smile: { cat: 'Cosmetic', t: 'Smile Design & Veneers', img: 'smile', book: 'Smile design',
      p: ['Smile design uses veneers, crowns and onlays to change the shape, size or colour of teeth you are not happy with. A veneer is a thin shell bonded to the front of a tooth.',
          'The plan looks at your teeth together with your face and your own preferences, and is agreed with you before any work begins.'],
      who: "Who does it: planned with the clinic's prosthodontics team." },
    fillings: { cat: 'Repair a tooth', t: 'Dental Fillings', img: 'restorative', book: 'A filling',
      p: ['A filling rebuilds a tooth worn down by decay, a chip or a crack, in a colour matched to your natural teeth.',
          'An X-ray or examination comes first, so you know how deep the problem goes before anything is done.'],
      who: '' },
    surgery: { cat: 'Surgery', t: 'Wisdom Teeth & Oral Surgery', img: 'surgical', book: 'Wisdom tooth or oral surgery',
      p: ['Wisdom teeth that are stuck, painful or causing infection can be removed after an X-ray shows their position.',
          'Oral and maxillofacial surgery also covers surgical correction of jaw position when braces alone cannot fix the bite. The procedure, the numbing and the aftercare are explained to you before the day.'],
      who: 'Who does it: the front desk confirms which specialist sees you after the X-ray.' },
    tmj: { cat: 'Jaw, pain & sleep', t: 'Orofacial Pain & TMJ', img: 'tmj', book: 'Jaw pain (TMJ)',
      p: ['Clicking or painful jaw joints, clenching and grinding, ongoing facial pain and some sleep-related problems can involve the jaw joint and the muscles around it.',
          'Care is planned after a full examination of the joint and your bite, and may include a custom night guard.'],
      who: 'Who does it: Dr. Amrita Sathianathan, Fellowship in Orofacial Pain & Dental Sleep Medicine.' }
  };
  // left|right edge colours (top, middle, bottom) of each 3D picture, so the 16:9 sheet box continues its own backdrop
  var EDGE = { implants: 'EFF0F1 F1F7F7 F2F8F8|D8ECEB E1F2F1 E3EFEF', invisalign: 'F9F9F7 F2F9F8 EDF5F5|ECF5F4 E3F3F0 DEF1ED', orthodontics: 'ECF0F1 ECF5F4 DCEFE9|E8F1F0 E8F2F1 DAEDE7', rootcanal: 'EDEFF1 F0F6F6 F1F5F8|E0F0ED E3F3F0 E5F4F1', paediatric: 'F5F9FA EDF7F8 E4F3EF|F5F9FA EDF7F8 E4F3F0', laser: 'D5E5E2 E9F3F2 EEF8F7|D6E6E3 EBF5F4 F3FFFF', periodontal: 'D5E5E2 E4EDEC F1F7F7|D5E5E3 E4EDEC E8F0F1', prosthetic: 'F6F9FC EDF7F8 E2F3ED|F5F9FB EDF7F8 E1F3ED', smile: 'D5E6E4 E4EEEF F4FAFA|D3E5E1 E5EFEE E9F0F1', restorative: 'E4EDEA E9F4F0 F2F5F4|DFF0EA E7F3EF E5F0EC', surgical: 'E4EDEC E6EDEF E3F3F0|EEF2F3 F0F6F6 E8F4F2', tmj: 'D5E5E2 E5EFEF F4FAFA|D3E5E1 E5EFEE E9F0F1' };
  function edgeBg(img) {
    var e = EDGE[img]; if (!e) return '';
    var g = e.split('|').map(function (side) { return 'linear-gradient(180deg, #' + side.split(' ').join(', #') + ')'; });
    return g[0] + ' left / 50% 100% no-repeat, ' + g[1] + ' right / 50% 100% no-repeat';
  }
  // phone list tiles frame the whole 3D object; any gap above or below the picture continues its top and bottom edge colours
  tiles.forEach(function (t) {
    var e = EDGE[(TX[t.getAttribute('data-id')] || {}).img]; if (!e) return;
    var s = e.split('|').map(function (side) { return side.split(' '); });
    $('.tile__pic', t).style.background = 'linear-gradient(90deg, #' + s[0][0] + ', #' + s[1][0] + ') top / 100% 50% no-repeat, linear-gradient(90deg, #' + s[0][2] + ', #' + s[1][2] + ') bottom / 100% 50% no-repeat';
  });
  // slide pictures: on short screens the box is wider than the 3:2 picture; the box continues the picture's own backdrop
  $$('.slide__pic img').forEach(function (im) { var m = /3d\/([a-z]+)\./.exec(im.getAttribute('src')); if (m && EDGE[m[1]]) im.parentNode.parentNode.style.background = edgeBg(m[1]); });
  var sheet = $('#sheet'), panel = $('.sheet__panel', sheet), lastFocus = null, curTx = null;
  function openSheet(id, trigger) {
    var t = TX[id]; if (!t) return;
    curTx = id; lastFocus = trigger || document.activeElement;
    $('#sheetImg').src = 'assets/3d/' + t.img + (supportsWebp ? '.webp' : '.jpg');
    $('.sheet__pic', sheet).style.background = edgeBg(t.img);
    $('#sheetCat').textContent = t.cat;
    $('#sheetTitle').textContent = t.t;
    $('#sheetText').innerHTML = t.p.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    $('#sheetWho').textContent = t.who || 'Planned after your check-up at the clinic.';
    $('#sheetWa').href = wa('Hello Elite Dental Studio Calicut, I would like to ask about ' + t.t + '.');
    sheet.hidden = false;
    root.style.overflow = 'hidden';
    paused.sheet = true;
    // slow open: scrim fades, panel slides in (~520 ms), then its contents settle
    anim($('.sheet__scrim', sheet), [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    anim(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 560, easing: EASE });
    $$('.sheet__pic, .sheet__body > *, .sheet__cta', sheet).forEach(function (el, i) { anim(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 180 + i * 60, easing: EASE, fill: 'backwards' }); });
    $('.sheet__scroll', sheet).scrollTop = 0;
    $('.sheet__x', sheet).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    var done = function () { sheet.hidden = true; root.style.overflow = ''; paused.sheet = false; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    if (panel.getAnimations) panel.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
    var a = anim(panel, [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 420, easing: 'cubic-bezier(.55,0,.6,.2)', fill: 'forwards' });
    anim($('.sheet__scrim', sheet), [{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
    if (a) { var once = false, f = function () { if (once) return; once = true; a.cancel(); done(); }; a.onfinish = f; setTimeout(f, 600); } else done();
  }
  var supportsWebp = (function () { try { return document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0; } catch (e) { return false; } })();
  tiles.forEach(function (t) { t.addEventListener('click', function () { openSheet(t.getAttribute('data-id'), t); }); });
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); openSheet(b.getAttribute('data-open'), b); }); });
  $$('[data-close]', sheet).forEach(function (el) { el.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function (e) {
    if (sheet.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
    if (e.key === 'Tab') {
      var f = $$('a[href], button:not([disabled])', panel); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#sheetBook').addEventListener('click', function () {
    var t = TX[curTx]; closeSheet();
    setTimeout(function () { bookTreatment(t.book); }, 300);
  });

  /* ---------- Scroll-linked horizontal rows (carousel + clinic strip) ----------
     With motion allowed, the section pins (position: sticky) and page scroll moves the track with translate3d:
     scrolling down moves it forward, up moves it back. Buttons, dots, keys, drag and swipe all move the PAGE scroll,
     so the row, counter and page never fall out of step. Reduced motion or no sticky: a plain swipeable snap row. */
  var paused = { sheet: false };
  function linkRow(sec, o) {
    var pin = $(o.pin, sec), view = $(o.view, sec), track = $(o.track, sec);
    var cards = Array.prototype.slice.call(track.children);
    var pinned = !reduce && window.CSS && CSS.supports && CSS.supports('position', 'sticky');
    var travel = 0, speed = 1, curX = 0, raf = 0, idx = -1;
    function cardX(i) { return cards[i].offsetLeft - cards[0].offsetLeft; }
    function maxX() { return pinned ? travel : view.scrollWidth - view.clientWidth; }
    function posX() { return pinned ? curX : view.scrollLeft; }
    function current() {
      var x = posX(), m = maxX();
      if (x >= m - 4) return cards.length - 1;
      var i = 0, near = Infinity;
      cards.forEach(function (c, k) { var d = Math.abs(Math.min(cardX(k), m) - x); if (d < near) { near = d; i = k; } });
      return i;
    }
    function paint() {
      var i = current(), m = maxX(), x = posX();
      if (o.onIndex && i !== idx) o.onIndex(i);
      idx = i;
      if (o.line) o.line.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, Math.max(0, x / m)) : 1).toFixed(4) + ')';
      if (o.prev) o.prev.disabled = x <= 4;
      if (o.next) o.next.disabled = x >= m - 4;
    }
    function pageTop() { return window.pageYOffset + sec.getBoundingClientRect().top; }
    // where the pin sticks: under the header, or lower when CSS centres a shorter band (phone clinic strip)
    function pinTop() { var t = parseFloat(getComputedStyle(pin).top); return isNaN(t) ? hdrBottom() : Math.max(t, hdrBottom()); }
    function go(i, smooth) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      var x = Math.min(maxX(), cardX(i));
      if (pinned) scrollToY(pageTop() - pinTop() + x / speed, smooth === false ? 0 : 650);
      else view.scrollTo({ left: x, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (o.prev) o.prev.addEventListener('click', function () { go(current() - 1); if (o.onUser) o.onUser(); });
    if (o.next) o.next.addEventListener('click', function () { go(current() + 1); if (o.onUser) o.onUser(); });
    view.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(current() + (e.key === 'ArrowRight' ? 1 : -1)); if (o.onUser) o.onUser(); }
    });
    var api = { go: go, current: current, count: cards.length, pinned: pinned, isActive: function () { var r = sec.getBoundingClientRect(), t = pinTop(); return pinned && r.top <= 2 + t && r.bottom >= t + pin.offsetHeight - 2; } };

    if (!pinned) {
      view.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
      window.addEventListener('resize', paint, { passive: true });
      paint();
      return api;
    }
    sec.classList.add('is-pinned');
    function update() {
      var dist = travel / speed;
      var top = sec.getBoundingClientRect().top - pinTop();
      var p = dist > 0 ? Math.min(1, Math.max(0, -top / dist)) : 0;
      curX = p * travel;
      track.style.transform = 'translate3d(' + (-curX).toFixed(1) + 'px,0,0)';
      paint();
    }
    function measure() {
      speed = window.innerWidth < 761 ? 1.6 : 1.4;
      travel = o.lastLeft ? cardX(cards.length - 1) : Math.max(0, track.scrollWidth - view.clientWidth);
      travel = Math.max(0, Math.min(travel, track.scrollWidth - cards[0].offsetLeft));
      if (o.heightVar) root.style.setProperty(o.heightVar, pin.offsetHeight + 'px');
      sec.style.height = Math.ceil(pin.offsetHeight + travel / speed) + 'px';
      update();
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(measure); }, { passive: true });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if ('ResizeObserver' in window) new ResizeObserver(function () { requestAnimationFrame(measure); }).observe(pin);
    measure();
    // off-screen cards sit behind the clip, so fetch their pictures as the section nears
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; $$('img', track).forEach(function (im) { im.loading = 'eager'; }); near.disconnect(); }, { rootMargin: '120% 0px' });
      near.observe(sec);
    }
    // gestures move the page; the page moves the row (1 px of row = 1/speed px of page)
    function nudge(dx) { cancelAnimationFrame(tween); window.scrollTo({ top: window.pageYOffset + dx / speed, behavior: 'instant' }); }
    view.addEventListener('wheel', function (e) {
      var dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (dx && Math.abs(dx) > Math.abs(e.shiftKey ? 0 : e.deltaY)) { nudge(dx * (e.deltaMode === 1 ? 16 : 1)); if (o.onUser) o.onUser(); }
    }, { passive: true });
    var drag = null;
    view.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('button, a')) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, on: false, start: current() };
    }, { passive: true });
    view.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { drag.on = true; view.classList.add('is-drag'); try { view.setPointerCapture(e.pointerId); } catch (err) {} if (o.onUser) o.onUser(); }
        else { if (Math.abs(dy) > 10) drag = null; return; }
      }
      nudge(drag.last - e.clientX);
      drag.last = e.clientX;
    }, { passive: true });
    function endDrag(e) {
      if (!drag) return;
      var d = drag; drag = null;
      if (!d.on) return;
      view.classList.remove('is-drag');
      var dx = (e && e.clientX != null ? e.clientX : d.last) - d.x;
      // direction-based snap: a short swipe still moves one card
      go(Math.abs(dx) > 40 ? d.start + (dx < 0 ? 1 : -1) : d.start);
    }
    view.addEventListener('pointerup', endDrag, { passive: true });
    view.addEventListener('pointercancel', endDrag, { passive: true });
    view.addEventListener('dragstart', function (e) { e.preventDefault(); });
    view.addEventListener('scroll', function () { if (view.scrollLeft) view.scrollLeft = 0; }, { passive: true });
    return api;
  }
  function hdrBottom() { return hdr.getBoundingClientRect().bottom; }

  /* Specialties carousel: dots, counter, Pause, slow autoplay (only while the row is pinned on screen and the
     visitor has been idle; it stops at the last slide instead of wrapping, so it never yanks the page back up). */
  var car = $('[data-car]');
  if (car) {
    var dots = $$('.car__dot', car), nowEl = $('[data-car-now]', car), statusEl = $('[data-car-status]', car);
    var toggle = $('.car__toggle', car), slides = $$('.slide', car);
    var playing = !reduce, lastInput = Date.now(), timer = 0;
    var carApi = linkRow(car, {
      pin: '.car__pin', view: '.car__view', track: '.car__track', lastLeft: true,
      prev: $('.car__prev', car), next: $('.car__next', car), line: $('.car__line span', car),
      onIndex: function (i) {
        dots.forEach(function (d, n) { if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
        slides.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
        nowEl.textContent = ('0' + (i + 1)).slice(-2);
        statusEl.textContent = 'Showing slide ' + (i + 1) + ' of ' + slides.length + ': ' + slides[i].getAttribute('aria-label');
      },
      onUser: function () { setPlaying(false); }
    });
    dots.forEach(function (d, n) { d.addEventListener('click', function () { carApi.go(n); setPlaying(false); }); });
    // phones (pinned, one column): measure the tallest slide text and give every slide that height, so every picture is
    // the same height and every title starts at the same y from slide to slide
    var txts = $$('.slide__txt', car);
    function sizeSlides() {
      car.style.removeProperty('--slide-txt-h');
      if (!carApi.pinned || window.innerWidth > 760) return;
      // the text block has min-height: 0, so a short screen (320x640) squeezes its row; measure with its content height
      var h = 0;
      txts.forEach(function (t) { t.style.minHeight = 'auto'; });
      txts.forEach(function (t) { h = Math.max(h, t.offsetHeight); });
      txts.forEach(function (t) { t.style.minHeight = ''; });
      if (h) car.style.setProperty('--slide-txt-h', Math.ceil(h) + 'px');
    }
    sizeSlides();
    window.addEventListener('resize', function () { requestAnimationFrame(sizeSlides); }, { passive: true });
    window.addEventListener('load', sizeSlides);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeSlides);
    function setPlaying(on) {
      playing = on && !reduce;
      toggle.setAttribute('aria-label', playing ? 'Pause autoplay' : 'Play autoplay');
      toggle.setAttribute('aria-pressed', String(!playing));
      $('use', toggle).setAttribute('href', playing ? '#i-pause' : '#i-play');
    }
    toggle.addEventListener('click', function () { setPlaying(!playing); lastInput = Date.now(); });
    if (reduce) { toggle.disabled = true; setPlaying(false); }
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, function () { lastInput = Date.now(); }, { passive: true }); });
    timer = setInterval(function () {
      if (!playing || paused.sheet || document.hidden || !carApi.isActive()) return;
      if (Date.now() - lastInput < 6500) return;
      var i = carApi.current();
      if (i >= carApi.count - 1) return;
      carApi.go(i + 1);
    }, 6500);
  }

  /* Clinic photo strip */
  var clinic = $('[data-strip]');
  if (clinic) {
    var cNow = $('[data-strip-now]', clinic);
    linkRow(clinic, {
      pin: '.strip__pin', view: '.strip__view', track: '.strip__track', lastLeft: false, heightVar: '--strip-h',
      prev: $('[data-strip-prev]', clinic), next: $('[data-strip-next]', clinic), line: $('.strip__line span', clinic),
      onIndex: function (i) { cNow.textContent = ('0' + (i + 1)).slice(-2); }
    });
  }

  /* ---------- Booking widget (sends nothing) ---------- */
  var form = $('#booker'), steps = $$('.bstep', form), prog = $$('.booker__prog li', form);
  var nameIn = $('#bName'), phoneIn = $('#bPhone'), sum = $('#bSum'), goBtn = $('#bGo');
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  (function buildDays() {
    var box = $('#days'), now = istNow(), html = '';
    var base = new Date(Date.UTC(now.y, now.mo - 1, now.d));
    for (var k = 0; k < 7; k++) {
      var dt = new Date(base.getTime() + k * 864e5), wd = dt.getUTCDay();
      var label = k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : DAYS[wd].slice(0, 3);
      var val = (k === 0 ? 'today, ' : k === 1 ? 'tomorrow, ' : '') + DAYS[wd] + ' ' + dt.getUTCDate() + ' ' + MON[dt.getUTCMonth()];
      if (k === 0 && now.min >= HOURS[wd][1] - 60) continue;
      html += '<label><input type="radio" name="day" value="' + esc(val) + '" data-wd="' + wd + '"><span>' + label + '<small>' + dt.getUTCDate() + ' ' + MON[dt.getUTCMonth()] + '</small></span></label>';
    }
    box.insertAdjacentHTML('beforeend', html);
  })();
  function val(n) { var i = form.querySelector('input[name="' + n + '"]:checked'); return i ? i.value : ''; }
  function sessNote() {
    var d = form.querySelector('input[name="day"]:checked'), wd = d && d.getAttribute('data-wd');
    $('#sessNote').textContent = wd === '0' ? 'Sunday hours: 9:30 AM to 6:00 PM, so evening means up to 6:00 PM.' : 'Open every day. Monday to Saturday 9:30 AM to 9:00 PM, Sunday 9:30 AM to 6:00 PM.';
  }
  function phoneOk() { var d = phoneIn.value.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d === '' || /^[6-9]\d{9}$/.test(d); }
  function message() {
    var n = nameIn.value.trim();
    return 'Hello Elite Dental Studio Calicut, I would like to book: ' + val('treatment') + '.\nDay: ' + val('day') + ', ' + val('session') + '.' +
      (n ? '\nName: ' + n + '.' : '') + (phoneIn.value.trim() && phoneOk() ? '\nMobile: ' + phoneIn.value.trim() + '.' : '');
  }
  function refresh() {
    goBtn.href = wa(message());
    sum.innerHTML = '<b>' + esc(val('treatment')) + '</b> · ' + esc(val('day')) + ', ' + esc(val('session')) + (nameIn.value.trim() ? ' · ' + esc(nameIn.value.trim()) : '');
    phoneIn.classList.toggle('is-bad', !phoneOk());
  }
  function go(n) {
    steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
    prog.forEach(function (p, i) { p.classList.toggle('is-on', i < n); });
    var s = form.querySelector('.bstep[data-step="' + n + '"]');
    anim(s, [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
    refresh();
  }
  $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { go(+b.closest('.bstep').getAttribute('data-step') + 1); }); });
  $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { go(+b.closest('.bstep').getAttribute('data-step') - 1); }); });
  form.addEventListener('change', function () { sessNote(); refresh(); });
  [nameIn, phoneIn].forEach(function (i) { i.addEventListener('input', refresh); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  sessNote(); refresh();
  function bookTreatment(v) {
    var input = $$('input[name="treatment"]', form).filter(function (i) { return i.value === v; })[0];
    if (!input) {
      var opts = $('.opts', form);
      opts.insertAdjacentHTML('beforeend', '<label><input type="radio" name="treatment" value="' + esc(v) + '"><span>' + esc(v) + '</span></label>');
      input = opts.lastElementChild.querySelector('input');
    }
    input.checked = true;
    go(2);
    var off = parseFloat(getComputedStyle(root).getPropertyValue('--bar-h')) + hdr.offsetHeight + 8;
    var y = $('#book').getBoundingClientRect().top + window.pageYOffset - off;
    scrollToY(y, 700);
  }

  /* ---------- Tap-to-load map: nothing from Google loads until the visitor asks ---------- */
  var mapBtn = $('#mapBtn');
  if (mapBtn) mapBtn.addEventListener('click', function () {
    var box = $('#map'), f = document.createElement('iframe');
    f.src = mapBtn.getAttribute('data-src');
    f.title = 'Elite Dental Studio Calicut map';
    f.loading = 'lazy';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.setAttribute('allowfullscreen', '');
    box.appendChild(f);
    box.classList.add('is-live');
    f.focus({ preventScroll: true });
  });

  /* ---------- AI receptionist demo (scripted, offline, answers only from the clinic's published facts) ---------- */
  var chat = $('#chat'), cpanel = $('#chatPanel'), fab = $('#chatFab'), log = $('#chatLog'), cform = $('#chatForm'), cin = $('#chatIn');
  var A = [
    [/(price|cost|fee|charge|rate|how much|₹|rs\.?\s?\d|emi|afford)/i, function () { return 'Fees depend on what your dentist plans after the check-up, so I can\'t quote prices here. The front desk can help on WhatsApp or at +91 97450 72555.'; }],
    [/(emergenc|urgent|swell|severe|bleeding a lot|accident|broke)/i, function () { return 'For an urgent problem, call the clinic on +91 97450 72555 or 0495 3552 555. Elite Dental Studio also lists an emergency contact: +91 90486 11911.'; }],
    [/(open|hour|timing|time|today|sunday|close|when)/i, function () { var s = status(istNow()); return 'The Eranhipalam clinic is open Monday to Saturday 9:30 AM to 9:00 PM, and Sunday 9:30 AM to 6:00 PM.\nRight now: ' + s.text.toLowerCase() + '. ' + s.sub + '.'; }],
    [/(where|location|address|direction|map|reach|bus|auto|station|parking|landmark)/i, function () { return 'The Mezzanine Floor, Apollo Tower, opposite Swapna Nagari, Mini Bypass Rd, Eranhipalam, Kozhikode 673006. The Eranhipalam bus stop is about 200 to 300 metres away, and Kozhikode Railway Station is about 3 km.'; }],
    [/(invisalign|aligner|brace|ortho|crooked|straight|gap)/i, function () { return 'Invisalign, clear aligners and braces are done by Dr. Vidhu S, Invisalign Certified Orthodontist (BDS, MDS).'; }],
    [/(child|kid|son|daughter|baby|pedo|paedo|pedia)/i, function (q) { return (yesNo(q) ? 'Yes. ' : '') + 'Dr. Amal Sidharth (Managing Director) and Dr. Megha Mohan, both Pedodontics & Preventive Dentistry (BDS, MDS), see children at the clinic.'; }],
    [/(jaw|tmj|grind|clench|facial pain|headache|sleep|snor)/i, function () { return 'Jaw joint (TMJ) problems, clenching and facial pain are seen by Dr. Amrita Sathianathan, who holds a Fellowship in Orofacial Pain & Dental Sleep Medicine.'; }],
    [/(implant|missing|denture|crown|bridge|veneer|smile)/i, function () { return 'Implants, crowns and bridges are handled by Dr. Amrita Sathianathan, Prosthodontics & Implantology (BDS, MDS). Smile design and veneers are planned with the clinic\'s prosthodontics team.'; }],
    [/(root canal|rct|toothache|tooth pain|sensitiv)/i, function () { return 'Root canals are done by the clinic\'s endodontics team. An X-ray comes first, then the dentist explains what the tooth needs. Book a check-up on WhatsApp: +91 97450 72555.'; }],
    [/(gum|laser|bleed)/i, function () { return 'Gum treatment and laser dentistry are planned after a gum check. The laser is used for selected gum and soft tissue procedures.'; }],
    [/(doctor|dentist|specialist|who|team)/i, function () { return 'The Calicut team: Dr. Amal Sidharth and Dr. Megha Mohan (Pedodontics), Dr. Amrita Sathianathan (Prosthodontics & Implantology) and Dr. Vidhu S (Orthodontics). All BDS, MDS.'; }],
    [/(book|appointment|slot|visit|consult)/i, function () { return 'You can book on WhatsApp (+91 97450 72555) or by phone. The "Book in three taps" form on this page prepares the WhatsApp message for you.'; }],
    [/(phone|call|number|contact|email|mail|whatsapp)/i, function () { return 'Mobile and WhatsApp: +91 97450 72555. Landline: 0495 3552 555. Email: elitedentalstudioreception@gmail.com'; }],
    [/(hi|hello|hey|namaste|good (morning|evening|afternoon))/i, function () { return 'Hello! Ask me about timings, location, doctors or treatments at the Eranhipalam clinic.'; }]
  ];
  // a "Yes." lead only fits a yes/no question ("Do you treat children?"), never a "who" question ("Who treats children?")
  function yesNo(q) { return /^\s*(is|are|do|does|can|could|will|would|have|has|should)\b/i.test(q); }
  function answer(q) { for (var i = 0; i < A.length; i++) if (A[i][0].test(q)) return A[i][1](q); return 'I can only answer from the clinic\'s published details. For anything else, the front desk will help: WhatsApp or call +91 97450 72555.'; }
  function add(text, who) { var m = document.createElement('div'); m.className = 'msg msg--' + who; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function ask(q) {
    q = (q || '').trim(); if (!q) return;
    add(q, 'me');
    var typing = add('…', 'bot');
    setTimeout(function () { typing.textContent = answer(q); log.scrollTop = log.scrollHeight; }, reduce ? 0 : 520);
  }
  var mchat = $('#mbarChat');
  function toggleChat(open) {
    cpanel.hidden = !open; fab.setAttribute('aria-expanded', String(open));
    if (mchat) mchat.setAttribute('aria-expanded', String(open));
    if (open) { anim(cpanel, [{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE }); cin.focus({ preventScroll: true }); }
    tuck();
  }
  fab.addEventListener('click', function () { toggleChat(cpanel.hidden); });
  if (mchat) mchat.addEventListener('click', function () { toggleChat(cpanel.hidden); });
  $('[data-chat-close]').addEventListener('click', function () { toggleChat(false); (window.innerWidth < 761 && mchat ? mchat : fab).focus({ preventScroll: true }); });
  cform.addEventListener('submit', function (e) { e.preventDefault(); var q = cin.value; cin.value = ''; ask(q); });
  $$('#chatQuick button').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpanel.hidden && sheet.hidden) toggleChat(false); });
  // keep the bubble out of the way on the phone's first screen, over the booking form and at the very bottom
  // also over the doctors' cards, whose last lines sit where the bubble floats
  // also on the first screen (hero card buttons), over the carousel controls, the doctors' cards and the FAQ cards
  var bookVis = false, docsVis = false, carVis = false, faqVis = false;
  function tuck() {
    var small = window.innerWidth < 761;
    var atEnd = window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 260;
    var first = window.pageYOffset < window.innerHeight * .6;
    chat.classList.toggle('is-tucked', cpanel.hidden && ((small && bookVis) || first || docsVis || carVis || faqVis || atEnd));
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { bookVis = es[0].isIntersecting; tuck(); }, { threshold: .2 }).observe(form);
    var dg = $('#docsGrid'), cf = $('.car__foot');
    if (dg) new IntersectionObserver(function (es) { docsVis = es[0].isIntersecting; tuck(); }, { rootMargin: '0px 0px -60px 0px' }).observe(dg);
    if (cf) new IntersectionObserver(function (es) { carVis = es[0].isIntersecting; tuck(); }).observe(cf);
    var fq = $('.faq__list');
    if (fq) new IntersectionObserver(function (es) { faqVis = es[0].isIntersecting; tuck(); }, { rootMargin: '0px 0px -60px 0px' }).observe(fq);
  }
  window.addEventListener('scroll', tuck, { passive: true });
  window.addEventListener('resize', tuck, { passive: true });
  tuck();
})();
