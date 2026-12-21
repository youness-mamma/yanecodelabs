/* Espace étudiant : niveau → module → TP → fiche de séance → simulation */
(function () {
  const me = Store.require("etudiant");
  const $ = s => document.querySelector(s);
  const view = $("#view");
  const st = { step: "level", niveau: null, module: null, tp: null };

  $("#uAvatar").textContent = U.initials(me.nom);
  $("#uName").textContent = me.nom;
  $("#uRole").textContent = "Étudiant · " + me.niveau + " · " + me.groupe;
  $("#hello").textContent = "Bonjour " + me.nom.split(" ")[0] + " 👋";
  $("#chips").innerHTML = '<span class="badge b-navy">' + me.niveau + "</span>" +
    '<span class="badge b-cyan">Groupe ' + me.groupe + "</span>" +
    '<span class="badge b-gray">CNE ' + me.cne + "</span>" +
    '<span class="badge b-gray">' + APP.anneeUniv + "</span>";
  $("#logout").onclick = () => Store.logout();

  const mySessions = () => Store.sessions().filter(s => s.user === me.login);
  const sessionFor = code => mySessions().filter(s => s.tp === code).sort((a, b) => b.createdAt - a.createdAt)[0];
  const tpStatus = code => {
    const s = sessionFor(code); if (s) return s.status;
    const t = findTP(code); if (!t.pilote) return "bientot";
    return Store.isOpen(code, me.groupe) ? "a_faire" : "ferme";
  };

  /* ---------- Stepper ---------- */
  const order = ["level", "module", "tp", "fiche", "lab"];
  function renderStepper() {
    const cur = order.indexOf(st.step);
    document.querySelectorAll(".step").forEach(b => {
      const i = order.indexOf(b.dataset.step);
      b.classList.toggle("active", i === cur);
      b.classList.toggle("done", i < cur);
      b.querySelector(".num").textContent = i < cur ? "✓" : i + 1;
    });
  }
  document.querySelectorAll(".step").forEach(b => b.addEventListener("click", () => {
    if (b.classList.contains("done")) go(b.dataset.step);
  }));

  function go(step) { st.step = step; renderStepper(); render(); window.scrollTo({ top: 0, behavior: "smooth" }); }

  /* ---------- Vues ---------- */
  function render() {
    if (st.step === "level") return renderLevels();
    if (st.step === "module") return renderModules();
    if (st.step === "tp") return renderTPs();
    if (st.step === "fiche") return renderFiche();
  }

  function renderLevels() {
    view.innerHTML = '<div class="section-title"><h2>1. Choisissez votre niveau</h2><p>Votre niveau d\'inscription est présélectionné.</p></div><div class="grid-2">' +
      LEVELS.map(l => {
        const mods = MODULES.filter(m => m.niveau === l.id);
        return '<button class="level-card ' + l.id.toLowerCase() + '" data-l="' + l.id + '"><span class="deco"></span>' +
          (l.id === me.niveau ? '<span class="badge tag-3d mine">Votre niveau</span>' : "") +
          '<div class="big">' + l.id + '</div><div><div class="lbl">' + l.nom + '</div><div class="mods">' + mods.map(m => m.nom).join(" · ") + "</div></div></button>";
      }).join("") + "</div>";
    view.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { st.niveau = b.dataset.l; go("module"); });
  }

  function renderModules() {
    const mods = MODULES.filter(m => m.niveau === st.niveau);
    view.innerHTML = '<div class="section-title"><h2>2. Choisissez le module — ' + st.niveau + '</h2><p>' + mods.length + ' modules</p></div><div class="grid-4">' +
      mods.map(m => {
        const tps = CATALOGUE.filter(t => t.module === m.id);
        const done = tps.filter(t => ["rendu", "corrige"].includes(tpStatus(t.code))).length;
        const n3d = tps.filter(t => t.pilote).length;
        return '<button class="module-card" style="--mc:' + m.couleur + '" data-m="' + m.id + '">' +
          '<div class="ic">' + ICONS[m.icon] + "</div><div><h3>" + m.nom + '</h3><div class="meta">' + tps.length + " TP · " +
          (n3d ? n3d + " en 3D disponible" + (n3d > 1 ? "s" : "") : "simulations en préparation") + '</div></div>' +
          '<div><div class="meta" style="margin-bottom:6px">' + done + " / " + tps.length + ' rendus</div><div class="progress"><i style="width:' + (done / tps.length * 100) + '%"></i></div></div></button>';
      }).join("") + "</div>";
    view.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { st.module = b.dataset.m; go("tp"); });
  }

  function renderTPs() {
    const m = findModule(st.module);
    const tps = CATALOGUE.filter(t => t.module === m.id);
    view.innerHTML = '<div class="section-title"><h2>3. Choisissez la manipulation — ' + m.nom + '</h2><p>Les TP marqués 3D sont disponibles dans ce prototype.</p></div><div class="tp-list">' +
      tps.map(t => {
        const s = tpStatus(t.code), sess = sessionFor(t.code);
        const avail = ["a_faire", "en_cours"].includes(s) || (sess && ["rendu", "corrige"].includes(s));
        let right = U.statusBadge(s);
        if (s === "a_faire") right += '<button class="btn btn-accent btn-sm">Commencer</button>';
        if (s === "en_cours") right += '<button class="btn btn-primary btn-sm">Reprendre</button>';
        if (s === "rendu" || s === "corrige") right += '<span class="badge b-navy">' + U.fmt(sess.noteFinale ?? sess.scoreAuto, 1) + ' / 20</span><button class="btn btn-ghost btn-sm" data-rep="' + sess.id + '">Compte rendu</button>';
        return '<div class="tp-row ' + (avail ? "available" : "locked") + '" data-tp="' + t.code + '" data-s="' + s + '">' +
          '<span class="code">' + t.code + '</span><div><h4>' + U.esc(t.titre) + '</h4><div class="meta">' +
          "<span>⏱ " + t.duree + " min</span><span>📏 " + U.esc(t.grandeurs) + "</span>" +
          (t.pilote ? '<span class="badge tag-3d">3D interactif</span>' : "") + "</div></div>" +
          '<div class="right">' + right + "</div></div>";
      }).join("") + "</div>";
    view.querySelectorAll("[data-rep]").forEach(b => b.onclick = e => { e.stopPropagation(); Report.open(Store.session(b.dataset.rep)); });
    view.querySelectorAll(".tp-row.available").forEach(r => r.onclick = () => {
      const s = r.dataset.s;
      if (s === "en_cours") { location.href = "labo.html?s=" + sessionFor(r.dataset.tp).id; return; }
      if (s === "rendu" || s === "corrige") { Report.open(sessionFor(r.dataset.tp)); return; }
      st.tp = r.dataset.tp; go("fiche");
    });
    view.querySelectorAll(".tp-row.locked").forEach(r => r.onclick = () => U.toast(r.dataset.s === "ferme" ? "Ce TP n'est pas encore ouvert pour votre groupe." : "Simulation en cours de développement (lot 2 / lot 3).", "warn"));
  }

  function renderFiche() {
    const t = findTP(st.tp), m = findModule(t.module);
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const hh = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    view.innerHTML = '<div class="section-title"><h2>4. Fiche de séance</h2><p>Renseignez les informations de votre manipulation.</p></div>' +
      '<div class="fiche"><form class="panel" id="ficheForm"><div class="panel-head"><h3>Informations de la séance</h3><span class="badge b-cyan">Étape obligatoire</span></div><div class="panel-body"><div class="form-grid">' +
      '<div class="field"><label for="fDate">Date de la manipulation</label><input class="input" type="date" id="fDate" value="' + today + '" required></div>' +
      '<div class="field"><label for="fHeure">Heure de début</label><input class="input" type="time" id="fHeure" value="' + hh + '" required></div>' +
      '<div class="field"><label for="fGroupe">Groupe de TP</label><select class="input" id="fGroupe">' + GROUPES.map(g => '<option' + (g === me.groupe ? " selected" : "") + ">" + g + "</option>").join("") + "</select></div>" +
      '<div class="field"><label for="fPoste">N° de poste</label><select class="input" id="fPoste">' + Array.from({ length: 12 }, (_, i) => "<option>P" + (i + 1) + "</option>").join("") + "</select></div>" +
      '<div class="field full"><label for="fBinome">Binôme (facultatif)</label><input class="input" id="fBinome" placeholder="Nom et prénom du binôme"></div>' +
      '<div class="field full"><label for="fObs">Observation préalable (facultatif)</label><textarea class="input" id="fObs" placeholder="Ex. : préparation faite à partir du polycopié, questions à poser…"></textarea></div>' +
      '<label class="check full"><input type="checkbox" id="fRead">J\'ai lu le polycopié du TP et je connais les consignes de sécurité.</label>' +
      '</div><div class="note-box" style="margin-top:18px"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg><span>L\'heure exacte de démarrage est enregistrée automatiquement par la plateforme, en plus de la date déclarée. Vos paramètres expérimentaux sont propres à votre séance.</span></div>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:20px"><button type="button" class="btn btn-ghost" id="back">Retour</button><button class="btn btn-accent" type="submit">Lancer la simulation<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div></form>' +
      '<aside class="panel tp-summary"><div class="head"><div class="code">' + t.code + " · " + m.nom + "</div><h3>" + U.esc(t.titre) + '</h3></div><div class="panel-body">' +
      '<dl class="kv"><dt>Niveau</dt><dd>' + m.niveau + "</dd><dt>Durée estimée</dt><dd>" + t.duree + " min</dd><dt>Grandeurs</dt><dd>" + U.esc(t.grandeurs) + "</dd><dt>Format</dt><dd>Simulation 3D + visite guidée</dd></dl>" +
      '<div class="sub-lbl" style="margin-top:18px">Objectifs</div><ul>' + (t.objectifs || []).map(o => "<li>" + U.esc(o) + "</li>").join("") + "</ul></div></aside></div>";
    $("#back").onclick = () => go("tp");
    $("#ficheForm").onsubmit = e => {
      e.preventDefault();
      if (!$("#fRead").checked) { U.toast("Cochez la case de lecture du polycopié pour continuer.", "warn"); $("#fRead").parentElement.classList.add("tour-glow"); return; }
      const s = {
        id: "s" + U.uid(), user: me.login, studentName: me.nom, cne: me.cne, niveau: m.niveau, groupe: $("#fGroupe").value,
        module: m.id, tp: t.code, date: $("#fDate").value, heure: $("#fHeure").value, poste: $("#fPoste").value,
        binome: $("#fBinome").value.trim(), observation: $("#fObs").value.trim(), createdAt: Date.now(),
        status: "en_cours", rows: [], tourDone: false, timeSpent: 0
      };
      Store.saveSession(s);
      st.step = "lab"; renderStepper();
      U.toast("Séance enregistrée. Ouverture du laboratoire…", "success");
      setTimeout(() => location.href = "labo.html?s=" + s.id, 500);
    };
  }

  /* ---------- Historique ---------- */
  function renderHistory() {
    const list = mySessions().sort((a, b) => b.createdAt - a.createdAt);
    $("#histCount").textContent = list.length + " séance" + (list.length > 1 ? "s" : "");
    if (!list.length) { $("#history").innerHTML = '<div class="empty">Aucune séance pour l\'instant. Votre premier TP apparaîtra ici.</div>'; return; }
    $("#history").innerHTML = '<table class="table"><thead><tr><th>TP</th><th>Date déclarée</th><th>Démarrée le</th><th>Mesures</th><th>Statut</th><th class="num">Note</th><th></th></tr></thead><tbody>' +
      list.map(s => {
        const t = findTP(s.tp);
        return "<tr><td><b>" + s.tp + '</b><div style="font-size:12.5px;color:var(--text-2)">' + U.esc(t ? t.titre : "") + "</div></td><td>" + U.dateFr(s.date) + " · " + s.heure + "</td><td>" + U.dateTimeFr(s.createdAt) + "</td><td>" + (s.rows || []).length + "</td><td>" + U.statusBadge(s.status) + '</td><td class="num">' + (s.status === "en_cours" ? "—" : U.fmt(s.noteFinale ?? s.scoreAuto, 1)) + "</td><td>" +
          (s.status === "en_cours" ? '<a class="btn btn-primary btn-xs" href="labo.html?s=' + s.id + '">Reprendre</a>' : '<button class="btn btn-ghost btn-xs" data-r="' + s.id + '">Compte rendu</button>') + "</td></tr>";
      }).join("") + "</tbody></table>";
    document.querySelectorAll("[data-r]").forEach(b => b.onclick = () => Report.open(Store.session(b.dataset.r)));
  }

  // Démarrage : niveau présélectionné, on ouvre directement les modules
  st.niveau = me.niveau;
  const hash = location.hash.slice(1);
  if (hash && findTP(hash)) { st.niveau = findTP(hash).code.slice(0, 3); st.module = findTP(hash).module; go("tp"); }
  else go("level");
  renderHistory();
})();
