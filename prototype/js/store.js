/* ==========================================================================
   Stockage local, authentification simulée et utilitaires d'interface
   ========================================================================== */
(function () {
  const P = "ensas_tpv_";
  const Store = {
    get(k, def) { try { const v = localStorage.getItem(P + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) { console.warn(e); } },
    del(k) { try { localStorage.removeItem(P + k); } catch (e) {} },

    login(login, password, role) {
      const acc = window.ACCOUNTS.find(a => a.login === login.trim() && a.password === password);
      if (!acc) return { error: "Identifiant ou mot de passe incorrect." };
      if (acc.role !== role) return { error: role === "admin" ? "Ce compte n'est pas un compte enseignant." : "Ce compte n'est pas un compte étudiant." };
      const s = Object.assign({}, acc); delete s.password; s.at = Date.now();
      Store.set("auth", s);
      return { ok: true, user: s };
    },
    user() { return Store.get("auth", null); },
    require(role) {
      const u = Store.user();
      if (!u || u.role !== role) { location.replace("index.html"); throw new Error("auth"); }
      return u;
    },
    logout() { Store.del("auth"); location.href = "index.html"; },

    sessions() { return Store.get("sessions", []); },
    session(id) { return Store.sessions().find(s => s.id === id); },
    saveSession(s) {
      const all = Store.sessions(); const i = all.findIndex(x => x.id === s.id);
      if (i >= 0) all[i] = s; else all.push(s);
      Store.set("sessions", all);
    },
    removeSession(id) { Store.set("sessions", Store.sessions().filter(s => s.id !== id)); },

    /* Ouverture des TP par groupe (côté admin) : { "CP1-MP-03": {G1:true,...} } */
    ouvertures() { return Store.get("ouvertures", {}); },
    isOpen(code, groupe) {
      const tp = window.findTP(code); if (!tp || !tp.pilote) return false;
      const o = Store.ouvertures()[code]; return !o || o[groupe] !== false;
    },
    setOpen(code, groupe, val) {
      const o = Store.ouvertures(); o[code] = o[code] || {}; o[code][groupe] = val; Store.set("ouvertures", o);
    },
    resetAll() { Object.keys(localStorage).filter(k => k.startsWith(P) && k !== P + "auth").forEach(k => localStorage.removeItem(k)); }
  };
  window.Store = Store;

  /* ---------- Utilitaires ---------- */
  const U = {
    esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
    fmt(x, d = 2) { if (x == null || isNaN(x)) return "—"; return Number(x).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }); },
    dateFr(d) { if (!d) return "—"; const t = typeof d === "number" ? new Date(d) : new Date(d + (String(d).length === 10 ? "T12:00:00" : "")); return t.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }); },
    dateTimeFr(t) { if (!t) return "—"; const d = new Date(t); return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }) + " · " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); },
    duree(sec) { sec = Math.round(sec || 0); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + " h " : "") + String(m).padStart(h ? 2 : 1, "0") + " min" + (h ? "" : " " + String(s).padStart(2, "0") + " s"); },
    uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
    initials(n) { return (n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join(""); },
    toast(msg, type = "info", ms = 3200) {
      let host = document.getElementById("toasts");
      if (!host) { host = document.createElement("div"); host.id = "toasts"; document.body.appendChild(host); }
      const t = document.createElement("div"); t.className = "toast toast-" + type;
      t.innerHTML = '<span class="toast-dot"></span><span>' + U.esc(msg) + "</span>";
      host.appendChild(t); requestAnimationFrame(() => t.classList.add("show"));
      setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, ms);
    },
    statusBadge(st) {
      const m = { a_faire: ["À faire", "b-gray"], en_cours: ["En cours", "b-blue"], rendu: ["Rendu", "b-amber"], corrige: ["Corrigé", "b-green"], bientot: ["Bientôt", "b-gray"], ferme: ["Fermé", "b-red"] }[st] || [st, "b-gray"];
      return '<span class="badge ' + m[1] + '">' + m[0] + "</span>";
    }
  };
  window.U = U;

  /* Icônes de modules (SVG en ligne, trait 1.8) */
  window.ICONS = {
    es: '<svg viewBox="0 0 24 24"><circle cx="7" cy="12" r="3"/><circle cx="17" cy="12" r="3"/><path d="M5.6 12h2.8M7 10.6v2.8M15.6 12h2.8"/><path d="M10 9.5c1.3-1 2.7-1 4 0M10 14.5c1.3 1 2.7 1 4 0"/></svg>',
    ms: '<svg viewBox="0 0 24 24"><path d="M6 4v9a6 6 0 0 0 12 0V4"/><path d="M6 4h3v9a3 3 0 0 0 6 0V4h3"/><path d="M6 8h3M15 8h3"/></svg>',
    mp: '<svg viewBox="0 0 24 24"><path d="M4 3h16"/><path d="M12 3l5 13"/><circle cx="17.6" cy="17.5" r="2.5"/><path d="M12 3v6" stroke-dasharray="1.5 2"/></svg>',
    cs: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
    og: '<svg viewBox="0 0 24 24"><path d="M2 14l9-3"/><path d="M11 11l11 7"/><path d="M11 11l11-7"/><path d="M8 4c3 4 3 12 0 16"/></svg>',
    ec: '<svg viewBox="0 0 24 24"><path d="M2 12h3l2-4 3 8 3-8 3 8 2-4h4"/></svg>',
    th: '<svg viewBox="0 0 24 24"><path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/></svg>',
    mf: '<svg viewBox="0 0 24 24"><path d="M2 8c3-2 5 2 8 0s5-2 8 0 3 0 4 0"/><path d="M2 13c3-2 5 2 8 0s5-2 8 0 3 0 4 0"/><path d="M2 18c3-2 5 2 8 0s5-2 8 0 3 0 4 0"/></svg>'
  };
})();
