/* Anonyme Reichweitenmessung: keine Cookies, nichts wird im Browser gespeichert. Siehe Datenschutzerklärung. */
(function () {
  "use strict";
  try {
    if (navigator.globalPrivacyControl === true || navigator.doNotTrack === "1") return;
    var z = "https://t.deeperpsychology.com/s/c", d = document, i = "", ms = 0, seit = 0, tief = 0, aktiv = false, zuletzt = -1;
    while (i.length < 20) i += Math.random().toString(36).slice(2, 12);
    i = i.slice(0, 20);
    var q = new URLSearchParams(location.search);
    var takt = function () {
      var n = Date.now();
      if (seit) ms += Math.min(n - seit, 65000);
      seit = d.visibilityState === "visible" ? n : 0;
    };
    var senden = function () {
      try {
        takt();
        var s = Math.round(ms / 1000);
        if (s === zuletzt) return;
        zuletzt = s;
        var b = JSON.stringify({ i: i, u: location.pathname, r: d.referrer.split(/[?#]/)[0], m: q.get("utm_source") || q.get("src") || "", l: navigator.language || "", w: navigator.webdriver === true, s: s, p: tief });
        if (!(navigator.sendBeacon && navigator.sendBeacon(z, b))) fetch(z, { method: "POST", body: b, keepalive: true, mode: "no-cors", credentials: "omit" }).catch(function () {});
      } catch (e) {}
    };
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (e) { addEventListener(e, function () { aktiv = true; }, { passive: true }); });
    addEventListener("scroll", function () {
      if (!aktiv) return;
      var h = d.documentElement.scrollHeight;
      tief = Math.max(tief, Math.min(100, Math.round((scrollY + innerHeight) / Math.max(h, 1) * 100)));
    }, { passive: true });
    d.addEventListener("visibilitychange", function () { if (d.visibilityState === "hidden") senden(); else takt(); });
    addEventListener("pagehide", senden);
    takt(); senden();
    setTimeout(senden, 10000); setTimeout(senden, 30000);
    setInterval(function () { if (d.visibilityState === "visible") senden(); }, 60000);
  } catch (e) {}
})();
