(function () {
  const API = "https://script.google.com/macros/s/AKfycbwSEVD3i0d5p9AGCz6ZowpfKOsOOCgahvdJyKFd4eKXT9a8Mdop2PWIdC1oG8QC6C3Q8Q/exec";
  const SYNC_PREFIXES = ["sohee_", "igbm_", "ig_visited", "visited", "todo", "daily_"];

  function shouldSync(k) {
    if (!k) return false;
    if (k === "sohee_vid_v1" || k === "sohee_sync_ts") return false;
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
  let timer = null;
  let applyingRemote = false;

  function schedulePush(k, v) {
    if (applyingRemote || !shouldSync(k)) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        fetch(API, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "sync_set", data: snapshotLocal() })
        }).catch(() => {});
      } catch {}
    }, 350);
  }

  Storage.prototype.setItem = function (k, v) {
    origSetItem.call(this, k, v);
    if (this === localStorage) schedulePush(k, v);
  };
  Storage.prototype.removeItem = function (k) {
    origRemoveItem.call(this, k);
    if (this === localStorage) schedulePush(k, null);
  };

  // Pull cloud snapshot on open; reload once if remote had newer keys
  fetch(API + "?action=sync_get")
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (!d || !d.ok || !d.data || typeof d.data !== "object") return;
      const remote = d.data;
      let changed = false;
      applyingRemote = true;
      try {
        Object.keys(remote).forEach(k => {
          if (!shouldSync(k)) return;
          const rv = remote[k];
          if (rv == null) return;
          const lv = localStorage.getItem(k);
          if (lv !== rv) {
            origSetItem.call(localStorage, k, rv);
            changed = true;
          }
        });
      } finally {
        applyingRemote = false;
      }
      if (changed && !sessionStorage.getItem("sohee_synced_once")) {
        sessionStorage.setItem("sohee_synced_once", "1");
        location.reload();
      }
    })
    .catch(() => {});
})();
