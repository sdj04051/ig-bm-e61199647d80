(function () {
  const API = "https://script.google.com/macros/s/AKfycbwSEVD3i0d5p9AGCz6ZowpfKOsOOCgahvdJyKFd4eKXT9a8Mdop2PWIdC1oG8QC6C3Q8Q/exec";
  const SYNC_PREFIXES = ["sohee_", "igbm_", "daily_"];
  const SKIP = new Set(["sohee_vid_v1", "sohee_visit_date", "sohee_visit_today", "sohee_visit_total", "sohee_guestbook_v1"]);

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

  function pushData(dataObj) {
    if (!dataObj || !Object.keys(dataObj).length) return;
    try {
      fetch(API, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "sync_set", data: dataObj })
      }).catch(() => {});
    } catch {}
  }

  function schedulePush(k, v) {
    if (applyingRemote || !shouldSync(k)) return;
    lastLocalWriteAt[k] = Date.now();
    pending[k] = v;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const payload = pending;
      pending = {};
      pushData(payload);
    }, 250);
  }

  Storage.prototype.setItem = function (k, v) {
    origSetItem.call(this, k, v);
    if (this === localStorage) schedulePush(k, String(v));
  };
  Storage.prototype.removeItem = function (k) {
    origRemoveItem.call(this, k);
    if (this === localStorage) schedulePush(k, null);
  };

  function pullNow() {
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
        if (Object.keys(toPush).length) pushData(toPush);

        if (pulled) {
          // Reload cleanly once per changed snapshot (prevents infinite loops via hash of pulled data)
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
  // Re-check whenever user switches back to this tab / phone app
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") pullNow();
  });
})();
