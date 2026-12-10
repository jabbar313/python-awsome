const WA_NUMBER = ""; // Clinic WhatsApp number, digits only with country code (for example "91" + number). Empty until the clinic confirms it.

// Lemora Dental Clinic, concept preview v2 (change round 4: one scroll entrance for the page). Vanilla JS, no libraries.
// The page is complete without this file: links work, nothing is hidden in HTML or CSS.
(function () {
  "use strict";

  var WA_TEXT = "Hello, I'd like to book an appointment at Lemora Dental Clinic.";

  // WhatsApp links: wa.me/?text=... until a number is set, then wa.me/<number>?text=...
  var digits = String(WA_NUMBER).replace(/\D/g, "");
  if (digits) {
    var url = "https://wa.me/" + digits + "?text=" + encodeURIComponent(WA_TEXT);
    document.querySelectorAll("a.wa-link").forEach(function (a) { a.setAttribute("href", url); });
  }

  // Online booking form: preview only. It has no action and no method, and this handler sends nothing anywhere.
  // The submit button ships disabled, so with JS off the form cannot be submitted at all.
  var form = document.getElementById("book-form");
  var msg = document.getElementById("form-msg");
  if (form && msg) {
    form.querySelectorAll("[data-js-enable]").forEach(function (b) { b.disabled = false; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector("#f-name");
      var day = form.querySelector("#f-day");
      var missing = [name, day].filter(function (f) { return !String(f.value).trim(); });
      [name, day].forEach(function (f) { f.setAttribute("aria-invalid", missing.indexOf(f) > -1 ? "true" : "false"); });
      if (missing.length) {
        msg.textContent = "Please add your name and a preferred day. Preview only: nothing is sent.";
        missing[0].focus();
        return;
      }
      msg.textContent = "Preview only: nothing is sent. In the live site this request will reach the clinic.";
    });
  }

  // Motion (change round 4, slowed in v8): one entrance style for the whole page. A block fades in and rises 32 px over
  // 1100 ms (same soft ease-out everywhere); blocks that arrive together follow each other 150 ms apart, in page order. The five
  // service tiles are blocks of their own, so they come in one by one; their grid is not animated.
  // The hidden first frame exists only here, through the Web Animations API, and moves the independent `translate`
  // property, never `transform`: the tiles' hover lift (transform) is never blocked, and once an entrance ends its
  // effect is gone (no fill-forwards), so nothing is left on the element. Nothing starts hidden in HTML or CSS;
  // with JS off or reduced motion everything simply shows.
  // Fix round (reveal on all sections): every block below the hero now carries .reveal item by item (booking head,
  // each option card, the form, each step, the footer columns), so no part of the page arrives as one slab or without
  // an entrance. A .reveal inside another .reveal is skipped, so nothing animates twice.
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("animate" in Element.prototype)) return;

  var EASE = "cubic-bezier(.22,.61,.36,1)";
  var DURATION = 1100;
  var STAGGER = 150;
  var FRAMES = [
    { opacity: 0, translate: "0 32px" },
    { opacity: 1, translate: "0 0" }
  ];
  var all = [];
  var enter = function (el, delay) {
    var anim = el.animate(FRAMES, { duration: DURATION, delay: delay, easing: EASE, fill: "backwards" });
    all.push(anim);
    return anim;
  };
  var showAll = function () {
    all.forEach(function (a) { try { a.finish(); } catch (err) { a.cancel(); } });
  };

  try {
    // Hero: on load.
    document.querySelectorAll("[data-hero]").forEach(function (el, i) { enter(el, i * STAGGER); });

    // Sections and tiles: held at the first frame until they scroll into view, then played once (no replay).
    var waiting = [];
    if ("IntersectionObserver" in window) {
      var play = function (els) {
        els.filter(function (el) { return el._reveal; })
          .sort(function (a, b) { return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1; })
          .forEach(function (el, k) {
            var anim = el._reveal;
            el._reveal = null;
            anim.effect.updateTiming({ delay: k * STAGGER });
            anim.play();
          });
      };
      var io = new IntersectionObserver(function (entries) {
        var arrived = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
        arrived.forEach(function (el) { io.unobserve(el); });
        play(arrived);
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
      document.querySelectorAll(".reveal").forEach(function (el) {
        if (el.parentElement && el.parentElement.closest(".reveal")) return; // its parent's entrance carries it
        if (el.getBoundingClientRect().bottom <= 0) return; // already scrolled past (restored scroll): leave as is
        var anim = enter(el, 0);
        anim.pause();
        anim.currentTime = 0;
        el._reveal = anim;
        waiting.push(el);
        io.observe(el);
      });

      // Backup for the observer: when scrolling pauses, show anything whose box has reached the viewport. Blocks already
      // scrolled past are shown at once; the ones in view play their entrance.
      var sweep = function () {
        var reached = waiting.filter(function (el) { return el._reveal && el.getBoundingClientRect().y < window.innerHeight; });
        reached.forEach(function (el) {
          if (el.getBoundingClientRect().bottom <= 0) { el._reveal.finish(); el._reveal = null; }
        });
        play(reached);
      };
      var t = null;
      window.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(sweep, 160); }, { passive: true });
      window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(sweep, 160); });
      window.addEventListener("hashchange", function () { setTimeout(sweep, 60); });
    }

    // Force-show net (house rule, 2.6 s): finish the hero entrance and anything already reached that is still held.
    setTimeout(function () {
      all.forEach(function (a) { if (a.playState === "running" && a.effect.target.hasAttribute("data-hero")) a.finish(); });
      waiting.forEach(function (el) {
        if (el._reveal && el.getBoundingClientRect().y < window.innerHeight) { el._reveal.finish(); el._reveal = null; }
      });
    }, 2600);

    // Printing or saving the page: show everything, including blocks not reached yet.
    window.addEventListener("beforeprint", function () {
      waiting.forEach(function (el) { el._reveal = null; });
      showAll();
    });
  } catch (err) {
    showAll(); // never leave anything held at the first frame
  }
})();
