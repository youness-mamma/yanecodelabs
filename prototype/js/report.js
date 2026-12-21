/* Compte rendu imprimable (ouvert dans un nouvel onglet → Imprimer / PDF) */
(function () {
  const esc = s => U.esc(s);

  function analysisFor(s) {
    const def = (window.TP_DEFS || {})[s.tp];
    if (!def || !s.rows || !s.rows.length) return null;
    try { return def.analyze(s.rows, s.params || {}); } catch (e) { console.warn(e); return null; }
  }

  function chartImage(an) {
    if (!an) return "";
    const c = document.createElement("canvas");
    Plot.draw(c, an.plot, { width: 760, height: 360, dpr: 2 });
    return c.toDataURL("image/png");
  }

  function build(s, opts = {}) {
    const t = findTP(s.tp) || { titre: s.tp, objectifs: [] }, m = findModule(t.module) || { nom: "" };
    const def = (window.TP_DEFS || {})[s.tp];
    const an = analysisFor(s);
    const img = chartImage(an);
    const showRef = opts.admin || s.status === "corrige";
    const note = s.noteFinale ?? s.scoreAuto;
    const cols = def ? def.columns : [];
    const rowsHtml = (s.rows || []).map((r, i) => "<tr><td>" + (i + 1) + "</td>" + cols.map(c => "<td>" + (typeof r[c.key] === "number" ? U.fmt(r[c.key], c.digits ?? 2) : esc(r[c.key] ?? "—")) + "</td>").join("") + "</tr>").join("");
    const det = s.scoreDetail || {};
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Compte rendu ${esc(s.tp)} — ${esc(s.studentName)}</title>
<style>
 body{font-family:"Segoe UI",Arial,sans-serif;color:#15233a;margin:0;background:#eef2f7}
 .sheet{max-width:820px;margin:24px auto;background:#fff;padding:40px 46px;box-shadow:0 6px 30px rgba(0,0,0,.08)}
 header{display:flex;gap:16px;align-items:center;border-bottom:3px solid #0e3a66;padding-bottom:16px}
 header img{height:62px;width:auto}
 header .s{font-size:12px;color:#55657d}
 header .r{margin-left:auto;text-align:right;font-size:12px;color:#55657d}
 h1{font-size:22px;margin:22px 0 4px} .code{font-family:Consolas,monospace;color:#b07d00;font-weight:700;font-size:13px}
 h2{font-size:15px;margin:26px 0 10px;color:#0e3a66;text-transform:uppercase;letter-spacing:.05em;border-left:4px solid #13a8bb;padding-left:10px}
 table{width:100%;border-collapse:collapse;font-size:13px}
 th,td{border:1px solid #d6dde8;padding:6px 8px;text-align:center} th{background:#f1f5f9}
 .info td{text-align:left} .info td:nth-child(odd){background:#f8fafc;font-weight:600;width:22%}
 .res{display:grid;grid-template-columns:1fr 1fr;gap:8px} .res div{background:#f6f8fb;border-radius:8px;padding:8px 12px;font-size:13px;display:flex;justify-content:space-between}
 .score{display:flex;align-items:center;gap:24px;background:#0e3a66;color:#fff;border-radius:12px;padding:16px 22px}
 .score b{font-size:34px} .score small{color:#b8cbe2}
 .txt{white-space:pre-wrap;font-size:13.5px;line-height:1.6;background:#fafbfd;border:1px solid #e2e7ef;border-radius:8px;padding:10px 14px;min-height:30px}
 .bar{position:sticky;top:0;background:#0a2340;color:#fff;padding:10px;text-align:center}
 .bar button{background:#f2b31b;border:0;padding:9px 18px;border-radius:8px;font-weight:700;cursor:pointer;margin:0 4px}
 .demo{background:#fff5dc;color:#7a5600;padding:12px 14px;border-radius:8px;font-size:13px}
 @media print{.bar{display:none}body{background:#fff}.sheet{box-shadow:none;margin:0;max-width:none}}
</style></head><body>
<div class="bar"><button onclick="print()">Imprimer / Enregistrer en PDF</button><button onclick="close()">Fermer</button></div>
<div class="sheet">
<header><img src="${new URL(APP.logo, location.href).href}" alt=""><div><b>${esc(APP.ecole)}</b><div class="s">${esc(APP.universite)} · Cycle préparatoire · ${esc(APP.anneeUniv)}</div></div>
<div class="r">Laboratoire virtuel<br>Séance n° ${esc(s.id)}<br>Édité le ${new Date().toLocaleString("fr-FR")}</div></header>
<div class="code">${esc(s.tp)} · ${esc(m.nom)} · ${esc(s.niveau)}</div>
<h1>Compte rendu — ${esc(t.titre)}</h1>
<h2>Fiche de séance</h2>
<table class="info"><tr><td>Étudiant</td><td>${esc(s.studentName)}</td><td>CNE</td><td>${esc(s.cne || "—")}</td></tr>
<tr><td>Groupe / poste</td><td>${esc(s.groupe)} · ${esc(s.poste || "—")}</td><td>Binôme</td><td>${esc(s.binome || "—")}</td></tr>
<tr><td>Date déclarée</td><td>${U.dateFr(s.date)} à ${esc(s.heure)}</td><td>Démarrage réel</td><td>${U.dateTimeFr(s.createdAt)}</td></tr>
<tr><td>Remis le</td><td>${U.dateTimeFr(s.submittedAt)}</td><td>Temps passé</td><td>${U.duree(s.timeSpent)}</td></tr></table>
${s.demo ? '<p class="demo" style="margin-top:16px">Compte rendu de démonstration : les mesures détaillées ne sont disponibles que pour les séances réalisées dans le prototype.</p>' : ""}
${(s.rows || []).length ? `<h2>Tableau de mesures (${s.rows.length})</h2><table><tr><th>#</th>${cols.map(c => "<th>" + esc(c.label) + (c.unit ? " (" + esc(c.unit) + ")" : "") + "</th>").join("")}</tr>${rowsHtml}</table>` : ""}
${img ? `<h2>Exploitation graphique</h2><img src="${img}" style="width:100%;border:1px solid #e2e7ef;border-radius:8px">` : ""}
${an ? `<h2>Résultats</h2><div class="res">${an.computed.map(c => `<div><span>${esc(c.label)}</span><b>${U.fmt(c.value, c.digits ?? 3)} ${esc(c.unit || "")}</b></div>`).join("")}
${s.result != null ? `<div><span>Valeur proposée par l'étudiant (${esc(an.expected.label)})</span><b>${U.fmt(s.result, an.expected.digits ?? 3)} ${esc(an.expected.unit)}</b></div>` : ""}
${showRef ? `<div><span>Valeur de référence (paramètres de la séance)</span><b>${U.fmt(an.expected.value, an.expected.digits ?? 3)} ${esc(an.expected.unit)}</b></div>` : ""}</div>` : ""}
${def && def.questions ? `<h2>Questions</h2>${def.questions.map(q => `<p style="font-weight:600;font-size:13.5px;margin:12px 0 6px">${esc(q.label)}</p><div class="txt">${esc((s.answers || {})[q.id] || "—")}</div>`).join("")}` : ""}
<h2>Conclusion</h2><div class="txt">${esc(s.conclusion || "—")}</div>
${note != null && s.status !== "en_cours" ? `<h2>Évaluation</h2><div class="score"><div><small>Note ${s.status === "corrige" ? "finale" : "automatique (provisoire)"}</small><br><b>${U.fmt(note, 1)} / 20</b></div>
<div style="font-size:13px;line-height:1.7">${det.mesures != null ? `Démarche et mesures : ${U.fmt(det.mesures, 1)} / 6<br>Résultat : ${U.fmt(det.resultat, 1)} / 8<br>Questions et conclusion : ${U.fmt(det.redaction, 1)} / 6` : ""}</div></div>
${s.comment ? `<p style="margin-top:12px;font-size:13.5px"><b>Appréciation de l'enseignant :</b> ${esc(s.comment)}</p>` : ""}` : ""}
</div></body></html>`;
  }

  function open(s, opts) {
    if (!s) return;
    const w = window.open("", "_blank");
    if (!w) { U.toast("Autorisez l'ouverture des fenêtres pour afficher le compte rendu.", "warn"); return; }
    w.document.open(); w.document.write(build(s, opts)); w.document.close();
  }
  window.Report = { open, build, analysisFor };
})();
