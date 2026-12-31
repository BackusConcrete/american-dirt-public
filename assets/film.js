// Header film and music. Browsers only allow sound after a tap, so the music starts from its button.
(function () {
  var send = function (n) {
    var p = { page_path: location.pathname };
    if (typeof window.gtag === "function") window.gtag("event", n, p);
    else if (window.dataLayer) window.dataLayer.push(Object.assign({ event: n }, p));
  };
  var film = document.querySelector("video[data-film]");
  var hero = document.querySelector(".hero");
  var music = document.querySelector("[data-music]");
  var hold = document.querySelector("[data-hold]");
  if (!hero || !music) return;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saving = navigator.connection && navigator.connection.saveData;
  var held = calm || saving,
    seen = true,
    song = null;
  var go = function (m) {
    var p = m.play();
    if (p && p.catch) p.catch(function () {});
  };
  // Each visit opens on the next flight, so the page is never the same twice in a row.
  var opening = function () {
    var list = (film.getAttribute("data-starts") || "0").split(",").map(Number);
    var turn = Math.floor(Math.random() * list.length);
    try {
      var last = localStorage.getItem("flight");
      turn = last === null ? 0 : (parseInt(last, 10) + 1) % list.length || 0;
      localStorage.setItem("flight", String(turn));
    } catch (e) {}
    return list[turn] || 0;
  };
  var load = function () {
    if (!film || film.src) return;
    film.muted = true;
    var tall = film.getAttribute("data-tall");
    var when = film.getAttribute("data-when") || "(max-aspect-ratio: 4/5)";
    var at = opening();
    film.addEventListener("playing", function () {
      film.classList.add("on");
    });
    film.addEventListener(
      "loadedmetadata",
      function () {
        if (at) film.currentTime = at;
      },
      { once: true },
    );
    film.src =
      tall && window.matchMedia(when).matches
        ? tall
        : film.getAttribute("data-film");
  };
  var paint = function () {
    if (hold) {
      hold.textContent = held ? "Play the video" : "Pause the video";
      hold.setAttribute("aria-pressed", held ? "true" : "false");
    }
    var on = song && !song.paused;
    music.textContent = on ? "Stop the music" : "Play the music";
    music.setAttribute("aria-pressed", on ? "true" : "false");
  };
  var run = function () {
    if (!film) return;
    if (held || !seen) return film.pause();
    load();
    go(film);
  };
  if (hold && film)
    hold.addEventListener("click", function () {
      held = !held;
      run();
      paint();
    });
  else if (hold) hold.hidden = true;
  music.addEventListener("click", function () {
    if (song && !song.paused) {
      song.pause();
      return paint();
    }
    if (!song) {
      song = new Audio(music.getAttribute("data-music") || "/video/rock.m4a");
      song.loop = true;
      song.volume = 0.8;
      song.addEventListener("playing", paint);
      song.addEventListener("pause", paint);
      send("header_music");
    }
    // A film cut to the music starts over with it so the cuts land on the beat.
    if (
      film &&
      film.src &&
      !held &&
      Math.abs(film.duration - song.duration) < 0.5
    )
      film.currentTime = song.currentTime;
    go(song);
    paint();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && song) song.pause();
  });
  if ("IntersectionObserver" in window)
    new IntersectionObserver(
      function (es) {
        seen = es[0].isIntersecting;
        if (!seen && song) song.pause();
        run();
      },
      { threshold: 0.12 },
    ).observe(hero);
  else run();
  paint();
})();
