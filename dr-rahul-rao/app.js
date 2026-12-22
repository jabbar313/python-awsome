const WA_NUMBER = ""; // WhatsApp booking number, digits only with country code. Empty until Dr. Rao confirms it.

(function () {
  "use strict";
  var root = document.documentElement;

  // WhatsApp links: once WA_NUMBER is set, every wa.me link opens a chat with that number (same prefilled text).
  if (WA_NUMBER) {
    document.querySelectorAll("a.wa-link").forEach(function (a) {
      a.setAttribute("href", a.getAttribute("href").replace("https://wa.me/?", "https://wa.me/" + WA_NUMBER + "?"));
    });
  }

  // The fixed concept banner can wrap on small screens: keep the page offset equal to its real height.
  var banner = document.querySelector(".concept-banner");
  function syncBanner() { root.style.setProperty("--banner-h", banner.offsetHeight + "px"); }
  if (banner) {
    syncBanner();
    if ("ResizeObserver" in window) new ResizeObserver(syncBanner).observe(banner);
    else window.addEventListener("resize", syncBanner);
  }

  // Request form: a preview. It has no action and no method, and nothing is ever sent anywhere.
  var form = document.getElementById("request-form");
  var msg = document.getElementById("form-msg");
  if (form && msg) {
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = false; // stays disabled with JS off, so the form cannot submit at all
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements["first-name"];
      if (!name.value.trim()) {
        msg.textContent = "Please add a first name. Preview only: nothing is sent.";
        name.focus();
        return;
      }
      msg.textContent = "Preview only: nothing is sent. In the live site this request will reach the clinic's desk.";
    });
  }

  // Gentle reveal on scroll. Content is never hidden at rest: each block fades up once, just before it
  // enters the view, and every entrance is forced to its end after 2.6 s.
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var blocks = document.querySelectorAll("[data-reveal]");
  if (calm || !("IntersectionObserver" in window) || !blocks.length || !blocks[0].animate) return;

  var inView = function (el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.y < window.innerHeight; };
  var io = new IntersectionObserver(function (entries) {
    var batch = entries.filter(function (en) { return en.isIntersecting; });
    batch.forEach(function (en, i) {
      io.unobserve(en.target);
      var anim = en.target.animate(
        [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
        { duration: 1000, delay: i * 110, easing: "cubic-bezier(.22,.61,.36,1)", fill: "backwards" }
      );
      setTimeout(function () { if (anim.playState !== "finished") anim.finish(); }, 2600);
    });
  }, { rootMargin: "0px 0px 12% 0px", threshold: 0 });

  blocks.forEach(function (el) {
    if (!inView(el)) io.observe(el); // blocks already on screen at load stay as they are
  });
})();
