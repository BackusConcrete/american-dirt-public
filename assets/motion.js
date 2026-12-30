// Background loops, the short clips, and the long video.
(function () {
  var send = function (name, params) {
    if (typeof window.gtag === "function")
      window.gtag("event", name, params || {});
  };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saving = navigator.connection && navigator.connection.saveData;
  var watch = function (els, fn, margin) {
    if (!("IntersectionObserver" in window)) return;
    var ob = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          fn(e.target, e.isIntersecting);
        });
      },
      { rootMargin: margin || "0px", threshold: 0.2 },
    );
    els.forEach(function (el) {
      ob.observe(el);
    });
  };
  var go = function (v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  };

  // The photo is always there first. The loop fades in over it once it is really playing.
  if (!calm && !saving) {
    var loops = Array.prototype.slice.call(
      document.querySelectorAll("video[data-loop]"),
    );
    loops.forEach(function (v) {
      var tall = v.getAttribute("data-tall");
      v.muted = true;
      v.addEventListener("playing", function () {
        v.classList.add("on");
      });
      v.src =
        tall && window.matchMedia("(max-aspect-ratio: 4/5)").matches
          ? tall
          : v.getAttribute("data-loop");
    });
    watch(loops, function (v, on) {
      on ? go(v) : v.pause();
    });
  }

  // Short clips play silently while they are on screen. The button turns the sound on for one at a time.
  var clips = Array.prototype.slice.call(
    document.querySelectorAll(".clip video"),
  );
  var label = function (v, on) {
    var b = v.parentNode.querySelector("button");
    if (!b) return;
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.textContent = on ? "Sound off" : "Sound on";
  };
  clips.forEach(function (v) {
    var b = v.parentNode.querySelector("button");
    var flip = function () {
      var on = v.muted;
      clips.forEach(function (o) {
        o.muted = true;
        label(o, false);
      });
      if (on) {
        v.muted = false;
        v.currentTime = 0;
        label(v, true);
        send("clip_sound", {
          video_title: v.getAttribute("data-name"),
          page_path: location.pathname,
        });
      }
      go(v);
    };
    if (b) b.addEventListener("click", flip);
    v.addEventListener("click", flip);
  });
  if (!calm && !saving)
    watch(clips, function (v, on) {
      if (on) go(v);
      else {
        v.pause();
        v.muted = true;
        label(v, false);
      }
    });

  // The long video: one big button, then the normal controls.
  document.querySelectorAll(".player").forEach(function (box) {
    var v = box.querySelector("video"),
      b = box.querySelector(".bigplay"),
      sent = {};
    var once = function (ev) {
      if (sent[ev]) return;
      sent[ev] = 1;
      send(ev, {
        video_title: v.getAttribute("data-name"),
        page_path: location.pathname,
      });
    };
    b.addEventListener("click", function () {
      v.controls = true;
      go(v);
    });
    v.addEventListener("play", function () {
      box.classList.add("playing");
      clips.forEach(function (o) {
        o.muted = true;
        label(o, false);
      });
      once("video_start");
    });
    v.addEventListener("timeupdate", function () {
      if (v.duration && v.currentTime / v.duration > 0.5)
        once("video_progress_50");
    });
    v.addEventListener("ended", function () {
      once("video_complete");
    });
  });
})();
