(function () {
  // MeinBusinessRadar.de – anonymer Reichweiten-Sensor
  // Für Besucher: KEINE Cookies, KEIN localStorage/sessionStorage (§ 25 TDDDG). Herkunft (?src=) wird nur über die URL weitergereicht.
  var SITE_ID = "meinbusinessradar";
  var params = new URLSearchParams(window.location.search || "");

  // Inhaber-Gerät (nur Roman, eigene Einwilligung): ?me=roman setzt eine Markierung auf SEINEM Gerät, ?me=guest entfernt sie.
  var isOwner = false;
  try {
    if (params.get("me") === "roman" || params.get("owner") === "1") {
      localStorage.setItem("mbr_owner", "1");
      document.addEventListener("DOMContentLoaded", function () {
        var b = document.createElement("div");
        b.textContent = "🛡 Устройство Романа запомнено — ваши заходы и клики отделены от статистики клиентов.";
        b.style.cssText =
          "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:99999;" +
          "background:#065f46;color:#ecfdf5;border:2px solid #34d399;padding:12px 20px;" +
          "border-radius:14px;font:700 14px/1.35 system-ui,-apple-system,sans-serif;" +
          "box-shadow:0 14px 34px rgba(0,0,0,0.45);max-width:92vw;text-align:center;";
        document.body.appendChild(b);
        setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 4500);
      });
    } else if (params.get("me") === "guest") {
      localStorage.removeItem("mbr_owner");
    }
    // Lesen ohne Schreiben: nur auf dem Gerät vorhanden, wo der Inhaber es selbst gesetzt hat
    isOwner = window.localStorage && localStorage.getItem("mbr_owner") === "1";
  } catch (_) {}

  // Seitenaufruf-ID nur im Arbeitsspeicher (keine Speicherung im Endgerät)
  var sessId = "mbr_" + Math.random().toString(36).slice(2, 10);
  var srcTag = (params.get("src") || params.get("utm_source") || "").replace(/[^a-z0-9_\-]/gi, "").slice(0, 32);

  window.MBR_SESS_ID = sessId;
  window.MBR_SRC_TAG = srcTag;
  window.MBR_IS_OWNER = isOwner;

  // Herkunft an interne Links anhängen (statt Speicherung im Browser)
  if (srcTag) {
    document.addEventListener("DOMContentLoaded", function () {
      Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
        var href = a.getAttribute("href") || "";
        if (/^(https?:|mailto:|tel:|#|javascript:)/i.test(href) && href.indexOf("meinbusinessradar.de") === -1) return;
        if (/[?&]src=/.test(href)) return;
        try {
          var u = new URL(href, window.location.href);
          if (u.hostname !== window.location.hostname) return;
          u.searchParams.set("src", srcTag);
          a.setAttribute("href", u.pathname + u.search + u.hash);
        } catch (_) {}
      });
    });
  }

  function apiUrl(p) {
    return String(window.MBR_API_BASE || "").replace(/\/$/, "") + p;
  }

  function sendEvent(evType, target) {
    var base = String(window.MBR_API_BASE || "").trim();
    if (!base) return;
    var payload = JSON.stringify({
      site_id: SITE_ID,
      event: evType,
      session_id: sessId,
      src: srcTag,
      ref: document.referrer || "",
      target: target || "",
      owner: isOwner
    });
    fetch(apiUrl("/api/event"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true
    }).catch(function () {});
  }

  window.mbrTrackEvent = sendEvent;
  window.trackEvent = sendEvent;
  window.trackClick = function (t) { sendEvent("click", t); };

  var path = window.location.pathname || "/";
  if (path.indexOf("/beispiele") !== -1) {
    var slug = path.split("/").pop().replace(".html", "") || "beispiele_index";
    sendEvent("view", "beispiel_" + slug);

    document.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("a, button") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      var txt = (a.textContent || "").trim().slice(0, 36);
      if (href.indexOf("t.me/") !== -1) {
        sendEvent("click", "tg_" + slug);
      } else if (href.indexOf("#") !== -1 || href.indexOf("../") === 0 || /starten|analyse|25\s*€/i.test(txt)) {
        sendEvent("click", "cta_" + slug + ":" + txt);
      } else if (href.indexOf(".html") !== -1) {
        sendEvent("click", "nav_" + href.replace(".html", ""));
      }
    });
  }
})();
