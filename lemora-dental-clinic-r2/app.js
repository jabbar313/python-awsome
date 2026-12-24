const WA_NUMBER = "";
// WA_NUMBER stays empty until Dr. AbdulJabbar confirms the clinic's WhatsApp booking number.
// When it is filled in (country code + number, digits only), every wa.me link on the page picks it up.

(function () {
  "use strict";

  var digits = WA_NUMBER.replace(/\D/g, "");
  if (digits) {
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
      a.href = a.href.replace("https://wa.me/", "https://wa.me/" + digits);
    });
  }

  // Request form: preview only. No action, no method, no network call; the message is shown in place.
  var form = document.getElementById("req-form");
  var status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.hidden = false;
      status.focus({ preventScroll: true });
    });
  }

  // Gentle reveal for blocks that start below the first screen. Nothing is hidden up front:
  // a block gets the short "rise" animation just before it scrolls into view, and ends at full opacity.
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !("IntersectionObserver" in window)) return;
  var below = Array.prototype.filter.call(document.querySelectorAll(".reveal"), function (el) {
    return el.getBoundingClientRect().y > window.innerHeight;
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("rise");
      io.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px 10% 0px" });
  below.forEach(function (el) { io.observe(el); });
})();
