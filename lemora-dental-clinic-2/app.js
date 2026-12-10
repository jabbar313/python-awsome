const WA_NUMBER = ""; // Clinic WhatsApp number, digits only with country code (for example "91" + number). Empty until the clinic confirms it.

// Lemora Dental Clinic, concept preview v2. Vanilla JS, no libraries.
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

  // Motion: gentle fade-up entrances driven by the Web Animations API.
  // Nothing starts hidden in CSS; with JS off or reduced motion everything simply shows.
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("animate" in Element.prototype)) return;

  var EASE = "cubic-bezier(.2,.7,.2,1)";
  var FRAMES = [
    { opacity: 0, transform: "translateY(18px)" },
    { opacity: 1, transform: "translateY(0)" }
  ];
  var all = [];

  // Hero: staggered on load.
  document.querySelectorAll("[data-hero]").forEach(function (el, i) {
    all.push(el.animate(FRAMES, { duration: 760, delay: 80 + i * 90, easing: EASE, fill: "backwards" }));
  });

  // Sections: held at the first frame only while below the fold, played when they scroll into view.
  var waiting = [];
  if ("IntersectionObserver" in window) {
    document.querySelectorAll(".reveal").forEach(function (el) {
      if (el.getBoundingClientRect().y < window.innerHeight) return; // already in view: leave as is
      var anim = el.animate(FRAMES, { duration: 700, easing: EASE, fill: "backwards" });
      anim.pause();
      anim.currentTime = 0;
      el._reveal = anim;
      waiting.push(el);
      all.push(anim);
    });

    var play = function (el) {
      if (el._reveal && el._reveal.playState === "paused") el._reveal.play();
      el._reveal = null;
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { play(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
    waiting.forEach(function (el) { io.observe(el); });

    // Backup for the observer: on every scroll pause, play anything whose box has reached the viewport.
    var t = null;
    var sweep = function () {
      waiting.forEach(function (el) {
        if (el._reveal && el.getBoundingClientRect().y < window.innerHeight) play(el);
      });
    };
    window.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(sweep, 160); }, { passive: true });
    window.addEventListener("hashchange", function () { setTimeout(sweep, 60); });
  }

  // Force-show net (house rule, 2.6 s): finish the hero entrance and anything already reached.
  setTimeout(function () {
    all.forEach(function (a) { if (a.playState === "running") a.finish(); });
    waiting.forEach(function (el) {
      if (el._reveal && el.getBoundingClientRect().y < window.innerHeight) { el._reveal.finish(); el._reveal = null; }
    });
  }, 2600);

  // Printing or saving the page: show everything.
  window.addEventListener("beforeprint", function () {
    all.forEach(function (a) { try { a.finish(); } catch (err) { /* already done */ } });
  });
})();
