// Mobile menu, GA4 event tracking, and the quote form.
(function () {
  var send = function (name, params) {
    if (typeof window.gtag === "function")
      window.gtag("event", name, params || {});
  };

  var btn = document.querySelector(".menu");
  var nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Every phone, email, directions, social, and sister company click becomes a GA4 event.
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-track]");
    if (!a) return;
    send(a.getAttribute("data-track"), {
      link_url: a.href,
      link_text: (a.textContent || "").trim().slice(0, 80),
      network: a.getAttribute("data-network") || undefined,
      page_path: location.pathname,
    });
  });

  var form = document.querySelector("form.quote");
  if (!form) return;
  var msg = form.querySelector(".form-msg");
  var started = false;
  var job = form.getAttribute("data-form") === "application";
  form.addEventListener("input", function () {
    if (!started) {
      started = true;
      send("form_start", { form_id: job ? "application" : "quote" });
    }
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = Object.fromEntries(new FormData(form).entries());
    data.page = location.href;
    var button = form.querySelector("button");
    button.disabled = true;
    msg.textContent = "Sending...";
    if (data.website) {
      location.href = form.getAttribute("data-thanks");
      return;
    }
    delete data.website;
    data._subject = job
      ? "American Dirt job application: " + data.position
      : "American Dirt quote request: " + (data.service || "Site work");
    data._template = "table";
    data._captcha = "false";
    fetch(form.action, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(data),
    })
      .then(function (r) {
        if (!r.ok) throw new Error("bad");
        return r.json();
      })
      .then(function () {
        if (job) send("job_application", { form_id: "application", position: data.position });
        else
          send("generate_lead", {
            form_id: "quote",
            service: data.service || "unspecified",
          });
        location.href = form.getAttribute("data-thanks");
      })
      .catch(function () {
        button.disabled = false;
        msg.textContent =
          "That did not go through. Please call our office at 888.808.DIRT and we will take care of you.";
      });
  });
})();
