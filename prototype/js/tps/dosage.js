/* ==========================================================================
   CP1-CS-01 — Dosage pH-métrique de l'acide éthanoïque par la soude
   ========================================================================== */
(function () {
  window.TP_DEFS = window.TP_DEFS || {};
  const CB = 0.1, VA = 20.0, VW = 30.0, KW = 1e-14;
  const BUR_TOP = 0.86, BUR_LEN = 0.55;          // burette : zéro à TY+0.86, 50 mL sur 0.55 m
  const DROP = 0.05;                              // volume d'une goutte (mL)

  function pH(V, p) {
    const Vt = VA + VW + V, Ct = p.Ca * VA / Vt, Na = CB * V / Vt, Ka = Math.pow(10, -p.pKa);
    let lo = -14, hi = 0;
    for (let i = 0; i < 70; i++) {
      const m = (lo + hi) / 2, h = Math.pow(10, m);
      const f = h + Na - KW / h - Ct * Ka / (Ka + h);
      if (f > 0) hi = m; else lo = m;
    }
    return -(lo + hi) / 2;
  }

  const TP = {
    code: "CP1-CS-01",
    camera: { pos: [0.78, 1.62, 1.18], target: [0.06, 1.3, -0.05] },
    paramLabels: { Ca: ["Concentration de l'acide Ca", "mol/L", 1, 4], pKa: ["pKa du couple", "", 1, 3] },
    params(rng) {
      const gauss = () => { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
      return { Ca: +(0.08 + rng() * 0.04).toFixed(4), pKa: +(4.76 + gauss() * 0.02).toFixed(3) };
    },
    controls: [
      { id: "inc", label: "Incrément de volume versé", type: "seg", value: 1, options: [{ v: 0.1, l: "0,1 mL" }, { v: 0.2, l: "0,2 mL" }, { v: 0.5, l: "0,5 mL" }, { v: 1, l: "1 mL" }] }
    ],
    actions: [
      { id: "verser", label: c => c.state.queue > 1e-6 ? "Écoulement en cours…" : "Verser l'incrément", cls: "btn-primary full", disabled: c => c.state.queue > 1e-6 || c.state.Vb >= 49.9 },
      { id: "goutte", label: "Verser une goutte", cls: "btn-ghost", disabled: c => c.state.queue > 1e-6 },
      { id: "agit", label: c => c.state.stir ? "Arrêter l'agitateur" : "Démarrer l'agitateur", cls: "btn-ghost" }
    ],

    build(ctx) {
      const { H, scene, THREE } = ctx, TY = H.TY, st = ctx.state;
      Object.assign(st, { Vb: 0, Vin: 0, queue: 0, stir: false, pHd: pH(0, ctx.params), drops: [], spawnAcc: 0, bar: 0 });
      st.pHd = pH(0, ctx.params);
      const steel = H.metal(0xb9c3cd, 0.28), dark = H.std(0x2a3340, { roughness: 0.5 });

      /* Statif */
      const stand = new THREE.Group(); scene.add(stand);
      const base = H.rbox(0.36, 0.22, 0.03, 0.02, dark); base.rotation.x = -Math.PI / 2; base.position.set(-0.12, TY + 0.015, -0.16); stand.add(base);
      const rod = H.cyl(0.009, 0.009, 1.0, steel, -0.2, TY + 0.5, -0.17); stand.add(rod);
      const arm1 = H.cyl(0.006, 0.006, 0.24, steel, -0.09, TY + 0.68, -0.17); arm1.rotation.z = Math.PI / 2; stand.add(arm1);
      const clampB = H.box(0.03, 0.05, 0.03, H.plastic(0x1e3a8a), 0.015, TY + 0.68, -0.15); stand.add(clampB);
      const arm2 = H.cyl(0.005, 0.005, 0.2, steel, -0.11, TY + 0.36, -0.12); arm2.rotation.z = Math.PI / 2; stand.add(arm2);
      const arm2b = H.cyl(0.005, 0.005, 0.12, steel, -0.022, TY + 0.36, -0.06); arm2b.rotation.x = Math.PI / 2; stand.add(arm2b);
      [TY + 0.68, TY + 0.36].forEach(y => stand.add(H.box(0.035, 0.04, 0.035, dark, -0.2, y, -0.17)));
      ctx.objects.stand = stand; ctx.addLabel("stand", "Statif + pinces", rod, [0, 0.52, 0]);

      /* Burette graduée */
      const bur = new THREE.Group(); bur.position.set(0.015, 0, -0.01); scene.add(bur);
      const tube = H.cyl(0.0105, 0.0105, 0.64, H.glass(0xeaf6ff, 0.28), 0, TY + BUR_TOP - 0.27, 0, 24, true); tube.castShadow = false; bur.add(tube);
      const gradTex = H.tex(128, 2048, (g, w, h) => {
        g.clearRect(0, 0, w, h); g.strokeStyle = "#0b2a6a"; g.fillStyle = "#0b2a6a"; g.font = "bold 34px Arial"; g.textAlign = "left";
        const top = 0.04 * h, len = (BUR_LEN / 0.64) * h;
        for (let v = 0; v <= 50; v += 0.5) {
          const y = top + v / 50 * len, major = v % 5 === 0, mid = v % 1 === 0;
          g.lineWidth = major ? 5 : 2.5; g.beginPath(); g.moveTo(0, y); g.lineTo(major ? 70 : mid ? 46 : 26, y); g.stroke();
          if (major) g.fillText(String(v), 76, y + 12);
        }
      });
      const grad = new THREE.Mesh(new THREE.CylinderGeometry(0.0108, 0.0108, 0.64, 24, 1, true, -Math.PI * 0.45, Math.PI * 0.9), new THREE.MeshBasicMaterial({ map: gradTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      grad.position.set(0, TY + BUR_TOP - 0.27 + 0.0, 0); grad.position.y = TY + BUR_TOP - 0.04 * 0.64 - 0.32 + 0.0256; bur.add(grad);
      grad.position.y = TY + BUR_TOP + 0.04 * 0.64 - 0.32;
      const lg = new THREE.CylinderGeometry(0.0085, 0.0085, 1, 20); lg.translate(0, -0.5, 0);
      const bLiq = H.mesh(lg, H.std(0xd6ecff, { transparent: true, opacity: 0.55, roughness: 0.1 })); bLiq.castShadow = false; bur.add(bLiq);
      const stop = H.box(0.03, 0.012, 0.012, H.plastic(0x1e40af), 0, TY + BUR_TOP - 0.61, 0); bur.add(stop);
      const stopH = H.box(0.006, 0.006, 0.04, H.plastic(0x1e40af), 0.012, TY + BUR_TOP - 0.61, 0.02); bur.add(stopH); st.stopH = stopH;
      const tip = H.cyl(0.006, 0.0015, 0.045, H.glass(0xeaf6ff, 0.5), 0, TY + BUR_TOP - 0.64, 0, 16); bur.add(tip);
      st.bLiq = bLiq; st.tipY = TY + BUR_TOP - 0.665; st.burX = 0.015; st.burZ = -0.01;
      ctx.reg("burette", bur, "Burette (soude 0,100 mol/L)", [0.015, TY + 0.9, -0.01]);
      ctx.labels[ctx.labels.length - 1].obj = tube; ctx.labels[ctx.labels.length - 1].off.set(0, 0.36, 0);
      ctx.addLabel("robinet", "Robinet", stop, [0.075, 0.01, 0]); ctx.objects.robinet = stop;

      /* Agitateur magnétique */
      const stir = new THREE.Group(); stir.position.set(0, TY, 0); scene.add(stir);
      const sb = H.rbox(0.2, 0.06, 0.2, 0.015, H.plastic(0xe9edf2)); sb.position.y = 0.03; stir.add(sb);
      const plate = H.cyl(0.075, 0.075, 0.006, H.std(0xcfd6de, { roughness: 0.3, metalness: 0.4 }), 0, 0.063, 0); stir.add(plate);
      const knob = H.knob(0.014, 0.012, H.plastic(0x1f2937)); knob.position.set(0.05, 0.03, 0.102); stir.add(knob);
      const led = H.sphere(0.005, H.std(0x16a34a, { emissive: 0x000000 }), -0.06, 0.03, 0.101); stir.add(led); st.stirLed = led;
      const sTxt = H.text("AGITATEUR", 0.08, 0.012, { color: "#334155" }); sTxt.position.set(-0.02, 0.048, 0.1015); stir.add(sTxt);
      ctx.reg("agitateur", stir, "Agitateur magnétique", [0, 0.07, 0.08]);

      /* Bécher + solution */
      const bk = new THREE.Group(); bk.position.set(0, TY + 0.066, 0); scene.add(bk);
      const wall = H.cyl(0.045, 0.045, 0.13, H.glass(0xf2f8ff, 0.2), 0, 0.065, 0, 40, true); wall.castShadow = false; bk.add(wall);
      const bottom = H.cyl(0.045, 0.045, 0.003, H.glass(0xf2f8ff, 0.3), 0, 0.0015, 0, 40); bk.add(bottom);
      const rim = H.mesh(new THREE.TorusGeometry(0.045, 0.0015, 8, 48), H.glass(0xffffff, 0.5), 0, 0.13, 0); rim.rotation.x = Math.PI / 2; bk.add(rim);
      for (let i = 1; i <= 4; i++) { const m = H.box(0.012, 0.0015, 0.001, H.basic(0x334155), 0, 0.02 + i * 0.022, 0.0452); bk.add(m); }
      const solG = new THREE.CylinderGeometry(0.0435, 0.0435, 1, 40); solG.translate(0, 0.5, 0);
      const solMat = new THREE.MeshPhysicalMaterial({ color: 0xe8f3ff, transparent: true, opacity: 0.42, roughness: 0.05, depthWrite: false });
      const sol = H.mesh(solG, solMat, 0, 0.003, 0); sol.castShadow = false; bk.add(sol);
      const bar = H.mesh(new THREE.CapsuleGeometry(0.004, 0.022, 4, 10), H.plastic(0xf8fafc), 0, 0.009, 0); bar.rotation.z = Math.PI / 2; bk.add(bar);
      st.sol = sol; st.solMat = solMat; st.barMesh = bar; st.bk = bk;
      ctx.reg("becher", bk, "Bécher (acide + indicateur)", [-0.1, 0.07, 0.05]);

      /* Électrode + pH-mètre */
      const el = new THREE.Group(); el.position.set(-0.022, 0, 0.014); scene.add(el);
      const body = H.cyl(0.0065, 0.0065, 0.2, H.glass(0xdde9f5, 0.45), 0, TY + 0.19, 0, 16); el.add(body);
      const cap = H.cyl(0.008, 0.008, 0.05, H.plastic(0x111827), 0, TY + 0.31, 0, 16); el.add(cap);
      const bulb = H.sphere(0.0075, H.glass(0xcfe3f5, 0.6), 0, TY + 0.09, 0, 16); el.add(bulb);
      ctx.reg("electrode", el, "Électrode combinée de pH", [-0.022, TY + 0.36, 0.014]);
      ctx.labels[ctx.labels.length - 1].obj = cap; ctx.labels[ctx.labels.length - 1].off.set(-0.07, 0.03, 0);

      const pm = new THREE.Group(); pm.position.set(0.34, TY, 0.06); pm.rotation.y = 0.4; scene.add(pm);
      const face = new THREE.Group(); face.position.set(0, 0.072, 0); face.rotation.x = -0.45; pm.add(face);
      const pb = H.rbox(0.2, 0.1, 0.11, 0.015, H.plastic(0xf1f5f9)); face.add(pb);
      const pfoot = H.box(0.19, 0.05, 0.1, H.plastic(0xe2e8f0), 0, 0.025, -0.01); pm.add(pfoot);
      const scr = H.screen(0.15, 0.06, 450, 180, (g, w, h, a, b) => H.lcd(g, w, h, [{ t: a, size: 0.5, y: 0.42 }, { t: b, size: 0.2, y: 0.84, color: "#9fe8cf", align: "left" }]));
      scr.mesh.position.set(0, 0.012, 0.0605); face.add(scr.mesh); st.scr = scr;
      const pt = H.text("pH-MÈTRE", 0.08, 0.014, { color: "#0e3a66" }); pt.position.set(-0.045, -0.034, 0.0605); face.add(pt);
      ctx.reg("phmetre", pm, "pH-mètre", [0, 0.16, 0]);
      const cable = H.tube([[-0.022, TY + 0.335, 0.014], [-0.05, TY + 0.43, -0.06], [0.12, TY + 0.32, -0.2], [0.27, TY + 0.06, -0.12], [0.29, TY + 0.03, -0.0]], 0.0028, H.plastic(0x111827));
      scene.add(cable);

      /* Flacon de soude (décor) */
      const fl = H.cyl(0.03, 0.03, 0.12, H.glass(0xf0f7ff, 0.35), -0.42, TY + 0.06, 0.1); scene.add(fl);
      const flc = H.cyl(0.012, 0.012, 0.02, H.plastic(0x1d4ed8), -0.42, TY + 0.13, 0.1); scene.add(flc);
      const lab = H.text("NaOH 0,100 mol/L", 0.058, 0.014, { bg: "#ffffff", color: "#0f172a", size: 0.55 }); lab.position.set(-0.42, TY + 0.06, 0.131); scene.add(lab);

      /* gouttes */
      const dg = new THREE.SphereGeometry(0.0024, 10, 8), dm = H.std(0xd6ecff, { transparent: true, opacity: 0.8, roughness: 0.05 });
      st.dropPool = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(dg, dm); m.visible = false; scene.add(m); return m; });
      TP.levels(ctx);
    },

    levels(ctx) {
      const st = ctx.state, TY = ctx.H.TY, p = ctx.params;
      const remain = Math.max(0, 50 - st.Vb);
      st.bLiq.position.y = TY + BUR_TOP - st.Vb / 50 * BUR_LEN;
      st.bLiq.scale.y = Math.max(0.001, remain / 50 * BUR_LEN + 0.03);
      const Vt = VA + VW + st.Vin;
      st.solH = 0.035 + Vt * 0.00055;
      st.sol.scale.y = st.solH;
      const v = pH(st.Vin, p), k = Math.min(1, Math.max(0, (st.pHd - 8.2) / 1.8));
      st.solMat.color.setRGB(0.91 - 0.03 * k, 0.95 - 0.8 * k, 1 - 0.45 * k);
      st.solMat.opacity = 0.42 + 0.3 * k;
      if (k > 0.3) st.sawPink = true;
    },

    onAction(ctx, id) {
      const st = ctx.state;
      if (id === "verser") st.queue = Math.min(ctx.ctrl.inc, 50 - st.Vb);
      if (id === "goutte") st.queue = DROP;
      if (id === "agit") { st.stir = !st.stir; st.everStir = st.everStir || st.stir; }
    },

    update(ctx, dt) {
      const st = ctx.state, p = ctx.params, TY = ctx.H.TY;
      // écoulement : 0,6 mL/s
      if (st.queue > 1e-6) {
        const dv = Math.min(st.queue, 0.6 * dt); st.queue -= dv; st.Vb += dv;
        st.spawnAcc += dv;
        while (st.spawnAcc >= DROP * 0.999) {
          st.spawnAcc -= DROP;
          const m = st.dropPool.find(d => !d.visible);
          if (m) { m.visible = true; m.position.set(st.burX, st.tipY, st.burZ); m.userData.v = 0; m.userData.vol = DROP; }
          else st.Vin += DROP;
        }
        if (st.queue <= 1e-6) { st.queue = 0; if (st.spawnAcc > 1e-6) { st.Vin += st.spawnAcc; st.spawnAcc = 0; } }
        st.stopH.rotation.y = -0.9;
      } else st.stopH.rotation.y = 0;
      const surf = TY + 0.069 + st.solH;
      st.dropPool.forEach(d => {
        if (!d.visible) return;
        d.userData.v += 9.81 * dt; d.position.y -= d.userData.v * dt;
        if (d.position.y <= surf) { d.visible = false; st.Vin += d.userData.vol; }
      });
      st.Vin = Math.min(st.Vin, st.Vb);
      // réponse de l'électrode (plus lente sans agitation)
      const target = pH(st.Vin, p), tau = st.stir ? 0.7 : 6;
      st.pHd += (target - st.pHd) * (1 - Math.exp(-dt / tau));
      st.target = target;
      if (st.stir) { st.bar += dt * 25; st.barMesh.rotation.y = st.bar; }
      st.stirLed.material.emissive.setHex(st.stir ? 0x22c55e : 0x000000);
      TP.levels(ctx);
      const shown = (st.pHd + Math.sin(ctx.time * 3.1) * 0.002).toFixed(2).replace(".", ",");
      const txt = "pH " + shown, sub = "25,0 °C  ·  " + (Math.abs(st.pHd - target) < 0.015 ? "STABLE" : "…");
      if (txt + sub !== st.scr.last) { st.scr.last = txt + sub; st.scr.redraw(txt, sub); }
    },

    instruments(ctx) {
      const st = ctx.state;
      const stable = Math.abs(st.pHd - st.target) < 0.015 && st.queue < 1e-6 && !st.dropPool.some(d => d.visible);
      return [
        { l: "Volume versé (burette)", v: (Math.round(st.Vb / 0.05) * 0.05).toFixed(2).replace(".", ","), u: "mL", hl: true },
        { l: "pH-mètre", v: st.pHd.toFixed(2).replace(".", ","), u: stable ? "stable" : "…", hl: true },
        { l: "Volume acide Va", v: "20,0", u: "mL" },
        { l: "Soude Cb", v: "0,100", u: "mol/L" },
        { l: "Agitation", v: st.stir ? "MARCHE" : "ARRÊT", u: "" },
        { l: "Couleur solution", v: st.pHd > 9.3 ? "rose franc" : st.pHd > 8.4 ? "rose pâle" : "incolore", u: "" }
      ];
    },

    steps: [
      { t: "Mettez l'<b>agitateur magnétique</b> en marche (onglet Réglages).", done: c => !!c.state.everStir },
      { t: "Enregistrez le <b>pH initial</b> (V = 0 mL) dans le tableau de mesures.", done: (c, r) => r.some(x => x.V === 0) },
      { t: "Versez la soude <b>mL par mL</b> ; après stabilisation, enregistrez le couple (V, pH).", done: (c, r) => r.length >= 8 },
      { t: "Au voisinage du <b>saut de pH</b>, réduisez l'incrément à 0,2 mL (au moins 5 points).", done: (c, r) => { const ve = c.params.Ca * VA / CB; return r.filter(x => Math.abs(x.V - ve) <= 1.5).length >= 5; } },
      { t: "Observez le <b>virage de la phénolphtaléine</b> (incolore → rose).", done: c => !!c.state.sawPink },
      { t: "Poursuivez jusqu'à environ <b>1,5 × Véq</b>.", done: (c, r) => { const ve = c.params.Ca * VA / CB; return r.some(x => x.V >= 1.4 * ve); } },
      { t: "Passez à l'<b>exploitation</b> : méthode de la dérivée, Véq, pKa et Ca." }
    ],
    minRows: 15,
    columns: [{ key: "V", label: "V soude", unit: "mL", digits: 2 }, { key: "pH", label: "pH", unit: "", digits: 2 }],

    record(ctx, rows) {
      const st = ctx.state;
      if (st.queue > 1e-6 || st.dropPool.some(d => d.visible)) return { error: "Attendez la fin de l'écoulement avant de relever le pH." };
      if (Math.abs(st.pHd - st.target) > 0.015) return { error: "Le pH n'est pas encore stable. Attendez" + (st.stir ? " quelques secondes." : " : pensez à mettre l'agitateur en marche !") };
      const V = Math.round(st.Vb / 0.05) * 0.05;
      if (rows.some(r => Math.abs(r.V - V) < 0.001)) return { error: "Un point est déjà enregistré pour V = " + V.toFixed(2).replace(".", ",") + " mL." };
      return { row: { V: +V.toFixed(2), pH: +(st.pHd + ctx.E.noise(0.005)).toFixed(2) } };
    },

    analyze(rows, params) {
      const r = rows.slice().sort((a, b) => a.V - b.V);
      const pts = r.map(x => [x.V, x.pH]);
      const der = [];
      for (let i = 1; i < r.length; i++) { const dV = r[i].V - r[i - 1].V; if (dV > 0) der.push([(r[i].V + r[i - 1].V) / 2, (r[i].pH - r[i - 1].pH) / dV]); }
      let Veq = null, pKa = null, pHeq = null;
      if (der.length) {
        let k = 0; der.forEach((d, i) => { if (d[1] > der[k][1]) k = i; });
        Veq = der[k][0];
        if (k > 0 && k < der.length - 1) { // affinage parabolique
          const [x0, y0] = der[k - 1], [x1, y1] = der[k], [x2, y2] = der[k + 1];
          const den = (x0 - x1) * (x0 - x2) * (x1 - x2);
          if (Math.abs(den) > 1e-9) { const A = (x2 * (y1 - y0) + x1 * (y0 - y2) + x0 * (y2 - y1)) / den, B = (x2 * x2 * (y0 - y1) + x1 * x1 * (y2 - y0) + x0 * x0 * (y1 - y2)) / den; if (A < 0) { const xv = -B / (2 * A); if (xv > x0 && xv < x2) Veq = xv; } }
        }
        const interp = v => { for (let i = 1; i < r.length; i++) if (r[i].V >= v) { const a = r[i - 1], b = r[i]; return a.pH + (b.pH - a.pH) * (v - a.V) / ((b.V - a.V) || 1); } return null; };
        pKa = interp(Veq / 2); pHeq = interp(Veq);
      }
      const dmax = der.length ? Math.max(...der.map(d => d[1])) : 1;
      return {
        plot: {
          xLabel: "Volume de soude versé V (mL)", yLabel: "pH", zeroX: true, ymin: 0, ymax: 14, legendLeft: true,
          series: [{ name: "pH mesuré", points: pts, color: "#0e3a66", join: true }],
          curves: der.length ? [{ name: "dpH/dV (échelle relative)", points: der.map(d => [d[0], d[1] / dmax * 12]), color: "#db2777", width: 1.6, dash: true }] : [],
          vlines: Veq ? [{ x: Veq, label: "Véq", color: "#dc2626" }, { x: Veq / 2, label: "Véq/2", color: "#13a8bb", row: 1 }] : []
        },
        computed: [
          { label: "Volume équivalent Véq (max de dpH/dV)", value: Veq, unit: "mL", digits: 2 },
          { label: "pH à l'équivalence", value: pHeq, unit: "", digits: 2 },
          { label: "pH à la demi-équivalence (= pKa)", value: pKa, unit: "", digits: 2 },
          { label: "Concentration de la soude Cb", value: CB, unit: "mol/L", digits: 3 },
          { label: "Volume d'acide dosé Va", value: VA, unit: "mL", digits: 1 }
        ],
        expected: { label: "Ca = Cb·Véq / Va", value: params.Ca, unit: "mol/L", digits: 4, tol: 0.03, data: Veq ? CB * Veq / VA : null },
        note: "Le volume équivalent correspond au maximum de la dérivée dpH/dV (courbe en pointillés). À la demi-équivalence, pH = pKa."
      };
    },
    questions: [
      { id: "q1", label: "1. Écrivez l'équation de la réaction de dosage. Pourquoi est-elle considérée comme totale ?" },
      { id: "q2", label: "2. Pourquoi le pH à l'équivalence est-il supérieur à 7 ?" },
      { id: "q3", label: "3. La phénolphtaléine (zone de virage 8,2 – 10) est-elle un indicateur adapté ? Justifiez." }
    ],

    tour: [
      { title: "Bienvenue au dosage pH-métrique", text: "Objectif : doser une solution d'<b>acide éthanoïque</b> de concentration inconnue <b>Ca</b> par la <b>soude</b> (Cb = 0,100 mol/L) en suivant le pH, puis déterminer <b>Véq</b>, le <b>pKa</b> du couple et <b>Ca</b>.", cam: [[0.8, 1.7, 1.3], [0.04, 1.2, -0.05]] },
      { title: "La burette graduée", text: "Elle contient la <b>soude</b> (solution titrante). Graduée de <span class='val'>0 à 50 mL</span> au 0,1 mL. On lit le volume versé au bas du ménisque, l'œil à hauteur de la graduation.", focus: "burette", cam: [[0.3, 1.65, 0.45], [0.015, 1.55, -0.01]] },
      { title: "Le robinet", text: "Il règle l'écoulement. Dans la simulation, le bouton <b>Verser l'incrément</b> ouvre le robinet le temps de délivrer le volume choisi ; <b>Verser une goutte</b> délivre <span class='val'>0,05 mL</span>.", focus: "robinet", cam: [[0.22, 1.32, 0.3], [0.015, 1.18, -0.01]] },
      { title: "Le bécher", text: "Il contient <span class='val'>Va = 20,0 mL</span> d'acide éthanoïque, <b>30 mL d'eau distillée</b> (pour immerger l'électrode) et quelques gouttes de <b>phénolphtaléine</b>, incolore en milieu acide et rose en milieu basique.", focus: "becher", cam: [[0.3, 1.2, 0.38], [0, 1.05, 0]] },
      { title: "L'agitateur magnétique", text: "Un barreau aimanté homogénéise la solution. <b>Sans agitation, le pH met beaucoup plus de temps à se stabiliser</b> : démarrez-le avant la première mesure.", focus: "agitateur", cam: [[0.32, 1.1, 0.42], [0, 0.98, 0]] },
      { title: "L'électrode combinée", text: "Elle plonge dans la solution sans toucher le barreau. Elle délivre une tension proportionnelle au pH, convertie par le pH-mètre.", focus: "electrode", cam: [[0.12, 1.3, 0.35], [-0.022, 1.15, 0.014]] },
      { title: "Le pH-mètre", text: "Préalablement étalonné, il affiche le pH au <span class='val'>0,01</span> près. Attendez l'indication <b>STABLE</b> avant d'enregistrer une mesure.", focus: "phmetre", cam: [[0.62, 1.2, 0.55], [0.34, 1.0, 0.06]] },
      { title: "Onglet Réglages", text: "Choisissez l'<b>incrément</b> (1 mL loin de l'équivalence, 0,2 mL près du saut de pH), démarrez l'<b>agitateur</b>, puis versez.", panel: "#tab-ctrl", tab: "ctrl" },
      { title: "Instruments en direct", text: "Le <b>volume versé</b> et le <b>pH</b> (surlignés) sont les deux valeurs à relever. La couleur de la solution vous signale le virage de l'indicateur.", panel: "#instrPanel" },
      { title: "Valeurs à mesurer", text: "Relevez le couple <b>(V, pH)</b> pour V = 0 puis tous les mL, en resserrant à 0,2 mL autour du saut. <b>Au moins 15 points</b> sont nécessaires, jusqu'à environ 1,5 × Véq.", panel: "#tab-meas", tab: "meas" },
      { title: "À vous de jouer !", text: "Les consignes se cochent automatiquement au fil de la manipulation. La visite reste accessible avec le bouton <b>Visite guidée</b>.", cam: [[0.78, 1.62, 1.18], [0.06, 1.3, -0.05]], tab: "steps" }
    ]
  };
  window.TP_DEFS[TP.code] = TP;
})();
