/* Espace enseignant / administrateur */
(function () {
  const me = Store.require("admin");
  const $ = s => document.querySelector(s);
  const main = $("#main");
  $("#uAvatar").textContent = U.initials(me.nom);
  $("#uName").textContent = me.nom;
  $("#uRole").textContent = me.titre;
  $("#logout").onclick = () => Store.logout();

  const PILOTES = CATALOGUE.filter(t => t.pilote);
  const ui = { view: "dash", q: "", niv: "", grp: "", st: "", tp: "" };

  /* ---------- Données consolidées ---------- */
  function students() {
    const real = ACCOUNTS.filter(a => a.role === "etudiant").map(a => ({ login: a.login, nom: a.nom, cne: a.cne, niveau: a.niveau, groupe: a.groupe }));
    return real.concat(DEMO_STUDENTS);
  }
  function overrides() { return Store.get("demoOverrides", {}); }
  function submissions() {
    const ov = overrides();
    const demo = DEMO_SUBMISSIONS.map(s => Object.assign({}, s, ov[s.id] || {}));
    return demo.concat(Store.sessions()).sort((a, b) => (b.submittedAt || b.createdAt) - (a.submittedAt || a.createdAt));
  }
  function saveSub(s) {
    if (s.demo) { const ov = overrides(); ov[s.id] = { noteFinale: s.noteFinale, comment: s.comment, status: s.status }; Store.set("demoOverrides", ov); }
    else Store.saveSession(s);
  }
  const noteOf = s => s.noteFinale ?? s.scoreAuto;
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

  function counts() {
    $("#cStud").textContent = students().length;
    $("#cSubs").textContent = submissions().filter(s => s.status === "rendu").length || "";
  }

  document.querySelectorAll(".sidenav button").forEach(b => b.onclick = () => {
    document.querySelectorAll(".sidenav button").forEach(x => x.classList.toggle("on", x === b));
    ui.view = b.dataset.v; render();
  });
  function goView(v) { document.querySelector('.sidenav button[data-v="' + v + '"]').click(); }

  function render() {
    counts();
    ({ dash: renderDash, students: renderStudents, subs: renderSubs, catalog: renderCatalog, settings: renderSettings })[ui.view]();
  }

  const KI = {
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.6-5.5 6.5-5.5s5.5 2 6.5 5.5"/></svg>',
    play: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>'
  };

  /* ---------- Tableau de bord ---------- */
  function renderDash() {
    const st = students(), subs = submissions();
    const enCours = subs.filter(s => s.status === "en_cours");
    const aCorriger = subs.filter(s => s.status === "rendu");
    const notes = subs.filter(s => s.status !== "en_cours").map(noteOf).filter(n => n != null);
    main.innerHTML = `
      <div class="welcome"><div><h1>Tableau de bord</h1><p>Suivi des travaux pratiques virtuels · ${APP.anneeUniv}</p></div>
      <div class="chips"><button class="btn btn-ghost btn-sm" id="refresh">Actualiser</button><button class="btn btn-primary btn-sm" id="toSubs">Corriger les comptes rendus</button></div></div>
      <div class="kpis">
        <div class="kpi"><div class="l"><i>${KI.users}</i>Étudiants inscrits</div><div class="v">${st.length}</div><div class="s">${st.filter(s => s.niveau === "CP1").length} en CP1 · ${st.filter(s => s.niveau === "CP2").length} en CP2</div></div>
        <div class="kpi"><div class="l"><i>${KI.play}</i>Séances en cours</div><div class="v">${enCours.length}</div><div class="s">manipulations ouvertes</div></div>
        <div class="kpi"><div class="l"><i>${KI.doc}</i>À corriger</div><div class="v">${aCorriger.length}</div><div class="s">${subs.filter(s => s.status === "corrige").length} déjà corrigés</div></div>
        <div class="kpi"><div class="l"><i>${KI.star}</i>Moyenne générale</div><div class="v">${notes.length ? U.fmt(avg(notes), 1) : "—"}</div><div class="s">sur ${notes.length} comptes rendus</div></div>
      </div>
      <div class="dash-grid">
        <section class="panel"><div class="panel-head"><h3>Derniers comptes rendus</h3><button class="btn btn-ghost btn-xs" id="seeAll">Tout voir</button></div>
          <div class="table-wrap">${subTable(subs.filter(s => s.status !== "en_cours").slice(0, 7), true)}</div></section>
        <div style="display:flex;flex-direction:column;gap:18px">
          <section class="panel"><div class="panel-head"><h3>Moyenne par TP (3D)</h3></div><div class="panel-body"><div class="bars">
            ${PILOTES.map(t => { const n = subs.filter(s => s.tp === t.code && s.status !== "en_cours").map(noteOf); const a = avg(n);
              return `<div class="bar-row"><span>${t.code}<br><small style="color:var(--text-3)">${n.length} rendu(s)</small></span><div class="track"><i style="width:${(a || 0) / 20 * 100}%"></i></div><span class="val">${a == null ? "—" : U.fmt(a, 1)}</span></div>`; }).join("")}
          </div></div></section>
          <section class="panel"><div class="panel-head"><h3>En manipulation maintenant</h3><span class="badge b-blue">${enCours.length}</span></div>
            <div class="panel-body" style="padding:12px 16px">${enCours.length ? enCours.map(s => `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><div class="avatar" style="width:32px;height:32px;font-size:12px">${U.initials(s.studentName)}</div><div style="flex:1;min-width:0"><b style="font-size:14px">${U.esc(s.studentName)}</b><div style="font-size:12px;color:var(--text-2)">${s.tp} · ${(s.rows || []).length} mesure(s) · démarré ${U.dateTimeFr(s.createdAt)}</div></div></div>`).join("") : '<div class="empty" style="padding:16px">Aucune séance ouverte. Connectez-vous avec <b>student001</b> pour en démarrer une.</div>'}</div></section>
        </div>
      </div>`;
    $("#refresh").onclick = render;
    $("#toSubs").onclick = () => { ui.st = "rendu"; goView("subs"); };
    $("#seeAll").onclick = () => goView("subs");
    bindSubRows();
  }

  function subTable(list, compact) {
    if (!list.length) return '<div class="empty">Aucun compte rendu pour ces critères.</div>';
    return `<table class="table"><thead><tr><th>Étudiant</th><th>TP</th>${compact ? "" : "<th>Groupe</th><th>Date déclarée</th><th>Mesures</th>"}<th>Remis</th><th>Statut</th><th class="num">Note</th></tr></thead><tbody>` +
      list.map(s => `<tr class="click" data-sub="${s.id}"><td><div class="who"><div class="avatar">${U.initials(s.studentName)}</div><div><b>${U.esc(s.studentName)}</b><small>${s.niveau} · ${s.cne || ""}</small></div></div></td><td><b>${s.tp}</b></td>${compact ? "" : `<td>${s.groupe}</td><td>${U.dateFr(s.date)}</td><td>${s.demo ? "—" : (s.rows || []).length}</td>`}<td>${s.submittedAt ? U.dateTimeFr(s.submittedAt) : "—"}</td><td>${U.statusBadge(s.status)}</td><td class="num">${s.status === "en_cours" ? "—" : U.fmt(noteOf(s), 1)}</td></tr>`).join("") + "</tbody></table>";
  }
  function bindSubRows() { main.querySelectorAll("[data-sub]").forEach(r => r.onclick = () => openSub(r.dataset.sub)); }

  /* ---------- Étudiants ---------- */
  function renderStudents() {
    const subs = submissions();
    let list = students();
    const q = ui.q.toLowerCase();
    list = list.filter(s => (!ui.niv || s.niveau === ui.niv) && (!ui.grp || s.groupe === ui.grp) && (!q || (s.nom + s.cne + s.login).toLowerCase().includes(q)));
    main.innerHTML = `
      <div class="welcome"><div><h1>Étudiants</h1><p>${list.length} étudiant(s) affiché(s) · cliquez sur une ligne pour le détail</p></div>
      <div class="chips"><button class="btn btn-ghost btn-sm" id="export">Exporter (CSV)</button><button class="btn btn-primary btn-sm" id="import">Importer des comptes</button></div></div>
      <div class="toolbar">
        <input class="input search" id="q" placeholder="Rechercher un nom, un CNE ou un identifiant…" value="${U.esc(ui.q)}">
        <select class="input" id="niv"><option value="">Tous les niveaux</option>${LEVELS.map(l => `<option ${ui.niv === l.id ? "selected" : ""}>${l.id}</option>`).join("")}</select>
        <select class="input" id="grp"><option value="">Tous les groupes</option>${GROUPES.map(g => `<option ${ui.grp === g ? "selected" : ""}>${g}</option>`).join("")}</select>
      </div>
      <section class="panel"><div class="table-wrap"><table class="table"><thead><tr><th>Étudiant</th><th>Identifiant</th><th>Niveau</th><th>Groupe</th>${["TP 1", "TP 2"].map((x, i) => `<th>TP 3D n°${i + 1}</th>`).join("")}<th class="num">Rendus</th><th class="num">Moyenne</th><th>Dernière activité</th></tr></thead><tbody>
      ${list.map(s => {
        const mine = subs.filter(x => x.user === s.login);
        const done = mine.filter(x => x.status !== "en_cours");
        const tps = PILOTES.filter(t => t.code.startsWith(s.niveau));
        const last = mine.reduce((m, x) => Math.max(m, x.submittedAt || x.createdAt || 0), 0);
        return `<tr class="click" data-stu="${s.login}"><td><div class="who"><div class="avatar">${U.initials(s.nom)}</div><div><b>${U.esc(s.nom)}</b><small>CNE ${s.cne}</small></div></div></td><td style="font-family:var(--mono);font-size:13px">${s.login}</td><td><span class="badge b-navy">${s.niveau}</span></td><td>${s.groupe}</td>
          ${tps.map(t => { const x = mine.filter(m => m.tp === t.code).sort((a, b) => b.createdAt - a.createdAt)[0]; return `<td title="${t.code}">${x ? U.statusBadge(x.status) : U.statusBadge("a_faire")}</td>`; }).join("")}
          <td class="num">${done.length}</td><td class="num">${done.length ? U.fmt(avg(done.map(noteOf)), 1) : "—"}</td><td style="font-size:13px;color:var(--text-2)">${last ? U.dateTimeFr(last) : "—"}</td></tr>`;
      }).join("")}</tbody></table></div></section>`;
    $("#q").oninput = e => { ui.q = e.target.value; const p = e.target.selectionStart; renderStudents(); const n = $("#q"); n.focus(); n.setSelectionRange(p, p); };
    $("#niv").onchange = e => { ui.niv = e.target.value; renderStudents(); };
    $("#grp").onchange = e => { ui.grp = e.target.value; renderStudents(); };
    $("#export").onclick = () => exportCSV(list, subs);
    $("#import").onclick = () => U.toast("Import CSV (nom, prénom, CNE, e-mail, niveau, groupe) : prévu dans la version serveur.", "info", 4200);
    main.querySelectorAll("[data-stu]").forEach(r => r.onclick = () => openStudent(r.dataset.stu));
  }

  function exportCSV(list, subs) {
    const lines = [["Nom", "CNE", "Identifiant", "Niveau", "Groupe", "TP rendus", "Moyenne"].join(";")];
    list.forEach(s => { const d = subs.filter(x => x.user === s.login && x.status !== "en_cours"); lines.push([s.nom, s.cne, s.login, s.niveau, s.groupe, d.length, d.length ? avg(d.map(noteOf)).toFixed(2).replace(".", ",") : ""].join(";")); });
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "etudiants-tp-virtuels.csv"; a.click();
    U.toast("Export téléchargé.", "success");
  }

  function openStudent(login) {
    const s = students().find(x => x.login === login);
    const mine = submissions().filter(x => x.user === login);
    openModal(`<div class="modal-head"><div style="display:flex;gap:14px;align-items:center"><div class="avatar" style="width:52px;height:52px;font-size:17px">${U.initials(s.nom)}</div><div><h3>${U.esc(s.nom)}</h3><div class="sub">${s.login} · CNE ${s.cne} · ${s.niveau} · groupe ${s.groupe}</div></div></div><button class="icon-btn" data-close><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="modal-body"><div class="kpis" style="grid-template-columns:repeat(3,1fr)">
        <div class="kpi"><div class="l">Séances</div><div class="v">${mine.length}</div></div>
        <div class="kpi"><div class="l">Rendus</div><div class="v">${mine.filter(x => x.status !== "en_cours").length}</div></div>
        <div class="kpi"><div class="l">Moyenne</div><div class="v">${mine.filter(x => x.status !== "en_cours").length ? U.fmt(avg(mine.filter(x => x.status !== "en_cours").map(noteOf)), 1) : "—"}</div></div></div>
        <section class="panel">${subTable(mine, false)}</section></div>
      <div class="modal-foot"><button class="btn btn-ghost" data-close>Fermer</button></div>`);
    $("#modal").querySelectorAll("[data-sub]").forEach(r => r.onclick = () => openSub(r.dataset.sub));
  }

  /* ---------- Comptes rendus ---------- */
  function renderSubs() {
    let list = submissions();
    const q = ui.q.toLowerCase();
    list = list.filter(s => (!ui.st || s.status === ui.st) && (!ui.tp || s.tp === ui.tp) && (!ui.grp || s.groupe === ui.grp) && (!q || (s.studentName + s.cne).toLowerCase().includes(q)));
    main.innerHTML = `<div class="welcome"><div><h1>Comptes rendus</h1><p>${list.length} séance(s) · cliquez pour corriger</p></div></div>
      <div class="toolbar">
        <input class="input search" id="q" placeholder="Rechercher un étudiant…" value="${U.esc(ui.q)}">
        <select class="input" id="st"><option value="">Tous les statuts</option>${[["en_cours", "En cours"], ["rendu", "À corriger"], ["corrige", "Corrigé"]].map(([v, l]) => `<option value="${v}" ${ui.st === v ? "selected" : ""}>${l}</option>`).join("")}</select>
        <select class="input" id="tp"><option value="">Tous les TP</option>${PILOTES.map(t => `<option ${ui.tp === t.code ? "selected" : ""}>${t.code}</option>`).join("")}</select>
        <select class="input" id="grp"><option value="">Tous les groupes</option>${GROUPES.map(g => `<option ${ui.grp === g ? "selected" : ""}>${g}</option>`).join("")}</select>
      </div><section class="panel"><div class="table-wrap">${subTable(list, false)}</div></section>`;
    $("#q").oninput = e => { ui.q = e.target.value; const p = e.target.selectionStart; renderSubs(); const n = $("#q"); n.focus(); n.setSelectionRange(p, p); };
    $("#st").onchange = e => { ui.st = e.target.value; renderSubs(); };
    $("#tp").onchange = e => { ui.tp = e.target.value; renderSubs(); };
    $("#grp").onchange = e => { ui.grp = e.target.value; renderSubs(); };
    bindSubRows();
  }

  function openSub(id) {
    const s = submissions().find(x => x.id === id); if (!s) return;
    const t = findTP(s.tp), def = (window.TP_DEFS || {})[s.tp];
    const an = Report.analysisFor(s);
    const det = s.scoreDetail || {};
    openModal(`<div class="modal-head"><div><h3>${s.tp} — ${U.esc(t.titre)}</h3><div class="sub">${U.esc(s.studentName)} · ${s.groupe} · poste ${s.poste || "—"} · déclaré le ${U.dateFr(s.date)} à ${s.heure} · démarré ${U.dateTimeFr(s.createdAt)}</div></div><button class="icon-btn" data-close><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="modal-body">
        ${s.demo ? '<div class="note-box" style="margin-bottom:16px"><span>Compte rendu de démonstration : seules la note et l\'appréciation sont modifiables. Réalisez un TP avec <b>student001</b> pour voir un compte rendu complet.</span></div>' : ""}
        ${an ? `<div class="analysis-grid"><div class="chart-box"><canvas id="subChart"></canvas></div><div><div class="sub-lbl">Résultats calculés</div><div class="res-list">${an.computed.map(c => `<div class="res-item"><span>${U.esc(c.label)}</span><b>${U.fmt(c.value, c.digits ?? 3)} ${U.esc(c.unit || "")}</b></div>`).join("")}
          <div class="res-item" style="background:var(--cyan-soft)"><span>Proposé par l'étudiant</span><b>${s.result != null ? U.fmt(s.result, an.expected.digits ?? 3) + " " + an.expected.unit : "—"}</b></div>
          <div class="res-item" style="background:var(--gold-soft)"><span>Référence (paramètres tirés)</span><b>${U.fmt(an.expected.value, an.expected.digits ?? 3)} ${an.expected.unit}</b></div></div>
          <div class="sub-lbl" style="margin-top:16px">Paramètres de la séance</div><div class="res-list">${Object.entries(s.params || {}).filter(([k]) => def && def.paramLabels && def.paramLabels[k]).map(([k, v]) => `<div class="res-item"><span>${def.paramLabels[k][0]}</span><b>${U.fmt(v * (def.paramLabels[k][2] || 1), def.paramLabels[k][3] ?? 3)} ${def.paramLabels[k][1]}</b></div>`).join("")}</div></div></div>` : ""}
        ${(s.rows || []).length && def ? `<div class="sub-lbl" style="margin-top:20px">Mesures (${s.rows.length})</div><div class="table-wrap"><table class="mtable"><tr><th>#</th>${def.columns.map(c => `<th>${c.label}<small>${c.unit || ""}</small></th>`).join("")}</tr>${s.rows.map((r, i) => `<tr><td>${i + 1}</td>${def.columns.map(c => `<td>${typeof r[c.key] === "number" ? U.fmt(r[c.key], c.digits ?? 2) : U.esc(r[c.key] ?? "—")}</td>`).join("")}</tr>`).join("")}</table></div>` : ""}
        ${def && s.answers ? `<div class="sub-lbl" style="margin-top:20px">Réponses</div>${def.questions.map(q => `<p style="font-weight:600;font-size:13.5px;margin:10px 0 4px">${U.esc(q.label)}</p><div class="res-item" style="display:block;white-space:pre-wrap">${U.esc(s.answers[q.id] || "—")}</div>`).join("")}` : ""}
        ${s.conclusion ? `<div class="sub-lbl" style="margin-top:20px">Conclusion</div><div class="res-item" style="display:block;white-space:pre-wrap">${U.esc(s.conclusion)}</div>` : ""}
        <div class="sub-lbl" style="margin-top:22px">Correction</div>
        <div class="form-grid">
          <div class="field"><label>Note automatique proposée</label><div class="input" style="display:flex;align-items:center;background:#f6f8fb">${s.scoreAuto != null ? U.fmt(s.scoreAuto, 1) + " / 20" : "—"}${det.mesures != null ? `<span style="margin-left:auto;font-size:12.5px;color:var(--text-2)">mesures ${U.fmt(det.mesures, 1)}/6 · résultat ${U.fmt(det.resultat, 1)}/8 · rédaction ${U.fmt(det.redaction, 1)}/6</span>` : ""}</div></div>
          <div class="field"><label for="nf">Note finale (/20)</label><input class="input" id="nf" type="number" min="0" max="20" step="0.25" value="${noteOf(s) ?? ""}"></div>
          <div class="field full"><label for="cm">Appréciation</label><textarea class="input" id="cm" placeholder="Commentaire visible par l'étudiant…">${U.esc(s.comment || "")}</textarea></div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" id="pdf">Compte rendu imprimable</button>
        ${!s.demo && s.status !== "en_cours" ? '<button class="btn btn-danger" id="reopen">Renvoyer à l\'étudiant</button>' : ""}
        <button class="btn btn-accent" id="validate" ${s.status === "en_cours" ? "disabled" : ""}>Valider la correction</button>
      </div>`);
    if (an) setTimeout(() => Plot.draw($("#subChart"), an.plot), 30);
    $("#pdf").onclick = () => Report.open(s, { admin: true });
    $("#validate").onclick = () => {
      const v = parseFloat($("#nf").value);
      if (isNaN(v) || v < 0 || v > 20) return U.toast("Saisissez une note entre 0 et 20.", "warn");
      s.noteFinale = v; s.comment = $("#cm").value.trim(); s.status = "corrige"; s.correctedAt = Date.now(); s.correcteur = me.nom;
      saveSub(s); closeModal(); render(); U.toast("Correction enregistrée pour " + s.studentName + ".", "success");
    };
    const ro = $("#reopen"); if (ro) ro.onclick = () => {
      s.status = "en_cours"; s.comment = $("#cm").value.trim(); saveSub(s); closeModal(); render();
      U.toast("Compte rendu renvoyé : l'étudiant peut le reprendre.", "info");
    };
  }

  /* ---------- Catalogue / ouvertures ---------- */
  function renderCatalog() {
    main.innerHTML = `<div class="welcome"><div><h1>Catalogue des TP</h1><p>32 TP · ${PILOTES.length} simulations 3D disponibles dans le prototype · ouvrez ou fermez un TP par groupe</p></div></div>` +
      LEVELS.map(l => `<section class="panel" style="margin-bottom:18px"><div class="panel-head"><h3>${l.nom} (${l.id})</h3><span class="badge b-gray">${CATALOGUE.filter(t => t.code.startsWith(l.id)).length} TP</span></div><div class="table-wrap"><table class="table"><thead><tr><th>Code</th><th>Module</th><th>TP</th><th>Grandeurs</th><th>État</th>${GROUPES.map(g => `<th style="text-align:center">${g}</th>`).join("")}</tr></thead><tbody>
      ${CATALOGUE.filter(t => t.code.startsWith(l.id)).map(t => `<tr><td style="font-family:var(--mono);font-size:12.5px;font-weight:700">${t.code}</td><td>${findModule(t.module).nom}</td><td>${U.esc(t.titre)}</td><td style="font-size:13px;color:var(--text-2)">${U.esc(t.grandeurs)}</td><td>${t.pilote ? '<span class="badge tag-3d">3D prêt</span>' : '<span class="badge b-gray">À développer</span>'}</td>
        ${GROUPES.map(g => `<td style="text-align:center"><label class="switch"><input type="checkbox" data-open="${t.code}|${g}" ${t.pilote && Store.isOpen(t.code, g) ? "checked" : ""} ${t.pilote ? "" : "disabled"}><span></span></label></td>`).join("")}</tr>`).join("")}
      </tbody></table></div></section>`).join("");
    main.querySelectorAll("[data-open]").forEach(c => c.onchange = () => {
      const [code, g] = c.dataset.open.split("|"); Store.setOpen(code, g, c.checked);
      U.toast(code + (c.checked ? " ouvert" : " fermé") + " pour le groupe " + g + ".", c.checked ? "success" : "info");
    });
  }

  /* ---------- Paramètres ---------- */
  function renderSettings() {
    main.innerHTML = `<div class="welcome"><div><h1>Paramètres</h1><p>Prototype : les données sont enregistrées dans le navigateur (localStorage).</p></div></div>
      <div class="grid-2"><section class="panel"><div class="panel-head"><h3>Comptes du prototype</h3></div><div class="panel-body"><table class="table"><tr><th>Rôle</th><th>Identifiant</th><th>Mot de passe</th></tr>${ACCOUNTS.map(a => `<tr><td>${a.role === "admin" ? "Enseignant / admin" : "Étudiant"}</td><td style="font-family:var(--mono)">${a.login}</td><td style="font-family:var(--mono)">${a.password}</td></tr>`).join("")}</table>
      <p style="font-size:13px;color:var(--text-2);margin-top:12px">Pour ajouter des comptes, modifiez <code>js/data.js</code> (tableau ACCOUNTS). La version serveur gérera l'import CSV et le hachage des mots de passe.</p></div></section>
      <section class="panel"><div class="panel-head"><h3>Données de test</h3></div><div class="panel-body"><p style="font-size:14px;color:var(--text-2);margin-bottom:16px">Efface toutes les séances, corrections et ouvertures enregistrées dans ce navigateur. Les comptes rendus de démonstration sont conservés.</p><button class="btn btn-danger" id="reset">Réinitialiser les données</button></div></section></div>`;
    $("#reset").onclick = () => { if (confirm("Effacer toutes les séances enregistrées dans ce navigateur ?")) { Store.resetAll(); render(); U.toast("Données réinitialisées.", "success"); } };
  }

  /* ---------- Modale ---------- */
  function openModal(html) {
    $("#modal").innerHTML = html; $("#overlay").classList.add("show");
    $("#modal").querySelectorAll("[data-close]").forEach(b => b.onclick = closeModal);
  }
  function closeModal() { $("#overlay").classList.remove("show"); }
  $("#overlay").addEventListener("click", e => { if (e.target.id === "overlay") closeModal(); });
  addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
  addEventListener("storage", () => render()); // mise à jour si un étudiant travaille dans un autre onglet

  render();
})();
