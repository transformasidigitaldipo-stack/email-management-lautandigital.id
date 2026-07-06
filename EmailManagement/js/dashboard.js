/* ==========================================================================
   Email Management Template
   Dashboard / Mail App Logic
   Credit: lautandigital.id
   ========================================================================== */

(function () {
  "use strict";

  var auth = window.EmailAppAuth;
  var dataStore = window.EmailAppData;

  /* ---------------- Session (optional — this is a static template, no login required) ---------------- */
  var session = auth.getSession() || { name: "Pengguna", email: "pengguna@email.com" };

  var mail = dataStore.load();
  var state = {
    folder: "inbox",
    selectedId: null,
    searchTerm: ""
  };

  var FOLDER_LABELS = {
    inbox: "Inbox",
    starred: "Berbintang",
    sent: "Terkirim",
    drafts: "Draft",
    spam: "Spam",
    trash: "Sampah"
  };

  /* ---------------- DOM refs ---------------- */
  var els = {
    userAvatar: document.getElementById("userAvatar"),
    userDropdown: document.getElementById("userDropdown"),
    userName: document.getElementById("userDisplayName"),
    userEmail: document.getElementById("userDisplayEmail"),
    logoutBtn: document.getElementById("logoutBtn"),
    navItems: document.querySelectorAll(".nav-item[data-folder]"),
    folderTitle: document.getElementById("folderTitle"),
    resultCount: document.getElementById("resultCount"),
    mailList: document.getElementById("mailList"),
    emptyState: document.getElementById("emptyState"),
    readingPane: document.getElementById("readingPane"),
    readingSubject: document.getElementById("readingSubject"),
    readingBody: document.getElementById("readingBody"),
    readingSenderInitials: document.getElementById("readingSenderInitials"),
    readingSenderName: document.getElementById("readingSenderName"),
    readingSenderMeta: document.getElementById("readingSenderMeta"),
    closeReadingBtn: document.getElementById("closeReadingBtn"),
    deleteReadingBtn: document.getElementById("deleteReadingBtn"),
    spamReadingBtn: document.getElementById("spamReadingBtn"),
    starReadingBtn: document.getElementById("starReadingBtn"),
    searchInput: document.getElementById("searchInput"),
    composeBtn: document.getElementById("composeBtn"),
    composeModalOverlay: document.getElementById("composeModalOverlay"),
    composeForm: document.getElementById("composeForm"),
    closeComposeBtn: document.getElementById("closeComposeBtn"),
    discardComposeBtn: document.getElementById("discardComposeBtn"),
    menuToggle: document.getElementById("menuToggle"),
    sidebar: document.getElementById("sidebar"),
    inboxUnreadCount: document.getElementById("inboxUnreadCount"),
    spamCount: document.getElementById("spamCount")
  };

  /* ---------------- Helpers ---------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(iso) {
    var d = new Date(iso);
    var now = new Date();
    var sameDay = d.toDateString() === now.toDateString();
    if (sameDay) {
      return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    }
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
  }

  function getFolderItems(folder) {
    if (folder === "starred") {
      var all = [];
      ["inbox", "sent", "drafts", "spam"].forEach(function (f) {
        mail[f].forEach(function (m) {
          if (m.starred) all.push(Object.assign({ _folder: f }, m));
        });
      });
      return all;
    }
    return mail[folder].map(function (m) {
      return Object.assign({ _folder: folder }, m);
    });
  }

  function findMailById(folder, id) {
    var list = mail[folder];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function persist() {
    dataStore.save(mail);
    renderCounts();
  }

  /* ---------------- Rendering ---------------- */
  function renderCounts() {
    var unread = mail.inbox.filter(function (m) { return !m.read; }).length;
    els.inboxUnreadCount.textContent = unread;
    els.inboxUnreadCount.parentElement.classList.toggle("hidden", unread === 0);

    var spamCount = mail.spam.length;
    els.spamCount.textContent = spamCount;
    var spamNav = document.querySelector('.nav-item[data-folder="spam"]');
    spamNav.classList.toggle("has-items", spamCount > 0);
    els.spamCount.parentElement.classList.toggle("hidden", spamCount === 0);
  }

  function renderList() {
    els.folderTitle.textContent = FOLDER_LABELS[state.folder];

    var items = getFolderItems(state.folder);

    if (state.searchTerm) {
      var term = state.searchTerm.toLowerCase();
      items = items.filter(function (m) {
        return (
          (m.sender || "").toLowerCase().indexOf(term) !== -1 ||
          (m.subject || "").toLowerCase().indexOf(term) !== -1 ||
          (m.snippet || "").toLowerCase().indexOf(term) !== -1
        );
      });
    }

    items.sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });

    els.resultCount.textContent = items.length ? "(" + items.length + ")" : "";

    els.mailList.innerHTML = "";

    if (items.length === 0) {
      els.emptyState.classList.remove("hidden");
      els.mailList.classList.add("hidden");
      return;
    }
    els.emptyState.classList.add("hidden");
    els.mailList.classList.remove("hidden");

    items.forEach(function (m) {
      var row = document.createElement("div");
      row.className = "mail-row" + (!m.read ? " unread" : "") + (state.selectedId === m.id ? " selected" : "");
      row.dataset.id = m.id;
      row.dataset.folder = m._folder;

      row.innerHTML =
        '<input type="checkbox" class="row-checkbox" aria-label="Pilih email">' +
        '<button class="star-btn' + (m.starred ? " active" : "") + '" title="Bintangi" aria-label="Bintangi">' +
        starIconSvg(m.starred) +
        "</button>" +
        '<div class="mail-avatar">' + escapeHtml(m.initials || "?") + "</div>" +
        '<div class="mail-main">' +
        '<div class="mail-top-line">' +
        '<span class="mail-sender">' + escapeHtml(state.folder === "sent" || state.folder === "drafts" ? "Kepada: " + (m.to || "") : m.sender) + "</span>" +
        '<span class="mail-date">' + formatDate(m.date) + "</span>" +
        "</div>" +
        '<div class="mail-subject-line">' +
        (m.tag ? '<span class="mail-tag">' + escapeHtml(m.tag) + "</span>" : "") +
        '<span class="mail-subject">' + escapeHtml(m.subject) + "</span> — " +
        escapeHtml(m.snippet) +
        "</div>" +
        "</div>" +
        '<div class="mail-row-actions">' +
        iconButton("delete", "Hapus") +
        rowSpamAction(m._folder) +
        "</div>";

      els.mailList.appendChild(row);
    });
  }

  function rowSpamAction(folder) {
    if (folder === "spam") return iconButton("restore", "Bukan spam");
    if (folder === "inbox") return iconButton("spam", "Tandai spam");
    return "";
  }

  var ACTION_ICONS = {
    delete:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6h16Z"/></svg>',
    spam:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/></svg>',
    restore:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/></svg>'
  };

  function iconButton(action, title) {
    return (
      '<button class="btn-icon action-btn" data-action="' + action + '" title="' + title + '" aria-label="' + title + '">' +
      ACTION_ICONS[action] +
      "</button>"
    );
  }

  function starIconSvg(active) {
    return (
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="' + (active ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2">' +
      '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' +
      "</svg>"
    );
  }

  /* ---------------- Reading pane ---------------- */
  function openReading(folder, id) {
    var item = findMailById(folder, id);
    if (!item) return;

    state.selectedId = id;
    if (!item.read) {
      item.read = true;
      persist();
    }

    els.readingSubject.textContent = item.subject;
    els.readingSenderInitials.textContent = item.initials || "?";
    els.readingSenderName.textContent = folder === "sent" || folder === "drafts" ? "Kepada: " + item.to : item.sender;
    els.readingSenderMeta.textContent = (item.senderEmail || item.to || "") + " · " + new Date(item.date).toLocaleString("id-ID");
    els.readingBody.textContent = item.body;
    els.starReadingBtn.classList.toggle("active", !!item.starred);
    els.starReadingBtn.innerHTML = starIconSvg(item.starred);

    els.readingPane.classList.remove("hidden");
    els.readingPane.dataset.folder = folder;
    els.readingPane.dataset.id = id;

    if (folder === "spam") {
      els.spamReadingBtn.classList.remove("hidden");
      els.spamReadingBtn.title = "Bukan spam";
      els.spamReadingBtn.setAttribute("aria-label", "Bukan spam");
      els.spamReadingBtn.innerHTML = ACTION_ICONS.restore;
    } else if (folder === "inbox") {
      els.spamReadingBtn.classList.remove("hidden");
      els.spamReadingBtn.title = "Tandai spam";
      els.spamReadingBtn.setAttribute("aria-label", "Tandai spam");
      els.spamReadingBtn.innerHTML = ACTION_ICONS.spam;
    } else {
      els.spamReadingBtn.classList.add("hidden");
    }

    renderList();
  }

  function closeReading() {
    state.selectedId = null;
    els.readingPane.classList.add("hidden");
    renderList();
  }

  /* ---------------- Mutations ---------------- */
  function toggleStar(folder, id) {
    var item = findMailById(folder, id);
    if (!item) return;
    item.starred = !item.starred;
    persist();
    renderList();
    if (state.selectedId === id) {
      els.starReadingBtn.classList.toggle("active", item.starred);
      els.starReadingBtn.innerHTML = starIconSvg(item.starred);
    }
  }

  function moveToTrash(folder, id) {
    if (folder === "trash") {
      removePermanently(folder, id);
      return;
    }
    var list = mail[folder];
    var idx = list.findIndex(function (m) { return m.id === id; });
    if (idx === -1) return;
    var item = list.splice(idx, 1)[0];
    mail.trash.unshift(item);
    persist();
    if (state.selectedId === id) closeReading();
    else renderList();
    auth.showToast("Email dipindahkan ke Sampah", "info");
  }

  function removePermanently(folder, id) {
    var list = mail[folder];
    var idx = list.findIndex(function (m) { return m.id === id; });
    if (idx === -1) return;
    list.splice(idx, 1);
    persist();
    if (state.selectedId === id) closeReading();
    else renderList();
    auth.showToast("Email dihapus permanen", "info");
  }

  function moveToSpam(folder, id) {
    var list = mail[folder];
    var idx = list.findIndex(function (m) { return m.id === id; });
    if (idx === -1) return;
    var item = list.splice(idx, 1)[0];
    item.tag = "Spam";
    mail.spam.unshift(item);
    persist();
    if (state.selectedId === id) closeReading();
    else renderList();
    auth.showToast("Email ditandai sebagai spam", "info");
  }

  function restoreFromSpam(id) {
    var list = mail.spam;
    var idx = list.findIndex(function (m) { return m.id === id; });
    if (idx === -1) return;
    var item = list.splice(idx, 1)[0];
    item.tag = "";
    mail.inbox.unshift(item);
    persist();
    if (state.selectedId === id) closeReading();
    else renderList();
    auth.showToast("Email dikembalikan ke Inbox", "success");
  }

  /* ---------------- Sidebar navigation ---------------- */
  els.navItems.forEach(function (nav) {
    nav.addEventListener("click", function () {
      els.navItems.forEach(function (n) { n.classList.remove("active"); });
      nav.classList.add("active");
      state.folder = nav.dataset.folder;
      state.selectedId = null;
      els.readingPane.classList.add("hidden");
      els.searchInput.value = "";
      state.searchTerm = "";
      renderList();
      els.sidebar.classList.remove("open");
    });
  });

  /* ---------------- Mail list interactions (delegated) ---------------- */
  els.mailList.addEventListener("click", function (e) {
    var row = e.target.closest(".mail-row");
    if (!row) return;
    var id = row.dataset.id;
    var folder = row.dataset.folder;

    if (e.target.closest(".star-btn")) {
      e.stopPropagation();
      toggleStar(folder, id);
      return;
    }
    var actionBtn = e.target.closest(".action-btn");
    if (actionBtn) {
      e.stopPropagation();
      var action = actionBtn.dataset.action;
      if (action === "delete") moveToTrash(folder, id);
      else if (action === "spam") moveToSpam(folder, id);
      else if (action === "restore") restoreFromSpam(id);
      return;
    }
    if (e.target.classList.contains("row-checkbox")) {
      return;
    }
    openReading(folder, id);
  });

  /* ---------------- Reading pane actions ---------------- */
  els.closeReadingBtn.addEventListener("click", closeReading);

  els.deleteReadingBtn.addEventListener("click", function () {
    moveToTrash(els.readingPane.dataset.folder, els.readingPane.dataset.id);
  });

  els.spamReadingBtn.addEventListener("click", function () {
    var folder = els.readingPane.dataset.folder;
    var id = els.readingPane.dataset.id;
    if (folder === "spam") restoreFromSpam(id);
    else moveToSpam(folder, id);
  });

  els.starReadingBtn.addEventListener("click", function () {
    toggleStar(els.readingPane.dataset.folder, els.readingPane.dataset.id);
  });

  /* ---------------- Search ---------------- */
  var searchDebounce;
  els.searchInput.addEventListener("input", function () {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(function () {
      state.searchTerm = els.searchInput.value.trim();
      renderList();
    }, 150);
  });

  /* ---------------- Compose modal ---------------- */
  function openCompose() {
    els.composeForm.reset();
    els.composeModalOverlay.classList.remove("hidden");
  }
  function closeCompose() {
    els.composeModalOverlay.classList.add("hidden");
  }

  els.composeBtn.addEventListener("click", openCompose);
  els.closeComposeBtn.addEventListener("click", closeCompose);
  els.discardComposeBtn.addEventListener("click", closeCompose);
  els.composeModalOverlay.addEventListener("click", function (e) {
    if (e.target === els.composeModalOverlay) closeCompose();
  });

  els.composeForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var to = document.getElementById("composeTo").value.trim();
    var subject = document.getElementById("composeSubject").value.trim() || "(Tanpa subjek)";
    var body = document.getElementById("composeBody").value.trim();

    if (!to) {
      auth.showToast("Isi alamat penerima terlebih dahulu", "error");
      return;
    }

    var newMail = {
      id: "sn-" + Date.now(),
      sender: "Saya",
      to: to,
      initials: "ME",
      subject: subject,
      snippet: body.slice(0, 80),
      body: body,
      date: new Date().toISOString(),
      read: true,
      starred: false,
      tag: ""
    };

    mail.sent.unshift(newMail);
    persist();
    closeCompose();
    auth.showToast("Email berhasil dikirim", "success");

    if (state.folder === "sent") renderList();
  });

  /* ---------------- Save as draft (Escape key or explicit) ---------------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!els.composeModalOverlay.classList.contains("hidden")) closeCompose();
      else if (!els.readingPane.classList.contains("hidden")) closeReading();
    }
  });

  /* ---------------- User menu ---------------- */
  els.userName.textContent = session.name;
  els.userEmail.textContent = session.email;
  els.userAvatar.textContent = (session.name || "?").trim().charAt(0).toUpperCase();

  els.userAvatar.addEventListener("click", function (e) {
    e.stopPropagation();
    els.userDropdown.classList.toggle("open");
  });
  document.addEventListener("click", function () {
    els.userDropdown.classList.remove("open");
  });

  els.logoutBtn.addEventListener("click", function () {
    auth.clearSession();
    window.location.href = "login.html";
  });

  /* ---------------- Mobile sidebar toggle ---------------- */
  if (els.menuToggle) {
    els.menuToggle.addEventListener("click", function () {
      els.sidebar.classList.toggle("open");
    });
  }

  /* ---------------- Init ---------------- */
  renderCounts();
  renderList();
})();

/* ==========================================================================
   Template by lautandigital.id — https://lautandigital.id
   ========================================================================== */
