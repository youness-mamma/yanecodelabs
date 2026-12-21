---
name: yanecode-tp3d
description: Crée un nouveau TP 3D animé (scène Three.js, visite guidée, mesures, exploitation, notation) pour le Laboratoire Virtuel ENSA Safi et régénère le .zip. Déclencher sur « YaneCodeTP3D ».
---

# YaneCodeTP3D — Ajouter un TP 3D au Laboratoire Virtuel ENSA Safi

Cette skill produit un TP **au même format** que les 4 TP pilotes du prototype (pendule, dosage pH-métrique, résonance RLC, Snell-Descartes) : montage 3D réaliste sur une paillasse, visite guidée animée (caméra + surbrillance + étiquettes), réglages, instruments en direct, consignes auto-cochées, tableau de mesures, exploitation graphique, questions, note automatique et compte rendu imprimable.

Le livrable final est **le dossier complet régénéré en .zip** (`Laboratoire-Virtuel-ENSA-Safi-prototype.zip`), envoyé avec SendUserFile, avec un court message indiquant où trouver le nouveau TP (niveau › module › code).

Langue : tout le contenu visible par l'étudiant est en **français**, avec les virgules décimales (`toFixed(n).replace(".", ",")`).

---

## 0. Point de départ : le projet de base

Le moteur n'est PAS dans cette skill : il est dans le projet `Laboratoire-Virtuel-ENSA-Safi`.

1. Chercher le projet dans cet ordre : dossier `Laboratoire-Virtuel-ENSA-Safi/` dans le répertoire de travail → fichier `Laboratoire-Virtuel-ENSA-Safi-prototype.zip` joint par l'utilisateur (le décompresser dans un dossier neuf).
2. S'il est introuvable, **demander à l'utilisateur de joindre le .zip** du prototype. Ne jamais reconstruire le moteur de mémoire.
3. Lire avant d'écrire : `js/lab-engine.js` (contrat et boîte à outils `H`), `js/data.js` (catalogue), et le TP existant le plus proche dans `js/tps/` (mécanique → `pendule.js`, chimie → `dosage.js`, électricité → `rlc.js`, optique → `snell.js`).

Structure du projet :
```
index.html  etudiant.html  labo.html  admin.html
css/style.css
js/data.js        comptes, catalogue des 32 TP (champ pilote:true = TP 3D actif)
js/store.js       stockage local, auth simulée
js/lab-engine.js  moteur commun (ne pas modifier sauf bug)
js/plot.js        graphes   js/report.js  compte rendu
js/tps/*.js       UN fichier par TP
assets/logo-ensa-safi.png   vendor/three.min.js (r149) + OrbitControls.js
```

## 1. Cadrer le TP (avant de coder)

À partir de la demande (code du catalogue, ex. `CP1-MP-04`, ou titre), fixer et écrire en 5 lignes :
- **Code + titre** exacts du catalogue (`js/data.js`). Si le TP n'y est pas, l'ajouter dans le bon module.
- **Modèle physique** : équations utilisées par la simulation (ex. `T = 2π√(m/k)`, loi de Beer-Lambert…).
- **Paramètres cachés tirés par séance** (ce que l'étudiant doit retrouver : g, k, Ca, n, η…), avec une plage réaliste.
- **Grandeurs mesurées** (colonnes du tableau) et **résultat final** (valeur attendue + tolérance).
- **Matériel 3D** : 4 à 7 appareils réels du TP en salle.

Si le code/titre est ambigu, demander une seule précision ; sinon avancer.

## 2. Le contrat d'un TP (`window.TP_DEFS[code]`)

Fichier `js/tps/<nom>.js`, enveloppé dans une IIFE, terminé par `window.TP_DEFS[TP.code] = TP;`.

| Champ | Rôle |
| --- | --- |
| `code` | ex. `"CP1-MP-04"` (identique au catalogue) |
| `room` | optionnel `{ w, d }` taille de la paillasse (défaut 3.4 × 1.5 m) |
| `camera` | `{ pos:[x,y,z], target:[x,y,z] }` vue initiale |
| `paramLabels` | `{ cle: [libellé, unité, facteur d'affichage, décimales] }` affichés à l'admin |
| `params(rng)` | renvoie les paramètres cachés ; utiliser **uniquement `rng()`** (reproductible par séance) |
| `controls` | réglages : `{id,label,type:"range",min,max,step,value,format(v,ctx),minLbl,maxLbl,disabled(ctx),lockMsg}` ou `{id,label,type:"seg",value,options:[{v,l}]}` → valeur dans `ctx.ctrl[id]` |
| `actions` | boutons : `{id,label (texte ou fn(ctx)),cls:"btn-primary"/"btn-ghost"/"btn-accent",full:true,disabled(ctx)}` |
| `build(ctx)` | construit la scène, initialise `ctx.state`, enregistre les objets |
| `onControl(ctx,id,v)` | réaction à un réglage (mettre `ctx.state.touched = true`) |
| `onAction(ctx,id)` | réaction à un bouton |
| `update(ctx,dt)` | appelé à chaque image : physique + animation + écrans |
| `instruments(ctx)` | `[{l,v,u,hl,wide}]` panneau « Instruments » ; `hl:true` = valeur à relever (jaune) ; `wide:true` = pleine largeur |
| `steps` | `[{t:"html", done:(ctx,rows)=>bool}]` ; la DERNIÈRE étape (« Passez à l'exploitation… ») n'a pas de `done` |
| `minRows` | nombre minimal de mesures avant l'exploitation |
| `columns` | `[{key,label,unit,digits}]` colonnes du tableau |
| `record(ctx,rows)` | renvoie `{row:{…}, msg?}` ou `{error:"…"}` |
| `analyze(rows,params)` | exploitation (voir §5) |
| `questions` | `[{id,label,ph?}]` 3 questions numérotées « 1. … » |
| `tour` | visite guidée (voir §4) |

`ctx` fourni par le moteur : `THREE, H, E, scene, camera, controls, session, params, objects, state, ctrl, time, toast(msg,type,ms), addLabel(key,texte,obj,[dx,dy,dz]), reg(key,obj,label?,[dx,dy,dz]), syncControls()`.
`E` : `gauss()`, `noise(sigma)`, `round(x,pas)`.

## 3. Construire la scène 3D (`build`)

Unités : **mètres**. Le plateau de la paillasse est à `H.TY = 0.93`. Garder le montage dans x ∈ [-1.6, 1.6], z ∈ [-0.7, 0.7]. Le mur est en z = -2.6 (on peut y accrocher un schéma, comme dans `rlc.js`).

Boîte à outils `H` (matériaux puis formes) :
- Matériaux : `H.std(color,o)`, `H.metal(color,rough)`, `H.plastic(color,rough)`, `H.glass(color,opacity)`, `H.basic(color)`.
- Formes (positionnées x,y,z, ombres activées) : `H.box(w,h,d,mat,x,y,z)`, `H.cyl(rTop,rBot,h,mat,x,y,z,seg,open)`, `H.sphere(r,mat,x,y,z)`, `H.tube([[x,y,z],…],r,mat)` (câbles, tuyaux), `H.knob(r,h,mat)` (bouton rotatif, axe Z).
- `H.rbox(w,h,d,r,mat)` : boîtier à coins arrondis **dans le plan XY, épaisseur selon Z** (face avant vers +Z). Pour un objet posé à plat : `rotation.x = -Math.PI/2`.
- Écran dynamique : `const s = H.screen(w,h,pw,ph,(g,W,Hh,...args)=>H.lcd(g,W,Hh,[{t:"12,34 V",size:.5,y:.45},{t:"AUTO",size:.2,y:.85,align:"left"}]))` puis `s.redraw(...args)`. Ne redessiner que si le texte change : `if (key !== s.last) { s.last = key; s.redraw(...) }`.
- Texte imprimé : `H.text("pH-MÈTRE",w,h,{color,bg,size})` ; texture dessinée (graduations, cadrans, plaques) : `H.tex(pw,ph,(g,w,h)=>{…})`.

Règles de qualité (issues des corrections du prototype) :
1. **Appareils réalistes** : boîtier + face avant + écran + boutons + inscription + câbles (`H.tube`) reliant les appareils. Couleurs sobres, une couleur d'accent par appareil.
2. **Face avant inclinée** : mettre boîtier, écran, texte et boutons dans **un même `THREE.Group`** puis incliner le groupe (sinon l'écran « flotte » devant le boîtier).
3. **Enregistrer chaque appareil** : `ctx.reg("cle", objet, "Nom affiché", [dx,dy,dz])`. La clé sert à `focus` dans la visite ; le décalage place l'étiquette au-dessus de l'objet. Pour ancrer l'étiquette sur un sous-objet : `ctx.objects.cle = groupe; ctx.addLabel("cle","Nom",sousObjet,[…])`.
4. **Étiquettes sans chevauchement** : décaler latéralement les étiquettes d'objets proches (x de ±0.1 à ±0.15).
5. **Faisceaux lumineux** sur fond clair : `MeshBasicMaterial` rouge opaque (pas d'`AdditiveBlending`, invisible sur fond clair) + halo transparent.
6. **Animation** dans `update` : intégrer la physique avec des sous-pas (RK2, 10 sous-pas par image) ; mouvements « à la main » (écarter, verser) par interpolation vers une cible (`state.target`, `state.anim`).
7. **Mesures réalistes** : bruit `ctx.E.noise(σ)` de l'ordre de la résolution de l'appareil, arrondi à la résolution, appareils avec temps de réponse (ex. pH qui se stabilise).
8. Mémoriser dans `ctx.state` des drapeaux pour les consignes : `touched`, `everOn`, `everMeasured`, `sawX`…

## 4. La visite guidée (`tour`)

9 à 11 étapes, toujours dans cet ordre :
1. **Bienvenue** : objectif + relation physique dans `<span class='val'>…</span>`, caméra large.
2. à 6. **Un appareil par étape** : `focus:"cle"` (surbrillance dorée + étiquette jaune) + `cam:[[pos],[cible]]` rapprochée sur l'appareil, texte = rôle + valeur clé (calibre, résolution, plage).
7. **Onglet Réglages** : `{panel:"#tab-ctrl", tab:"ctrl"}`.
8. **Instruments en direct** : `{panel:"#instrPanel"}`.
9. **Valeurs à mesurer** : `{panel:"#tab-meas", tab:"meas"}` (grandeurs, nombre minimal de points, plages).
10. **À vous de jouer** : retour caméra initiale + `tab:"steps"`.

Champs : `{title, text (HTML avec <b> et <span class='val'>), focus, cam, dur, tab, panel, onShow(ctx)}`. `onShow` sert à allumer un appareil pour la démonstration (et à le remettre dans l'état initial à la dernière étape). Pour viser une caméra : placer la caméra à 0,3–0,6 m de l'objet, légèrement au-dessus, cible = centre de l'objet.

## 5. Mesures, exploitation, notation

**`record`** : refuser avec un message clair si la mesure n'est pas possible (appareil éteint, valeur non stable, écoulement en cours, doublon). Arrondir à la résolution et ajouter le bruit.

**`analyze(rows, params)`** renvoie :
```js
{
  plot: { xLabel, yLabel, zeroX, zeroY, xmin, xmax, ymin, ymax, legendLeft,
          series:[{name, points:[[x,y]…], color, join}],
          lines:[{a, b, color, label, dash}],          // droites y = a·x + b
          curves:[{name, points, color, width, dash}],
          vlines:[{x, label, color, row}] },
  computed: [{label, value, unit, digits}],          // résultats intermédiaires (pente, r², Véq…)
  expected: { label, value: params.X, unit, digits, tol: 0.02, data: valeurTiréeDesMesures },
  note: "phrase d'aide à l'exploitation"
}
```
Utiliser `Plot.linreg(points)` → `{a,b,r2,n}` pour les régressions. **Ne jamais afficher la valeur finale à l'étudiant dans `computed`** : il doit la calculer (ex. donner la pente, pas g).

Note automatique (calculée par le moteur, rien à coder) : démarche et mesures /6 (consignes cochées × mesures/minRows), résultat /8 (écart relatif à `expected.value` ≤ `tol`, ou à `expected.data`), questions et conclusion /6.

## 6. Intégration

1. Créer `js/tps/<nom>.js`.
2. Ajouter `<script src="js/tps/<nom>.js"></script>` dans **`labo.html` (après `lab-engine.js`)**, `etudiant.html` et `admin.html` (après les autres TP).
3. Dans `js/data.js`, sur la ligne du catalogue : `pilote: true` + `objectifs: [3 à 4 phrases]`.
4. Mettre à jour le tableau des TP de `LISEZ-MOI.md`.

## 7. Tester (obligatoire avant livraison)

1. `node --check` sur chaque fichier JS modifié.
2. Lancer `python3 -m http.server 8765` dans le dossier du projet, puis un script Playwright (Chromium déjà installé ; ne pas lancer `playwright install`) avec `args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]`, viewport 1440×860 :
   - connexion `student001` / `stud99@` via `[data-fill=etudiant]` puis `button[type=submit]` ;
   - créer une séance directement : `Store.saveSession({id, user:"student001", studentName:"Yassine El Amrani", cne:"R130245871", niveau:"CP1", groupe:"G2", module:"MP", tp:CODE, date:"2026-10-12", heure:"10:00", poste:"P1", createdAt:Date.now(), status:"en_cours", rows:[], tourDone:false, timeSpent:0})` puis ouvrir `labo.html?s=<id>` ;
   - capturer : la scène initiale, 3 étapes de la visite (cliquer `#tourNext`, attendre ~2 s le vol de caméra), la scène après manipulation ;
   - piloter la manipulation en JS via `TP_DEFS[CODE].onAction(LabEngine.ctx, id)`, `ctx.ctrl[id] = v; TP_DEFS[CODE].onControl(ctx,id)`, `TP_DEFS[CODE].update(ctx, 0.02)` en boucle, puis `document.querySelector("#btnRecord").click()` jusqu'à `minRows` ;
   - `#btnAnalyse` → vérifier que `analyze` donne `expected.data` à moins de `tol` de `expected.value` ; remplir `#anResult`, les `[data-q]`, `#anConcl`, accepter la boîte de confirmation, `#anSubmit` → note affichée ;
   - collecter `pageerror` : **zéro erreur exigée**.
3. **Regarder les captures** (outil Read) : appareils lisibles, étiquettes sans chevauchement, écrans lisibles, caméra de chaque étape de visite bien cadrée. Corriger puis recapturer.

## 8. Livrer

1. Arrêter le serveur, puis depuis le dossier parent : `zip -rq Laboratoire-Virtuel-ENSA-Safi-prototype.zip Laboratoire-Virtuel-ENSA-Safi`.
2. Envoyer le .zip avec SendUserFile (`display: "attach"`).
3. Réponse courte en français : le TP ajouté, où le trouver (CP? › module › code), ce que l'étudiant mesure, la valeur qu'il détermine, et une limite éventuelle.

## Squelette de départ

```js
/* ==========================================================================
   CODE — Titre du TP
   ========================================================================== */
(function () {
  window.TP_DEFS = window.TP_DEFS || {};
  const fr = (x, d) => x.toFixed(d).replace(".", ",");

  const TP = {
    code: "CODE",
    camera: { pos: [0.9, 1.6, 1.4], target: [0, 1.1, 0] },
    paramLabels: { k: ["Raideur du ressort k", "N/m", 1, 2] },
    params(rng) { return { k: +(18 + rng() * 6).toFixed(2) }; },

    controls: [
      { id: "m", label: "Masse suspendue", type: "seg", value: 100, options: [{ v: 50, l: "50 g" }, { v: 100, l: "100 g" }, { v: 200, l: "200 g" }], disabled: c => c.state.running }
    ],
    actions: [
      { id: "go", label: c => c.state.running ? "Arrêter" : "Lancer", cls: "btn-primary full" }
    ],

    build(ctx) {
      const { H, scene, THREE } = ctx, TY = H.TY, st = ctx.state;
      Object.assign(st, { running: false, t: 0 });
      // appareil : groupe + boîtier + écran + texte, puis ctx.reg(...)
      const dev = new THREE.Group(); dev.position.set(0.4, TY, 0.1); scene.add(dev);
      const body = H.rbox(0.2, 0.12, 0.1, 0.012, H.plastic(0x2d3e52)); body.position.y = 0.06; dev.add(body);
      st.scr = H.screen(0.15, 0.05, 480, 160, (g, w, h, t) => H.lcd(g, w, h, [{ t, size: 0.5 }]));
      st.scr.mesh.position.set(0, 0.07, 0.051); dev.add(st.scr.mesh);
      ctx.reg("appareil", dev, "Nom de l'appareil", [0, 0.16, 0]);
    },
    onControl(ctx) { ctx.state.touched = true; },
    onAction(ctx, id) { if (id === "go") { ctx.state.running = !ctx.state.running; ctx.state.everRun = true; } },
    update(ctx, dt) {
      const st = ctx.state;
      if (st.running) st.t += dt; // physique ici (sous-pas)
      const txt = fr(st.t, 3) + " s";
      if (txt !== st.scr.last) { st.scr.last = txt; st.scr.redraw(txt); }
    },
    instruments(ctx) { return [{ l: "Chronomètre", v: fr(ctx.state.t, 3), u: "s", hl: true }, { l: "Masse", v: String(ctx.ctrl.m), u: "g" }]; },

    steps: [
      { t: "Choisissez une <b>masse</b> dans l'onglet Réglages.", done: c => !!c.state.touched },
      { t: "Lancez la mesure.", done: c => !!c.state.everRun },
      { t: "Enregistrez <b>au moins 5 mesures</b>.", done: (c, r) => r.length >= 5 },
      { t: "Passez à l'<b>exploitation</b>." }
    ],
    minRows: 5,
    columns: [{ key: "m", label: "m", unit: "g", digits: 0 }, { key: "T", label: "T", unit: "s", digits: 3 }],
    record(ctx, rows) {
      if (ctx.state.running) return { error: "Arrêtez d'abord la mesure." };
      return { row: { m: ctx.ctrl.m, T: +(ctx.state.t + ctx.E.noise(0.002)).toFixed(3) } };
    },
    analyze(rows, params) {
      const pts = rows.map(r => [r.m / 1000, r.T * r.T]), fit = Plot.linreg(pts);
      return {
        plot: { xLabel: "m (kg)", yLabel: "T² (s²)", zeroX: true, zeroY: true, series: [{ name: "Mesures", points: pts }], lines: fit ? [{ a: fit.a, b: fit.b, label: "Régression" }] : [] },
        computed: fit ? [{ label: "Pente a", value: fit.a, unit: "s²/kg", digits: 4 }, { label: "r²", value: fit.r2, digits: 5 }] : [],
        expected: { label: "k = 4π² / a", value: params.k, unit: "N/m", digits: 2, tol: 0.03, data: fit ? 4 * Math.PI * Math.PI / fit.a : null },
        note: "Calculez k à partir de la pente."
      };
    },
    questions: [
      { id: "q1", label: "1. …" }, { id: "q2", label: "2. …" }, { id: "q3", label: "3. …" }
    ],
    tour: [
      { title: "Bienvenue au TP …", text: "Objectif : … <span class='val'>T = 2π√(m/k)</span>.", cam: [[1.1, 1.7, 1.6], [0, 1.1, 0]] },
      { title: "L'appareil", text: "Rôle, résolution <span class='val'>1 ms</span>.", focus: "appareil", cam: [[0.7, 1.3, 0.6], [0.4, 1.0, 0.1]] },
      { title: "Onglet Réglages", text: "…", panel: "#tab-ctrl", tab: "ctrl" },
      { title: "Instruments en direct", text: "…", panel: "#instrPanel" },
      { title: "Valeurs à mesurer", text: "…", panel: "#tab-meas", tab: "meas" },
      { title: "À vous de jouer !", text: "Les consignes se cochent automatiquement.", cam: [[0.9, 1.6, 1.4], [0, 1.1, 0]], tab: "steps" }
    ]
  };
  window.TP_DEFS[TP.code] = TP;
})();
```
