(function initSoheeNotices() {
  const READ_KEY = "sohee_notices_read_v1";
  const STYLE_ID = "sohee-notices-style";
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = `
      body .cy-head { position: relative !important; }
      body .cy-url { padding-right: 68px !important; }
      body .cy-head .cy-head-actions {
        position: absolute !important;
        top: 50% !important;
        right: 2px !important;
        transform: translateY(-50%) !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
        z-index: 99 !important;
        height: 28px !important;
      }
      body .cy-head .cy-head-actions .cy-refresh-btn,
      body .cy-head .cy-head-actions .cy-bell-btn {
        position: relative !important;
        top: auto !important;
        right: auto !important;
        bottom: auto !important;
        left: auto !important;
        transform: none !important;
        margin: 0 !important;
        padding: 0 !important;
        width: 28px !important;
        height: 28px !important;
        min-width: 28px !important;
        min-height: 28px !important;
        border: 0 !important;
        background: transparent !important;
        color: #BA4A77 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        border-radius: 50% !important;
        flex-shrink: 0 !important;
        line-height: 1 !important;
      }
      body .cy-head .cy-head-actions .cy-refresh-btn svg,
      body .cy-head .cy-head-actions .cy-bell-btn svg {
        width: 20px !important;
        height: 20px !important;
        display: block !important;
      }
      body .cy-head .cy-head-actions .cy-refresh-btn:active,
      body .cy-head .cy-head-actions .cy-bell-btn:active { background: rgba(186,74,119,0.1) !important; }
      .cy-bell-badge {
        position: absolute;
        top: 1px;
        right: 0;
        min-width: 15px;
        height: 15px;
        padding: 0 3px;
        border-radius: 999px;
        background: #E04882;
        color: #fff;
        font-size: 9.5px;
        font-weight: 800;
        line-height: 15px;
        text-align: center;
        box-shadow: 0 1px 3px rgba(0,0,0,0.18);
      }
      .nt-modal-bg {
        position: fixed;
        inset: 0;
        background: rgba(60, 28, 42, 0.36);
        z-index: 99999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .nt-modal-bg.open { display: flex; }
      .nt-modal {
        width: 100%;
        max-width: 420px;
        max-height: 78vh;
        background: #FFFFFF;
        border: 1.5px solid #EED0DC;
        border-radius: 16px;
        box-shadow: 0 12px 32px rgba(90, 34, 58, 0.2);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .nt-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        border-bottom: 1px solid #F2D8E4;
        background: #FFF9FC;
      }
      .nt-title {
        font-size: 15px;
        font-weight: 800;
        color: #4A2838;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .nt-head-acts {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .nt-read-all {
        border: 1px solid #E3A7C1;
        background: #FFF;
        color: #BA4A77;
        font-size: 11.5px;
        font-weight: 700;
        padding: 4px 9px;
        border-radius: 8px;
        cursor: pointer;
      }
      .nt-close {
        width: 36px;
        height: 36px;
        border: 0;
        background: transparent;
        color: #BA4A77;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        padding: 0;
      }
      .nt-list {
        overflow-y: auto;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: #fff;
      }
      .nt-item {
        display: block;
        text-decoration: none;
        border: 1px solid #EED0DC;
        border-radius: 11px;
        padding: 10px 12px;
        background: #fff;
        color: #3E2631;
      }
      .nt-item.unread {
        background: #FFF8FB;
        border-color: #E3A7C1;
      }
      .nt-item-top {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 4px;
      }
      .nt-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #E04882;
        flex-shrink: 0;
      }
      .nt-tag {
        font-size: 11px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 6px;
        background: #FDE5EE;
        color: #BA4A77;
      }
      .nt-tag.t-job { background: #DFEEFF; color: #356CA3; }
      .nt-tag.t-ev { background: #DFF5EE; color: #2F7564; }
      .nt-tag.t-bm { background: #FDE5EE; color: #BA4A77; }
      .nt-tag.t-sv { background: #F3E9FF; color: #6E47B5; }
      .nt-date {
        margin-left: auto;
        font-size: 11px;
        color: #9B7888;
      }
      .nt-item-title {
        font-size: 13.5px;
        font-weight: 700;
        color: #3E2631;
        line-height: 1.35;
      }
      .nt-item-body {
        margin-top: 3px;
        font-size: 12px;
        color: #6B4F5C;
        line-height: 1.42;
      }
      .nt-empty {
        padding: 28px 10px;
        text-align: center;
        font-size: 13px;
        color: #9B7888;
      }
      .news-item .nt-home-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #E04882;
        display: inline-block;
        margin-right: 4px;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(st);
  }

  function loadRead() {
    try { return JSON.parse(localStorage.getItem(READ_KEY) || "[]"); } catch { return []; }
  }
  function saveRead(ids) {
    try { localStorage.setItem(READ_KEY, JSON.stringify(ids)); } catch {}
  }
  function tagClass(tag) {
    if (tag === "공고" || tag === "채용") return "t-job";
    if (tag === "발표" || tag === "일정") return "t-ev";
    if (tag === "북마크") return "t-bm";
    return "t-sv";
  }
  function homeBadgeClass(tag) {
    if (tag === "공고" || tag === "채용") return "b-job";
    if (tag === "발표" || tag === "일정") return "b-ev";
    if (tag === "북마크") return "b-bm";
    return "b-survey";
  }

  let notices = [];
  let bellBadgeEl = null;
  let modalBg = null;

  function unreadCount() {
    const read = new Set(loadRead());
    return notices.filter(n => !read.has(n.id)).length;
  }

  function updateBadge() {
    if (!bellBadgeEl) return;
    const cnt = unreadCount();
    bellBadgeEl.textContent = cnt > 9 ? "9+" : String(cnt);
    bellBadgeEl.style.display = cnt > 0 ? "" : "none";
  }

  function markRead(id) {
    const read = new Set(loadRead());
    read.add(id);
    saveRead(Array.from(read));
    updateBadge();
    renderModalList();
    renderHomeUpdatedNews();
  }

  function markAllRead() {
    saveRead(notices.map(n => n.id));
    updateBadge();
    renderModalList();
    renderHomeUpdatedNews();
  }

  function renderModalList() {
    const list = modalBg && modalBg.querySelector(".nt-list");
    if (!list) return;
    const read = new Set(loadRead());
    list.innerHTML = "";
    if (!notices.length) {
      list.innerHTML = '<div class="nt-empty">아직 도착한 알림이 없어요 ♡</div>';
      return;
    }
    notices.forEach(n => {
      const isUnread = !read.has(n.id);
      const a = document.createElement("a");
      a.className = "nt-item" + (isUnread ? " unread" : "");
      a.href = n.href || "./index.html";
      a.innerHTML =
        `<div class="nt-item-top">` +
          (isUnread ? `<span class="nt-dot"></span>` : ``) +
          `<span class="nt-tag ${tagClass(n.tag)}">${n.tag || "알림"}</span>` +
          `<span class="nt-date">${(n.date || "").slice(5)}</span>` +
        `</div>` +
        `<div class="nt-item-title">${n.title || ""}</div>` +
        (n.body ? `<div class="nt-item-body">${n.body}</div>` : ``);
      a.addEventListener("click", () => markRead(n.id));
      list.appendChild(a);
    });
  }

  function renderHomeUpdatedNews() {
    const host = document.querySelector(".news-wrap .news-list");
    if (!host || !notices.length) return;
    const read = new Set(loadRead());
    host.innerHTML = "";
    notices.slice(0, 4).forEach(n => {
      const isUnread = !read.has(n.id);
      const a = document.createElement("a");
      a.className = "news-item";
      a.href = n.href || "./index.html";
      a.innerHTML =
        `<span class="cy-badge ${homeBadgeClass(n.tag)}">${n.tag || "알림"}</span>` +
        `<span>${isUnread ? '<span class="nt-home-dot"></span>' : ''}${n.title || ""}</span>`;
      a.addEventListener("click", () => markRead(n.id));
      host.appendChild(a);
    });
    const note = host.closest("section") && host.closest("section").querySelector(".sec-note");
    if (note && notices[0].date) {
      note.textContent = notices[0].date.slice(0, 10).replace(/-/g, ".");
    }
  }

  function ensureUI() {
    const head = document.querySelector(".cy-head");
    if (head && !head.querySelector(".cy-bell-btn")) {
      let actions = head.querySelector(".cy-head-actions");
      if (!actions) {
        actions = document.createElement("div");
        actions.className = "cy-head-actions";
        head.appendChild(actions);
      }
      const refreshBtn = head.querySelector(".cy-refresh-btn");
      if (refreshBtn && refreshBtn.parentElement !== actions) {
        actions.appendChild(refreshBtn);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cy-bell-btn";
      btn.setAttribute("aria-label", "알림");
      btn.innerHTML =
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M4 19v-2h2v-7q0-2.075 1.25-3.687T10.5 4.2v-.7q0-.625.438-1.062T12 2t1.063.438T13.5 3.5v.7q2 .5 3.25 2.113T18 10v7h2v2zm8 3q-.825 0-1.412-.587T10 20h4q0 .825-.587 1.413T12 22"/>' +
        '</svg>' +
        '<span class="cy-bell-badge" style="display:none;">0</span>';
      bellBadgeEl = btn.querySelector(".cy-bell-badge");
      btn.addEventListener("click", () => {
        renderModalList();
        modalBg.classList.add("open");
      });
      actions.appendChild(btn);
    }

    if (!modalBg) {
      modalBg = document.createElement("div");
      modalBg.className = "nt-modal-bg";
      modalBg.innerHTML =
        '<div class="nt-modal" role="dialog" aria-label="알림">' +
          '<div class="nt-head">' +
            '<div class="nt-title">🔔 알림함</div>' +
            '<div class="nt-head-acts">' +
              '<button type="button" class="nt-read-all">모두 읽음</button>' +
              '<button type="button" class="nt-close" aria-label="닫기">' +
                '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
                  '<path d="M6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5l5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6Z"/>' +
                '</svg>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="nt-list"></div>' +
        '</div>';
      modalBg.addEventListener("click", (e) => { if (e.target === modalBg) modalBg.classList.remove("open"); });
      modalBg.querySelector(".nt-close").addEventListener("click", () => modalBg.classList.remove("open"));
      modalBg.querySelector(".nt-read-all").addEventListener("click", markAllRead);
      document.body.appendChild(modalBg);
    }
  }

  function start() {
    ensureUI();
    fetch("./notices.json?t=" + Date.now())
      .then(r => r.ok ? r.json() : [])
      .then(arr => {
        notices = Array.isArray(arr) ? arr : [];
        updateBadge();
        renderHomeUpdatedNews();
      })
      .catch(() => {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
