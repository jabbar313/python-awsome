const WA_NUMBER = "";
// Avigna Eye Clinic, concept preview. Plain JS, no libraries, no network calls.
// WA_NUMBER stays empty until the clinic confirms its WhatsApp booking number. When it is filled in
// (digits with country code, no plus sign), every WhatsApp link below is pointed at that number.
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  // WhatsApp links: the HTML keeps https://wa.me/?text=... so they work (number picked in WhatsApp) with or without JS.
  if (WA_NUMBER) {
    document.querySelectorAll("a[data-wa]").forEach(function (a) {
      a.href = a.href.replace("https://wa.me/?", "https://wa.me/" + WA_NUMBER + "?");
    });
  }

  // Request form: preview only. It has no action and no method, and nothing here sends data anywhere.
  var form = document.getElementById("request-form");
  var submit = document.getElementById("f-submit");
  var msg = document.getElementById("form-msg");
  if (form && submit && msg) {
    submit.disabled = false; // stays disabled with JS off, so a no-JS submit cannot reload the page either
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      msg.textContent = "Preview only: nothing is sent. In the live site this request will reach the clinic.";
      msg.hidden = false;
      msg.focus({ preventScroll: true });
    });
  }

  // Broken image guard: swap a failed image for an on-brand gradient drawing.
  var FALLBACK = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#e4eef3"/><stop offset="1" stop-color="#1f6f8b"/></linearGradient></defs>' +
    '<circle cx="20" cy="20" r="18" fill="url(#g)"/></svg>');
  document.querySelectorAll("img").forEach(function (img) {
    function swap() { if (img.src !== FALLBACK) img.src = FALLBACK; }
    img.addEventListener("error", swap);
    if (img.complete && img.naturalWidth === 0) swap();
  });

  // Motion: gentle, once, and only for people who have not asked for reduced motion.
  // Content is visible in CSS at all times; these animations only play from a soft start to the normal state.
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !Element.prototype.animate) return;

  var EASE = "cubic-bezier(.22,.61,.36,1)";

  // Hero lens rings draw themselves in once.
  document.querySelectorAll(".hero__svg .ring").forEach(function (ring, i) {
    ring.animate(
      [{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }],
      { duration: 1600, delay: 120 + i * 140, easing: EASE, fill: "backwards" }
    );
  });

  // Blocks below the first screen rise in as they arrive. Blocks already on screen are left alone.
  if (!("IntersectionObserver" in window)) return;
  var blocks = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  var vh = window.innerHeight;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      var order = Number(entry.target.getAttribute("data-reveal")) || 0;
      entry.target.animate(
        [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
        { duration: 900, delay: order * 110, easing: EASE, fill: "backwards" }
      );
    });
  }, { rootMargin: "0px 0px 4% 0px", threshold: 0 });

  blocks.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.y < vh && r.bottom > 0) return;
    io.observe(el);
  });
})();
