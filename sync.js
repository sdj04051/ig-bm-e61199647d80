(function () {
  const API = "https://script.google.com/macros/s/AKfycbwSEVD3i0d5p9AGCz6ZowpfKOsOOCgahvdJyKFd4eKXT9a8Mdop2PWIdC1oG8QC6C3Q8Q/exec";
  const SYNC_PREFIXES = ["sohee_", "igbm_", "daily_"];
  // sohee_notices_read_v1은 notices.js가 합집합(union) 병합으로 직접 동기화한다
  const SKIP = new Set(["sohee_vid_v1", "sohee_visit_date", "sohee_visit_today", "sohee_visit_total", "sohee_guestbook_v1", "sohee_notices_read_v1"]);
  const LOCK_MS = 12000;

  function shouldSync(k) {
    if (!k || SKIP.has(k)) return false;
    return SYNC_PREFIXES.some(p => k.startsWith(p));
  }

  function snapshotLocal() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (shouldSync(k)) out[k] = localStorage.getItem(k);
      }
    } catch {}
    return out;
  }

  const origSetItem = Storage.prototype.setItem;
  const origRemoveItem = Storage.prototype.removeItem;
  let pending = {};
  let timer = null;
  let applyingRemote = false;
  let lastLocalWriteAt = {};
  let inFlight = false;

  function pushData(dataObj, useKeepalive) {
    if (!dataObj || !Object.keys(dataObj).length) return;
    const body = JSON.stringify({ action: "sync_set", data: dataObj });
    try {
      inFlight = true;
      fetch(API, {
        method: "POST",
        keepalive: !!useKeepalive,
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body
      }).catch(() => {}).finally(() => {
        inFlight = false;
      });
    } catch {
      inFlight = false;
    }
  }

  function flushPending(useKeepalive) {
    clearTimeout(timer);
    if (!Object.keys(pending).length) return;
    const payload = pending;
    pending = {};
    pushData(payload, useKeepalive);
  }

  function schedulePush(k, v) {
    if (applyingRemote || !shouldSync(k)) return;
    lastLocalWriteAt[k] = Date.now();
    pending[k] = v;
    clearTimeout(timer);
    timer = setTimeout(() => flushPending(false), 180);
  }

  Storage.prototype.setItem = function (k, v) {
    origSetItem.call(this, k, v);
    if (this === localStorage) schedulePush(k, String(v));
  };
  Storage.prototype.removeItem = function (k) {
    origRemoveItem.call(this, k);
    if (this === localStorage) schedulePush(k, null);
  };

  function isLocallyProtected(k) {
    if (Object.prototype.hasOwnProperty.call(pending, k)) return true;
    const ts = lastLocalWriteAt[k] || 0;
    return ts > 0 && (Date.now() - ts) < LOCK_MS;
  }

  function pullNow() {
    if (Object.keys(pending).length || inFlight) return;
    fetch(API + "?action=sync_get&t=" + Date.now())
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (!d || !d.ok || !d.data || typeof d.data !== "object") return;
        const remote = d.data;
        const local = snapshotLocal();
        let pulled = false;
        const toPush = {};

        applyingRemote = true;
        try {
          Object.keys(remote).forEach(k => {
            if (!shouldSync(k)) return;
            if (isLocallyProtected(k)) return;
            const rv = remote[k];
            if (rv == null || rv === "") return;
            if (local[k] !== rv) {
              origSetItem.call(localStorage, k, rv);
              pulled = true;
            }
          });
        } finally {
          applyingRemote = false;
        }

        // Only push keys that do NOT exist on remote yet
        Object.keys(local).forEach(k => {
          if (remote[k] === undefined && local[k] !== null) {
            toPush[k] = local[k];
          }
        });
        if (Object.keys(toPush).length) pushData(toPush, false);

        if (pulled) {
          const sig = String(JSON.stringify(remote).length) + "_" + (remote.sohee_books_v1 || "").length + "_" + (remote.sohee_todos_v1 || "").length + "_" + (remote.sohee_wishlist_v1 || "").length;
          if (sessionStorage.getItem("sohee_sync_sig") !== sig) {
            sessionStorage.setItem("sohee_sync_sig", sig);
            location.reload();
          }
        }
      })
      .catch(() => {});
  }

  pullNow();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushPending(true);
    else if (document.visibilityState === "visible") pullNow();
  });
  window.addEventListener("pagehide", () => flushPending(true));
})();
