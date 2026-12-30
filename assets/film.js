// Header film and music. Browsers only allow sound after a tap, so the music starts from its button.
(function () {
  var send = function (n) {
    if (window.dataLayer) window.dataLayer.push({ event: n, page_path: location.pathname });
  };
  var film = document.querySelector("video[data-film]");
  var hero = document.querySelector(".hero");
  var music = document.querySelector("[data-music]");
  var hold = document.querySelector("[data-hold]");
  if (!hero || !music) return;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saving = navigator.connection && navigator.connection.saveData;
  var held = calm || saving, seen = true, song = null;
  var go = function (m) {
    var p = m.play();
    if (p && p.catch) p.catch(function () {});
  };
  var load = function () {
    if (!film || film.src) return;
    film.muted = true;
    var tall = film.getAttribute("data-tall");
    film.src = tall && window.matchMedia("(max-aspect-ratio: 4/5)").matches ? tall : film.getAttribute("data-film");
    film.addEventListener("playing", function () { film.classList.add("on"); });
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
  if (hold && film) hold.addEventListener("click", function () { held = !held; run(); paint(); });
  else if (hold) hold.hidden = true;
  music.addEventListener("click", function () {
    if (song && !song.paused) { song.pause(); return paint(); }
    if (!song) {
      song = new Audio(music.getAttribute("data-music") || "/video/rock.m4a");
      song.loop = true;
      song.volume = 0.8;
      song.addEventListener("playing", paint);
      song.addEventListener("pause", paint);
      send("header_music");
    }
    if (film && film.src && !held) { film.currentTime = 0; song.currentTime = 0; }
    go(song);
    paint();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && song) song.pause();
  });
  if ("IntersectionObserver" in window)
    new IntersectionObserver(function (es) {
      seen = es[0].isIntersecting;
      if (!seen && song) song.pause();
      run();
    }, { threshold: 0.12 }).observe(hero);
  else run();
  paint();
})();
