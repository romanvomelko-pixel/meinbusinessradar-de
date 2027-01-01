/* Eigene Statistik. Ohne „Ja“ wird nur gezählt: Seite, Herkunft, Land, Geräteart und Klick auf den Kaufknopf.
   Erst nach „Ja“ werden Lesezeit, Scrolltiefe und die weiteren Seiten erfasst. Siehe Datenschutzerklärung.
   Cookie „statistik“: ja.N oder nein.N. Ändert sich der Text inhaltlich, VER erhöhen, dann wird neu gefragt.
   Eigene Geräte: einmal /?owner=roman öffnen, aufheben mit /?owner=off. */
(function () {
  "use strict";
  try {
    var VER = "1", TAGE = 180, Z = "https://t.deeperpsychology.com/s/c", d = document, W = window, knopf = d.getElementById("statistik-einstellungen");
    var lies = function (n) { var m = d.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? m[1] : ""; };
    var setze = function (n, v, t) { d.cookie = n + "=" + v + "; Max-Age=" + t * 86400 + "; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : ""); };
    var q = new URLSearchParams(location.search), o = q.get("owner");
    if (o === "roman" || o === "off") setze("statistik_ich", o === "roman" ? "1" : "", o === "roman" ? TAGE : 0);
    var ich = lies("statistik_ich") === "1";
    if (navigator.globalPrivacyControl === true || navigator.doNotTrack === "1") { if (knopf) knopf.hidden = true; return; }

    var i = "", her = "", antwort = function () { var a = lies("statistik").split("."); return a[1] === VER ? a[0] : ""; };
    while (i.length < 20) i += Math.random().toString(36).slice(2, 12);
    i = i.slice(0, 20);
    try { if (d.referrer) her = new URL(d.referrer).origin + "/"; } catch (e) {}
    var misst = false, ms = 0, seit = 0, tief = 0, aktiv = false, zuletzt = -1, uhr = [];
    var sende = function (x) {
      try {
        var b = { v: 2, i: i, u: location.pathname, r: her, m: q.get("utm_source") || q.get("src") || "", w: navigator.webdriver === true };
        if (ich) b.o = true;
        if (misst) { b.c = 1; b.s = Math.round(ms / 1000); b.p = tief; }
        for (var k in x || {}) b[k] = x[k];
        b = JSON.stringify(b);
        if (!(navigator.sendBeacon && navigator.sendBeacon(Z, b))) fetch(Z, { method: "POST", body: b, keepalive: true, mode: "no-cors", credentials: "omit" }).catch(function () {});
      } catch (e) {}
    };

    /* nur nach „Ja“ */
    var takt = function () { var n = Date.now(); if (seit) ms += Math.min(n - seit, 65000); seit = d.visibilityState === "visible" ? n : 0; };
    var melde = function () { if (!misst) return; takt(); var s = Math.round(ms / 1000); if (s === zuletzt) return; zuletzt = s; sende(); };
    var regt = function () { aktiv = true; };
    var rollt = function () { if (aktiv) tief = Math.max(tief, Math.min(100, Math.round((scrollY + innerHeight) / Math.max(d.documentElement.scrollHeight, 1) * 100))); };
    var sicht = function () { if (d.visibilityState === "hidden") melde(); else takt(); };
    var REGUNG = ["wheel", "touchstart", "keydown", "pointerdown"];
    var beginne = function () {
      if (misst || ich) return;
      misst = true; ms = 0; tief = 0; zuletzt = -1; seit = 0; takt();
      REGUNG.forEach(function (e) { addEventListener(e, regt, { passive: true }); });
      addEventListener("scroll", rollt, { passive: true }); d.addEventListener("visibilitychange", sicht); addEventListener("pagehide", melde);
      uhr = [setTimeout(melde, 10000), setTimeout(melde, 30000), setInterval(function () { if (d.visibilityState === "visible") melde(); }, 60000)];
    };
    var beende = function () {
      if (!misst) return;
      misst = false; uhr.forEach(function (x) { clearTimeout(x); clearInterval(x); });
      REGUNG.forEach(function (e) { removeEventListener(e, regt); });
      removeEventListener("scroll", rollt); d.removeEventListener("visibilitychange", sicht); removeEventListener("pagehide", melde);
    };

    /* Fenster mit der Frage */
    var kasten, gewollt = false, kaufSichtbar = false, offen = false, kaufen = d.querySelectorAll('a[href*="checkout-ds24.com/product/"]');
    var male = function () {
      if (!kasten) return;
      kasten.hidden = !offen || (kaufSichtbar && !gewollt);   /* nie über dem Kaufknopf */
      d.body.style.paddingBottom = offen ? kasten.dataset.h + "px" : "";
    };
    var antworte = function (ja) {
      setze("statistik", (ja ? "ja." : "nein.") + VER, TAGE); offen = false; male();
      if (gewollt && knopf) knopf.focus();
      gewollt = false;
      if (ja) { beginne(); sende({ e: "da" }); } else { beende(); sende({ e: "net" }); }
    };
    var baue = function () {
      var st = d.createElement("style");
      st.textContent = ".frage{position:fixed;left:16px;bottom:16px;z-index:50;width:min(420px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;padding:18px 20px;background:#fff;color:#1d2623;border:1px solid #9aa3a0;box-shadow:0 10px 30px #0003;font-size:15px;line-height:1.5}.frage[hidden]{display:none}.frage p{margin:0 0 12px}.frage .t{font-size:17px;font-weight:700;outline:0}.frage a{color:inherit}.frage div{display:grid;grid-template-columns:1fr 1fr;gap:12px}.frage button{min-height:46px;font-family:inherit;font-size:16px;font-weight:600;color:#1d2623;background:#fff;border:2px solid #1d2623;border-radius:0;cursor:pointer}.frage button:hover{background:#eef1ef}.frage button:focus-visible{outline:3px solid #e2a63a;outline-offset:2px}@media(max-width:560px){.frage{left:0;right:0;bottom:0;width:auto;padding:14px 16px}}";
      d.head.appendChild(st);
      kasten = d.createElement("section"); kasten.className = "frage"; kasten.hidden = true; kasten.setAttribute("aria-label", "Statistik");
      var t = d.createElement("p"); t.className = "t"; t.tabIndex = -1; t.textContent = "Dürfen wir Ihren Besuch mitzählen?";
      var p = d.createElement("p"); p.textContent = "Wir möchten wissen, was hier gelesen wird und wie lange. Bei Ja messen wir die Lesezeit, wie weit Sie scrollen und welche Seiten Sie öffnen. Ihre Antwort steht in einem Cookie. Ändern können Sie sie unten auf jeder Seite. ";
      var a = d.createElement("a"); a.href = "/datenschutz.html#statistik"; a.textContent = "Mehr im Datenschutz"; p.appendChild(a);
      var b = d.createElement("div");
      [["Ja", true], ["Nein", false]].forEach(function (x) { var k = d.createElement("button"); k.type = "button"; k.textContent = x[0]; k.addEventListener("click", function () { antworte(x[1]); }); b.appendChild(k); });
      kasten.append(t, p, b); d.body.appendChild(kasten);
      kasten.hidden = false; kasten.dataset.h = kasten.offsetHeight + 16; kasten.hidden = true;
      if ("IntersectionObserver" in W && kaufen.length) {
        var da = new Map(), io = new IntersectionObserver(function (l) { l.forEach(function (x) { da.set(x.target, x.isIntersecting && x.boundingClientRect.left < 440); }); kaufSichtbar = Array.from(da.values()).some(Boolean); male(); });
        kaufen.forEach(function (x) { io.observe(x); });
      }
    };
    var frage = function () { if (!kasten) baue(); offen = true; male(); if (gewollt) kasten.querySelector(".t").focus(); };
    if (knopf) knopf.addEventListener("click", function () { gewollt = true; frage(); });

    /* Kaufknopf: auch mit der mittleren Maustaste */
    var kauf = function (e) { if (e.isTrusted && (e.type === "click" || e.button === 1)) sende({ e: "kupit", t: (this.href.match(/product\/(\d+)/) || [])[1] || "" }); };
    kaufen.forEach(function (x) { x.addEventListener("click", kauf); x.addEventListener("auxclick", kauf); });

    if (antwort() === "ja") beginne();
    sende();
    if (!antwort() && !ich) frage();
  } catch (e) {}
})();
