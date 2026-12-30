// Remembers which ad or post brought a visitor in, for this visit only,
// and sends it along with the quote form so each lead shows its source.
(function () {
  var KEYS = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "gclid",
    "gbraid",
    "wbraid",
    "fbclid",
    "msclkid",
    "li_fat_id",
  ];
  var STORE = "campaign";
  var saved = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(STORE) || "{}") || {};
  } catch (e) {}

  var q = new URLSearchParams(location.search);
  var fresh = {};
  KEYS.forEach(function (k) {
    var v = q.get(k);
    if (v) fresh[k] = v.slice(0, 200);
  });
  if (Object.keys(fresh).length) {
    fresh.landing_page = location.pathname;
    saved = fresh;
    try {
      sessionStorage.setItem(STORE, JSON.stringify(saved));
    } catch (e) {}
  }

  document.querySelectorAll("form.quote").forEach(function (form) {
    Object.keys(saved).forEach(function (k) {
      if (form.elements[k]) return;
      var i = document.createElement("input");
      i.type = "hidden";
      i.name = k;
      i.value = saved[k];
      form.appendChild(i);
    });
  });
})();
