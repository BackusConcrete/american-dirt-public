// Scroll reveals and the progress line on "How a utility job runs".
(function () {
  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".step").forEach(function (s) {
      s.classList.add("lit");
    });
    return;
  }

  var targets = document.querySelectorAll(
    "main h2, main .sub, .card, .split > *, .pills li, .faq details, .step, .quote, .map, .prose > p, .checks li",
  );
  var revealer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealer.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  targets.forEach(function (el) {
    if (el.closest(".hero")) return;
    var sibs = el.parentElement
      ? Array.prototype.indexOf.call(el.parentElement.children, el)
      : 0;
    el.style.setProperty("--rd", Math.min(sibs, 6) * 0.08 + "s");
    el.classList.add("rv");
    revealer.observe(el);
  });

  var lists = document.querySelectorAll(".steps");
  if (!lists.length) return;
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    lists.forEach(function (list) {
      var r = list.getBoundingClientRect();
      var p = (vh * 0.75 - r.top) / (r.height || 1);
      p = Math.max(0, Math.min(1, p));
      list.style.setProperty("--p", p.toFixed(3));
      var steps = list.querySelectorAll(".step");
      steps.forEach(function (s, i) {
        s.classList.toggle("lit", p >= i / steps.length + 0.02);
      });
    });
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", update);
  update();
})();

// GA4 events for the brand video: start, halfway, and finish.
(function () {
  document.querySelectorAll("video[data-track-video]").forEach(function (v) {
    var name = v.getAttribute("data-track-video"), sent = {};
    var send = function (ev) {
      if (sent[ev]) return; sent[ev] = 1;
      if (typeof window.gtag === "function") window.gtag("event", ev, { video_title: name, page_path: location.pathname });
    };
    v.addEventListener("play", function () { send("video_start"); });
    v.addEventListener("timeupdate", function () { if (v.duration && v.currentTime / v.duration > 0.5) send("video_progress_50"); });
    v.addEventListener("ended", function () { send("video_complete"); });
  });
})();

// Big play button over the brand video.
(function () {
  document.querySelectorAll(".player").forEach(function (box) {
    var v = box.querySelector("video"), b = box.querySelector(".bigplay");
    if (!v || !b) return;
    b.addEventListener("click", function () { v.play(); });
    v.addEventListener("play", function () { box.classList.add("playing"); });
  });
})();
