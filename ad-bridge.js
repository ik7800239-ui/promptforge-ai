/* PromptForge AI — Clean Family-Safe Monetag Bridge (Zero 18+ / Zero Popunder) */
(function () {
  "use strict";
  const cfg = window.OMNIFORGE_ADS || { familySafeOnly: true, allowPopunders: false, web: {} };
  const BLOCKED_ZONES = new Set(["12474053", "323260", "322500"]);
  let lastTriggerMs = 0;
  let rotateIdx = 0;
  let clickCount = 0;

  function isSafeConfig() {
    return cfg.familySafeOnly === true && cfg.allowPopunders === false;
  }

  function isSafeZone(z) {
    const s = String(z || "").trim();
    return Boolean(s) && /^\d+$/.test(s) && !BLOCKED_ZONES.has(s);
  }

  function getEntries() {
    const inPage = String(cfg.web?.monetagScriptUrl || "https://nap5k.com/tag.min.js").trim();
    const vig = String(cfg.web?.monetagVignetteScriptUrl || "https://n6wxm.com/vignette.min.js").trim();
    const raw = [
      { zoneId: cfg.web?.monetagVignetteZoneId, src: vig },
      { zoneId: cfg.web?.monetagInPageZoneId, src: inPage },
      ...(Array.isArray(cfg.web?.monetagExtraZones) ? cfg.web.monetagExtraZones : [])
    ];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      const z = String(item?.zoneId || "").trim();
      const s = String(item?.src || inPage).trim();
      if (!isSafeZone(z) || seen.has(z) || !s.startsWith("https://")) continue;
      seen.add(z);
      out.push({ zoneId: z, src: s });
    }
    return out;
  }

  function appendZone(zoneId, scriptUrl, dynamicRotate) {
    if (!isSafeConfig() || !isSafeZone(zoneId)) return false;
    const host = document.body || document.documentElement;
    if (!host) return false;
    if (dynamicRotate) {
      document.querySelectorAll("script[data-of-rot]").forEach((el) => el.remove());
    }
    const s = document.createElement("script");
    s.dataset.zone = String(zoneId);
    s.src = scriptUrl;
    s.async = true;
    s.dataset.ofAd = "1";
    if (dynamicRotate) s.dataset.ofRot = "1";
    host.appendChild(s);
    return true;
  }

  function triggerSafe() {
    if (!isSafeConfig() || !cfg.triggerOnButtonClick) return;
    const now = Date.now();
    if (now - lastTriggerMs < (Number(cfg.buttonCooldownMs) || 450)) return;
    const list = getEntries();
    if (!list.length) return;
    lastTriggerMs = now;
    const pick = list[rotateIdx % list.length];
    rotateIdx += 1;
    if (appendZone(pick.zoneId, pick.src, true)) {
      clickCount += 1;
      const badge = document.getElementById("ad-live-badge");
      if (badge) badge.textContent = `SAFE ADS LIVE (${clickCount})`;
    }
  }

  function boot() {
    if (!isSafeConfig()) return;
    if (cfg.web?.monetagPushSw && isSafeZone(cfg.web?.monetagPushSwZoneId) && "serviceWorker" in navigator) {
      navigator.serviceWorker.register(cfg.web.monetagPushSw).catch(() => {});
    }
    for (const item of getEntries()) {
      appendZone(item.zoneId, item.src, false);
    }
    document.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest("[data-ad-action='1']");
      if (btn) triggerSafe();
    }, { passive: true });
    if ((Number(cfg.autoRotateIntervalMs) || 0) >= 8000) {
      setInterval(() => {
        if (document.visibilityState === "visible") triggerSafe();
      }, Number(cfg.autoRotateIntervalMs));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
