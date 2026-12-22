const WA_NUMBER = ""; // WhatsApp booking number, digits only with country code (to confirm). Empty = wa.me opens the contact picker.
// Concept preview script: WhatsApp links, banner offset, gentle entrances and the preview-only request form.
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // WhatsApp links are hard-coded in the HTML as https://wa.me/?text=...; once a number is set above, it is added here.
  var waDigits = String(WA_NUMBER).replace(/\D/g, "");
  if (waDigits) {
    document.querySelectorAll("a[data-wa]").forEach(function (a) {
      a.href = a.href.replace("https://wa.me/?", "https://wa.me/" + waDigits + "?");
    });
  }

  // The fixed banner wraps to more lines on phones; keep the page offset equal to its real height.
  var banner = document.querySelector(".preview-banner");
  function syncBanner() {
    if (banner) root.style.setProperty("--bh", banner.offsetHeight + "px");
  }
  syncBanner();
  if (banner && "ResizeObserver" in window) {
    new ResizeObserver(syncBanner).observe(banner);
  } else {
    window.addEventListener("resize", syncBanner);
  }

  // Request form: preview only. No action, no method, no network call; the default submit is always stopped.
  var form = document.getElementById("request-form");
  var status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent = "Preview only: nothing is sent. In the live site this request will reach the doctor's desk.";
    });
  }

  // Gentle entrances. Content is visible by default (nothing hidden in CSS); the Web Animations API fades an
  // element in from below only when it reaches the screen, and every entrance is forced to finish within 2.6 s.
  if (reduceMotion || !Element.prototype.animate) return;

  var EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";
  function rise(el, delay) {
    var anim = el.animate(
      [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
      { duration: 800, delay: delay, easing: EASE, fill: "backwards" }
    );
    window.setTimeout(function () {
      if (anim.playState !== "finished") anim.finish();
    }, 2600 + delay);
  }

  document.querySelectorAll("[data-hero]").forEach(function (el, i) {
    rise(el, 60 + i * 110);
  });

  if (!("IntersectionObserver" in window)) return;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      rise(entry.target, Number(entry.target.getAttribute("data-d")) || 0);
    });
  }, { threshold: 0 });

  var fold = window.innerHeight;
  document.querySelectorAll("[data-reveal]").forEach(function (el) {
    // Blocks already on the first screen stay as they are; only blocks further down get an entrance.
    if (el.getBoundingClientRect().y >= fold) observer.observe(el);
  });
})();
