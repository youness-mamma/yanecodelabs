/* ==========================================================================
   CP2-OG-01 — Lois de Snell-Descartes et réflexion totale
   ========================================================================== */
(function () {
  window.TP_DEFS = window.TP_DEFS || {};
  const D = Math.PI / 180, RD = 0.2, RL = 0.27;   // rayon du disque, distance du laser
  const fr = (x, d) => x.toFixed(d).replace(".", ",");

  function optics(i, mode, n) {
    const si = Math.sin(i * D), ci = Math.cos(i * D);
    const n1 = mode === "A" ? 1 : n, n2 = mode === "A" ? n : 1;
    const sr = n1 * si / n2;
    if (sr >= 1) return { tir: true, R: 1 };
    const r = Math.asin(sr), cr = Math.cos(r);
    const Rs = Math.pow((n1 * ci - n2 * cr) / (n1 * ci + n2 * cr), 2), Rp = Math.pow((n1 * cr - n2 * ci) / (n1 * cr + n2 * ci), 2);
    return { tir: false, r: r / D, R: (Rs + Rp) / 2 };
  }

  const TP = {
    code: "CP2-OG-01",
    room: { w: 3.4 },
    camera: { pos: [0.32, 1.48, 0.5], target: [0, 0.96, 0.0] },
    paramLabels: { n: ["Indice du plexiglas n", "", 1, 4], lambda: ["Angle limite λ = arcsin(1/n)", "°", 1, 2] },
    params(rng) { const n = +(1.47 + rng() * 0.05).toFixed(4); return { n, lambda: +(Math.asin(1 / n) / D).toFixed(2) }; },
    controls: [
      { id: "mode", label: "Sens de propagation de la lumière", type: "seg", value: "A", options: [{ v: "A", l: "Air → plexiglas" }, { v: "B", l: "Plexiglas → air" }] },
      { id: "i", label: "Angle d'incidence i (rotation du disque)", type: "range", min: 0, max: 89, step: 0.5, value: 20, format: v => fr(v, 1) + " °" }
    ],
    actions: [
      { id: "laser", label: c => c.state.on ? "Éteindre le laser" : "Allumer le laser", cls: "btn-primary full" },
      { id: "dark", label: c => c.state.dark ? "Rallumer la salle" : "Pénombre", cls: "btn-ghost" },
      { id: "zero", label: "i → 0°", cls: "btn-ghost" }
    ],

    build(ctx) {
      const { H, scene, THREE } = ctx, TY = H.TY, st = ctx.state;
      Object.assign(st, { on: false, dark: false });
      const yb = TY + 0.03;  st.yb = yb;

      /* Disque optique gradué */
      const dTex = H.tex(1024, 1024, (g, w, h) => {
        const c = w / 2, R = w / 2 - 6;
        g.fillStyle = "#e4e9ef"; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill();
        g.strokeStyle = "#0f172a"; g.lineWidth = 3; g.beginPath(); g.arc(c, c, R, 0, 7); g.stroke();
        g.strokeStyle = "#cbd5e1"; g.lineWidth = 2; g.beginPath(); g.arc(c, c, R * 0.72, 0, 7); g.stroke();
        g.fillStyle = "#0f172a"; g.font = "bold 30px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
        for (let a = 0; a < 360; a++) {
          const ang = a * D, len = a % 10 === 0 ? 46 : a % 5 === 0 ? 30 : 16;
          g.lineWidth = a % 10 === 0 ? 3 : 1.4; g.strokeStyle = "#0f172a";
          g.beginPath(); g.moveTo(c + Math.sin(ang) * R, c - Math.cos(ang) * R); g.lineTo(c + Math.sin(ang) * (R - len), c - Math.cos(ang) * (R - len)); g.stroke();
          if (a % 10 === 0) { const lab = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 80, 70, 60, 50, 40, 30, 20, 10][(a / 10) % 18]; g.fillText(String(lab), c + Math.sin(ang) * (R - 74), c - Math.cos(ang) * (R - 74)); }
        }
        g.strokeStyle = "#dc2626"; g.setLineDash([14, 10]); g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(c, c - R + 50); g.lineTo(c, c + R - 50); g.stroke(); g.setLineDash([]);
        g.strokeStyle = "#475569"; g.lineWidth = 2; g.beginPath(); g.moveTo(c - R + 50, c); g.lineTo(c + R - 50, c); g.stroke();
        g.fillStyle = "#dc2626"; g.font = "bold 24px Arial"; g.fillText("normale", c + 52, c - R * 0.55);
      });
      const disk = new THREE.Group(); disk.position.set(0, TY, 0); scene.add(disk);
      const foot = H.cyl(0.05, 0.07, 0.012, H.std(0x1f2937), 0, 0.006, 0); disk.add(foot);
      const plate = H.cyl(RD + 0.01, RD + 0.01, 0.008, H.std(0x334155, { roughness: 0.4 }), 0, 0.016, 0, 64); disk.add(plate);
      const face = H.mesh(new THREE.CircleGeometry(RD + 0.004, 96), H.std(0xffffff, { map: dTex, roughness: 0.55 }), 0, 0.0205, 0); face.rotation.x = -Math.PI / 2; disk.add(face);
      ctx.reg("disque", disk, "Disque optique gradué", [0.0, 0.05, -0.2]);

      /* Demi-cylindre de plexiglas (face plane selon x, matière côté z > 0) */
      const hc = new THREE.Group(); hc.position.set(0, TY + 0.0215, 0); scene.add(hc);
      const gm = new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.38, roughness: 0.03, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
      const curved = H.mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.018, 64, 1, false, -Math.PI / 2, Math.PI), gm, 0, 0.009, 0); curved.castShadow = false; hc.add(curved);
      const flat = H.mesh(new THREE.PlaneGeometry(0.16, 0.018), gm, 0, 0.009, 0); flat.castShadow = false; hc.add(flat);
      const edge = H.box(0.16, 0.0012, 0.0012, H.basic(0x7dd3fc), 0, 0.0185, 0); hc.add(edge);
      ctx.reg("demicylindre", hc, "Demi-cylindre en plexiglas", [0, 0.05, 0.05]);

      /* Laser monté sur un bras pivotant */
      const arm = new THREE.Group(); arm.position.set(0, yb, 0); scene.add(arm);
      
      const las = new THREE.Group(); las.position.set(0, 0, -RL); arm.add(las);
      const lb = H.cyl(0.014, 0.014, 0.09, H.std(0x1e293b, { metalness: 0.5, roughness: 0.35 }), 0, 0, -0.03, 24); lb.rotation.x = Math.PI / 2; las.add(lb);
      const ln = H.cyl(0.007, 0.01, 0.02, H.metal(0xcbd5e1, 0.2), 0, 0, 0.022, 20); ln.rotation.x = Math.PI / 2; las.add(ln);
      const ll = H.sphere(0.004, H.basic(0x330000), 0, 0, 0.033, 12); las.add(ll); st.ledL = ll;
      const lstand = H.cyl(0.004, 0.004, yb - TY - 0.006, H.metal(0x94a3b8), 0, -(yb - TY) / 2 - 0.003, -0.03); las.add(lstand);
      const lt = H.text("LASER 650 nm · 1 mW", 0.07, 0.008, { color: "#f8fafc", size: 0.8 }); lt.position.set(0.0146, 0, -0.03); lt.rotation.y = Math.PI / 2; las.add(lt);
      st.arm = arm;
      ctx.reg("laser", las, "Laser (diode 650 nm)", [0, 0.04, 0]);

      /* Faisceaux */
      const core = new THREE.CylinderGeometry(0.0011, 0.0011, 1, 8); core.translate(0, 0.5, 0);
      const glow = new THREE.CylinderGeometry(0.0045, 0.0045, 1, 10); glow.translate(0, 0.5, 0);
      const mk = () => {
        const g = new THREE.Group();
        const a = new THREE.Mesh(core, new THREE.MeshBasicMaterial({ color: 0xff1414, transparent: true, opacity: 1, depthWrite: false, toneMapped: false }));
        const b = new THREE.Mesh(glow, new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
        const spot = new THREE.Mesh(new THREE.SphereGeometry(0.004, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, depthWrite: false, toneMapped: false }));
        g.add(a, b, spot); g.userData = { a, b, spot }; g.visible = false; scene.add(g); return g;
      };
      st.bInc = mk(); st.bRefl = mk(); st.bRefr = mk();
      ctx.objects.rayons = st.bRefr;

      /* Écran de protection + fiche */
      const card = H.tex(800, 500, (g, w, h) => {
        g.fillStyle = "#fffbea"; g.fillRect(0, 0, w, h); g.fillStyle = "#7a5600"; g.font = "bold 44px Arial"; g.fillText("⚠ Sécurité laser", 30, 70);
        g.font = "30px Arial"; ["Ne jamais regarder le faisceau", "directement ni par réflexion.", "Travailler à hauteur de table."].forEach((t, k) => g.fillText(t, 30, 150 + k * 50));
        g.font = "bold 32px Arial"; g.fillStyle = "#0f172a"; g.fillText("n = sin i / sin r", 30, 380); g.fillText("λ = arcsin(1/n)", 30, 440);
      });
      const sc = H.mesh(new THREE.PlaneGeometry(0.2, 0.125), H.std(0xffffff, { map: card, roughness: 0.8 }), -0.42, TY + 0.075, -0.12); sc.rotation.y = 0.35; sc.rotation.x = -0.2; scene.add(sc);
      const scb = H.box(0.008, 0.07, 0.04, H.std(0x334155), -0.42, TY + 0.035, -0.14); scene.add(scb);

      st.lights = []; scene.traverse(o => { if (o.isLight) st.lights.push([o, o.intensity]); });
      TP.layout(ctx);
    },

    beam(g, x0, z0, dx, dz, len, y, op) {
      g.position.set(x0, y, z0);
      const dir = new THREE.Vector3(dx, 0, dz).normalize();
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.userData.a.scale.set(1, len, 1); g.userData.b.scale.set(1, len, 1);
      g.userData.spot.position.set(0, len, 0);
      g.userData.a.material.opacity = Math.min(1, 0.15 + op);
      g.userData.b.material.opacity = 0.2 * op;
      g.userData.spot.material.opacity = Math.min(1, 0.2 + op);
    },

    layout(ctx) {
      const st = ctx.state, p = ctx.params, i = ctx.ctrl.i, mode = ctx.ctrl.mode, y = st.yb;
      const si = Math.sin(i * D), ci = Math.cos(i * D);
      // position du laser : côté air (z<0) en mode A, côté verre (z>0) en mode B
      const px = -si, pz = mode === "A" ? -ci : ci;
      st.arm.rotation.set(0, Math.atan2(-px, -pz), 0); // le bras pointe du centre vers le laser
      st.ledL.material.color.setHex(st.on ? 0xff2020 : 0x330000);
      const o = optics(i, mode, p.n);
      st.opt = o;
      const on = st.on;
      [st.bInc, st.bRefl, st.bRefr].forEach(b => b.visible = on);
      if (!on) return;
      const tipD = RL - 0.035;
      TP.beam(st.bInc, px * tipD, pz * tipD, -px, -pz, tipD, y, 1);
      if (mode === "A") {
        TP.beam(st.bRefl, 0, 0, si, -ci, RD, y, o.R * 1.6);
        TP.beam(st.bRefr, 0, 0, Math.sin(o.r * D), Math.cos(o.r * D), RD, y, 1 - o.R);
      } else {
        TP.beam(st.bRefl, 0, 0, si, ci, RD, y, o.tir ? 1 : o.R * 1.6);
        st.bRefr.visible = !o.tir;
        if (!o.tir) TP.beam(st.bRefr, 0, 0, Math.sin(o.r * D), -Math.cos(o.r * D), RD, y, (1 - o.R) * (1 - Math.min(1, Math.pow(o.r / 90, 6))));
      }
      if (o.tir) st.sawTIR = true;
      // lecture de r sur le disque : arrondie à 0,5°, légère erreur de parallaxe
      const key = mode + i;
      if (st.readKey !== key) { st.readKey = key; st.rRead = o.tir ? null : Math.max(0, Math.round((o.r + ctx.E.noise(0.25)) * 2) / 2); }
    },

    onControl(ctx, id) { ctx.state.touched = true; if (id === "mode" && ctx.ctrl.mode === "B") ctx.state.everB = true; TP.layout(ctx); },
    onAction(ctx, id) {
      const st = ctx.state;
      if (id === "laser") { st.on = !st.on; st.everOn = st.everOn || st.on; }
      if (id === "dark") { st.dark = !st.dark; st.lights.forEach(([l, k]) => l.intensity = k * (st.dark ? 0.25 : 1)); }
      if (id === "zero") { ctx.ctrl.i = 0; ctx.syncControls(); }
      TP.layout(ctx);
    },
    update(ctx) { TP.layout(ctx); },

    instruments(ctx) {
      const st = ctx.state, o = st.opt || {};
      return [
        { l: "Angle d'incidence i", v: fr(ctx.ctrl.i, 1), u: "°", hl: true },
        { l: "Lecture de r (disque)", v: !st.on ? "—" : o.tir ? "pas de rayon" : fr(st.rRead, 1), u: !st.on || o.tir ? "" : "°", hl: true },
        { l: "Sens de la lumière", v: ctx.ctrl.mode === "A" ? "air → plexi" : "plexi → air", u: "" },
        { l: "Laser", v: st.on ? "ALLUMÉ" : "ÉTEINT", u: "" },
        { l: "Observation", v: !st.on ? "—" : o.tir ? "Réflexion totale" : "Réfraction + réflexion partielle", u: "", wide: true }
      ];
    },

    steps: [
      { t: "Allumez le <b>laser</b> (onglet Réglages). Passez en <b>pénombre</b> pour mieux voir les faisceaux.", done: c => !!c.state.everOn },
      { t: "Sens <b>air → plexiglas</b>, i = 0° : vérifiez que le rayon n'est pas dévié et enregistrez.", done: (c, r) => r.some(x => x.mode === "air → plexi" && x.i === 0) },
      { t: "Faites varier <b>i de 10° en 10° jusqu'à 80°</b> et relevez r à chaque fois.", done: (c, r) => new Set(r.filter(x => x.mode === "air → plexi" && x.i > 0).map(x => x.i)).size >= 8 },
      { t: "Passez en sens <b>plexiglas → air</b>.", done: c => !!c.state.everB },
      { t: "Augmentez i jusqu'à la <b>disparition du rayon réfracté</b> (réflexion totale).", done: c => !!c.state.sawTIR },
      { t: "Encadrez l'<b>angle limite λ</b> à 0,5° près (au moins 4 mesures, dont une en réflexion totale).", done: (c, r) => { const b = r.filter(x => x.mode === "plexi → air"); return b.length >= 4 && b.some(x => x.r === "RT") && b.some(x => x.r !== "RT"); } },
      { t: "Passez à l'<b>exploitation</b> : sin i = f(sin r), indice n et angle limite." }
    ],
    minRows: 12,
    columns: [{ key: "mode", label: "Sens", unit: "" }, { key: "i", label: "i", unit: "°", digits: 1 }, { key: "r", label: "r", unit: "°", digits: 1 }, { key: "si", label: "sin i", unit: "", digits: 4 }, { key: "sr", label: "sin r", unit: "", digits: 4 }],

    record(ctx, rows) {
      const st = ctx.state, o = st.opt;
      if (!st.on) return { error: "Le laser est éteint." };
      const mode = ctx.ctrl.mode === "A" ? "air → plexi" : "plexi → air", i = ctx.ctrl.i;
      if (rows.some(x => x.mode === mode && x.i === i)) return { error: "Cet angle est déjà relevé dans ce sens de propagation." };
      const si = +Math.sin(i * D).toFixed(4);
      if (o.tir) return { row: { mode, i, r: "RT", si, sr: "—" }, msg: "Réflexion totale notée pour i = " + fr(i, 1) + "°." };
      return { row: { mode, i, r: st.rRead, si, sr: +Math.sin(st.rRead * D).toFixed(4) } };
    },

    analyze(rows, params) {
      const A = rows.filter(r => r.mode === "air → plexi" && typeof r.r === "number");
      const pts = A.map(r => [Math.sin(r.r * D), Math.sin(r.i * D)]);
      // droite passant par l'origine : n = Σxy / Σx²
      let sxy = 0, sxx = 0; pts.forEach(([x, y]) => { sxy += x * y; sxx += x * x; });
      const nFit = sxx > 0 ? sxy / sxx : null;
      const B = rows.filter(r => r.mode === "plexi → air");
      const ok = B.filter(r => r.r !== "RT").map(r => r.i), rt = B.filter(r => r.r === "RT").map(r => r.i);
      const lo = ok.length ? Math.max(...ok) : null, hi = rt.length ? Math.min(...rt) : null;
      const lam = lo != null && hi != null && hi > lo ? (lo + hi) / 2 : null;
      return {
        plot: {
          xLabel: "sin r", yLabel: "sin i", zeroX: true, zeroY: true, xmax: 0.75, ymax: 1, legendLeft: true,
          series: [{ name: "Air → plexiglas", points: pts, color: "#0e3a66" }],
          lines: nFit ? [{ a: nFit, b: 0, color: "#dc2626", label: "sin i = n · sin r" }] : []
        },
        computed: [
          { label: "Pente n (droite passant par O)", value: nFit, unit: "", digits: 4 },
          { label: "Points exploités", value: pts.length, unit: "", digits: 0 },
          { label: "Dernier angle avec réfraction", value: lo, unit: "°", digits: 1 },
          { label: "Premier angle en réflexion totale", value: hi, unit: "°", digits: 1 },
          { label: "Angle limite mesuré λ", value: lam, unit: "°", digits: 2 },
          { label: "arcsin(1/n) avec n mesuré", value: nFit ? Math.asin(1 / nFit) / D : null, unit: "°", digits: 2 }
        ],
        expected: { label: "Indice du plexiglas n", value: params.n, unit: "", digits: 3, tol: 0.015, data: nFit },
        note: "La loi de Snell-Descartes sin i = n·sin r se traduit par une droite passant par l'origine, de pente n."
      };
    },
    questions: [
      { id: "q1", label: "1. Énoncez les lois de Snell-Descartes vérifiées par vos mesures." },
      { id: "q2", label: "2. Pourquoi le faisceau n'est-il pas dévié en traversant la face courbe du demi-cylindre ?" },
      { id: "q3", label: "3. Comparez l'angle limite mesuré à arcsin(1/n). Citez une application de la réflexion totale." }
    ],

    tour: [
      { title: "Bienvenue au TP de réfraction", text: "Objectif : vérifier les <b>lois de Snell-Descartes</b>, mesurer l'indice <b>n</b> du plexiglas et observer la <b>réflexion totale</b> pour déterminer l'angle limite <span class='val'>λ</span>.", cam: [[0.45, 1.6, 0.75], [0, 0.96, 0]], onShow: c => { if (!c.state.on) { c.state.on = true; TP.layout(c); } } },
      { title: "Le disque optique gradué", text: "Graduations au degré. L'axe rouge pointillé est la <b>normale</b> à la face plane du demi-cylindre ; les angles se lisent <b>par rapport à la normale</b>, de 0 à 90°.", focus: "disque", cam: [[0.0, 1.42, 0.32], [0, 0.95, 0.0]] },
      { title: "Le demi-cylindre de plexiglas", text: "Sa face plane passe par le centre du disque. Un rayon dirigé vers le centre traverse la face courbe <b>sous incidence normale</b> : il n'y est pas dévié.", focus: "demicylindre", cam: [[0.24, 1.2, 0.36], [0, 0.96, 0.02]] },
      { title: "Le laser", text: "Diode laser <span class='val'>650 nm</span> montée sur un bras qui tourne autour du centre : le curseur <b>i</b> règle l'angle d'incidence. ⚠ Ne jamais regarder le faisceau directement.", focus: "laser", cam: [[0.3, 1.15, -0.05], [0, 0.96, -0.2]] },
      { title: "Les trois faisceaux", text: "On observe le rayon <b>incident</b>, le rayon <b>réfléchi</b> (symétrique par rapport à la normale) et le rayon <b>réfracté</b> d'angle r. Passez en <b>pénombre</b> pour mieux les voir.", focus: "rayons", cam: [[0.1, 1.5, 0.25], [0, 0.95, 0]] },
      { title: "Onglet Réglages", text: "Choisissez le <b>sens de propagation</b> (air → plexiglas ou plexiglas → air), réglez <b>i</b> au demi-degré, allumez le laser.", panel: "#tab-ctrl", tab: "ctrl" },
      { title: "Instruments en direct", text: "Vous relevez <b>i</b> (réglé) et <b>r</b> lu sur le disque à 0,5° près. En réflexion totale, aucun rayon réfracté n'est lisible.", panel: "#instrPanel" },
      { title: "Valeurs à mesurer", text: "Sens air → plexiglas : <b>i de 0 à 80°</b> par pas de 10°. Sens plexiglas → air : encadrez l'angle limite en notant les angles avec et sans réflexion totale. <b>Au moins 12 mesures</b>.", panel: "#tab-meas", tab: "meas" },
      { title: "À vous de jouer !", text: "Les consignes se cochent automatiquement. La visite reste disponible avec le bouton <b>Visite guidée</b>.", cam: [[0.32, 1.48, 0.5], [0, 0.96, 0]], tab: "steps", onShow: c => { c.state.on = !!c.state.everOn; TP.layout(c); } }
    ]
  };
  window.TP_DEFS[TP.code] = TP;
})();
