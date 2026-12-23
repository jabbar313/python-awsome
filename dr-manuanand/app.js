const WA_NUMBER = "";
// WA_NUMBER stays empty until Dr. Manuanand confirms his WhatsApp booking number. Once set (country code + number, no "+"),
// every WhatsApp button points at that number; until then the links open WhatsApp with the message ready and no number.
(function () {
  var WA_TEXT = "Hello Dr. Manuanand, I'd like to book a consultation.";
  if (WA_NUMBER) {
    var href = "https://wa.me/" + WA_NUMBER.replace(/\D/g, "") + "?text=" + encodeURIComponent(WA_TEXT);
    document.querySelectorAll(".js-wa").forEach(function (a) { a.href = href; });
  }

  // Request form: a preview only. Nothing leaves the page.
  var form = document.getElementById("req-form");
  var status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.setAttribute("data-previewed", "");
      status.textContent = "Preview only: nothing is sent. In the live site this request will reach the clinic's desk.";
    });
  }

  // Gentle reveal: content is visible by default (also with JS off). Blocks that start below the fold rise in once
  // as they enter the view; the animation ends at full opacity and leaves no inline style behind.
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
  var blocks = document.querySelectorAll(".about-card, .help .h2, .help-grid > *, .visit .h2, .step, .visit-note, .where .h2, .where-grid > *, .book-head, .book-side > *, .form-card, .confirm-card");
  var fold = window.innerHeight;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      var i = Array.prototype.indexOf.call(en.target.parentNode.children, en.target);
      en.target.animate(
        [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
        { duration: 900, delay: Math.min(i, 3) * 90, easing: "cubic-bezier(.22,.61,.36,1)", fill: "backwards" }
      );
    });
  }, { rootMargin: "0px 0px -4% 0px" });
  blocks.forEach(function (el) {
    if (el.getBoundingClientRect().y > fold) io.observe(el);
  });
})();
