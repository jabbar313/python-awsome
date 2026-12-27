const WA_NUMBER = "";
// Dristi Eye & Contact Lens Clinic, concept preview. Vanilla JS, no network calls.
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // When the clinic confirms its WhatsApp number, put it in WA_NUMBER (digits only, with country code).
  if (WA_NUMBER) {
    document.querySelectorAll("a[data-wa]").forEach(function (a) {
      a.href = a.href.replace("https://wa.me/?", "https://wa.me/" + WA_NUMBER + "?");
    });
  }

  // Keep the page offset equal to the real banner height (it wraps to two lines on phones).
  var banner = document.querySelector(".banner");
  function setBanner() { root.style.setProperty("--bh", Math.round(banner.getBoundingClientRect().height) + "px"); }
  setBanner();
  if ("ResizeObserver" in window) new ResizeObserver(setBanner).observe(banner);

  // Phone menu.
  var btn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  function closeMenu() { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); }
  btn.addEventListener("click", function () {
    var open = btn.getAttribute("aria-expanded") === "true";
    if (open) { closeMenu(); } else { menu.hidden = false; btn.setAttribute("aria-expanded", "true"); }
  });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { closeMenu(); btn.focus(); } });

  // Scroll reveals: content is visible by default; this only adds a gentle entrance.
  var items = Array.prototype.slice.call(document.querySelectorAll(".rv"));
  function show(el) { el.classList.add("in"); }
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      var batch = 0;
      entries.forEach(function (en) {
        if (en.isIntersecting || en.boundingClientRect.y < 0) {
          en.target.style.transitionDelay = Math.min(batch, 5) * 70 + "ms";
          batch++;
          show(en.target);
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
    items.forEach(function (el) { io.observe(el); });
  }
  window.__revealReady = true;

  // Mark the section in view in the desktop nav.
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-here", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "services", "lens-care", "visit", "faq"].forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  // Request form: a preview only. It never leaves the page.
  var form = document.getElementById("req-form");
  var status = document.getElementById("form-status");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.textContent = "Preview only: nothing is sent. Your request stays on this page.";
    form.classList.add("is-sent");
  });
})();
