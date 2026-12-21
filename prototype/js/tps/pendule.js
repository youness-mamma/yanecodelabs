/* ==========================================================================
   CP1-MP-03 — Pendule simple : période et détermination de g
   ========================================================================== */
(function () {
  window.TP_DEFS = window.TP_DEFS || {};
  const PIV = [0, 2.4, -0.15];                 // point de suspension
  const MASSES = { 50: { r: 0.021, c: 0xc9ced6, n: "aluminium" }, 100: { r: 0.025, c: 0xc9a24a, n: "laiton" }, 200: { r: 0.029, c: 0xb06a3a, n: "cuivre" } };
  const deg = Math.PI / 180;

  const TP = {
    code: "CP1-MP-03",
    camera: { pos: [1.45, 1.9, 2.45], target: [0.12, 1.62, -0.12] },
    paramLabels: { g: ["Intensité de la pesanteur g", "m/s²", 1, 4], gamma: ["Amortissement γ", "s⁻¹", 1, 4] },

    params(rng) {
      const gauss = () => { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
      return { g: +(9.796 + gauss() * 0.006).toFixed(4), gamma: +(0.004 + rng() * 0.008).toFixed(4) };
    },

    controls: [
      { id: "L", label: "Longueur du fil L", type: "range", min: 0.2, max: 1.2, step: 0.05, value: 0.5, format: v => v.toFixed(2).replace(".", ",") + " m", disabled: c => c.state.phase === "oscille", lockMsg: "Arrêtez le pendule avant de modifier la longueur." },
      { id: "th0", label: "Amplitude initiale θ0", type: "range", min: 5, max: 45, step: 1, value: 10, format: v => v + " °", disabled: c => c.state.phase === "oscille" },
      { id: "m", label: "Masse suspendue", type: "seg", value: 100, options: [{ v: 50, l: "50 g" }, { v: 100, l: "100 g" }, { v: 200, l: "200 g" }], disabled: c => c.state.phase === "oscille", lockMsg: "Arrêtez le pendule avant de changer la masse." }
    ],
    actions: [
      { id: "ecarter", label: "Écarter à θ0", cls: "btn-ghost", disabled: c => c.state.phase !== "repos" && c.state.phase !== "ecarte" },
      { id: "lacher", label: "Lâcher", cls: "btn-primary", disabled: c => c.state.phase !== "ecarte" || c.state.anim },
      { id: "mesure", label: c => c.state.chrono.armed ? "Mesure en cours…" : "Mesurer 10 périodes", cls: "btn-accent full", disabled: c => c.state.phase !== "oscille" || c.state.chrono.armed },
      { id: "stop", label: "Arrêter le pendule", cls: "btn-ghost full", disabled: c => c.state.phase !== "oscille" }
    ],

    build(ctx) {
      const { H, scene, THREE } = ctx, TY = H.TY;
      const st = ctx.state;
      Object.assign(st, { phase: "repos", theta: 0, omega: 0, target: 0, anim: false, sim: 0, chrono: { armed: false, running: false, t: 0, n: 0, start: 0, done: false, value: 0, recorded: true } });

      /* Statif */
      const stand = new THREE.Group(); scene.add(stand);
      const steel = H.metal(0xb9c3cd, 0.28), dark = H.std(0x2a3340, { roughness: 0.5 });
      const base = H.rbox(0.42, 0.26, 0.035, 0.02, dark); base.rotation.x = -Math.PI / 2; base.position.set(0, TY + 0.018, -0.48); stand.add(base);
      const rod = H.cyl(0.011, 0.011, 1.6, steel, 0, TY + 0.8, -0.5); stand.add(rod);
      const arm = H.cyl(0.008, 0.008, 0.42, steel, 0, PIV[1] + 0.03, -0.32); arm.rotation.x = Math.PI / 2; stand.add(arm);
      const boss = H.box(0.045, 0.06, 0.045, dark, 0, PIV[1] + 0.03, -0.5); stand.add(boss);
      const screw = H.cyl(0.006, 0.006, 0.05, steel, 0.035, PIV[1] + 0.03, -0.5); screw.rotation.z = Math.PI / 2; stand.add(screw);
      const clip = H.box(0.03, 0.03, 0.03, dark, PIV[0], PIV[1] + 0.02, PIV[2]); stand.add(clip);
      ctx.objects.stand = stand;
      ctx.addLabel("stand", "Statif (potence)", rod, [0, 0.86, 0]);

      /* Règle graduée verticale fixée sur la tige */
      const rulerTex = H.tex(64, 1024, (g, w, h) => {
        g.fillStyle = "#f4e7b8"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#222"; g.fillStyle = "#222"; g.font = "bold 20px Arial"; g.textAlign = "left";
        for (let mm = 0; mm <= 1300; mm += 10) {
          const y = mm / 1300 * h, big = mm % 100 === 0, mid = mm % 50 === 0;
          g.lineWidth = big ? 3 : 1.5; g.beginPath(); g.moveTo(0, y); g.lineTo(big ? 34 : mid ? 24 : 14, y); g.stroke();
          if (big && mm > 0) g.fillText(String(mm / 100), 36, y + 7);
        }
      });
      const ruler = H.mesh(new THREE.PlaneGeometry(0.045, 1.3), H.std(0xffffff, { map: rulerTex, roughness: 0.6 }));
      ruler.position.set(0.034, PIV[1] - 0.65, -0.488); stand.add(ruler);
      ctx.reg("ruler", ruler, "Règle graduée (m)", [0.05, -0.38, 0]);

      /* Rapporteur derrière le fil */
      const protTex = H.tex(1024, 512, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = "rgba(235,245,255,0.82)"; g.beginPath(); g.moveTo(0, 0); g.arc(w / 2, 0, w / 2, 0, Math.PI); g.closePath(); g.fill();
        g.strokeStyle = "#0e3a66"; g.fillStyle = "#0e3a66"; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, 0, w / 2 - 2, 0, Math.PI); g.stroke();
        g.font = "bold 26px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
        for (let a = -90; a <= 90; a++) {
          const r0 = w / 2 - 4, len = a % 10 === 0 ? 46 : a % 5 === 0 ? 30 : 16, ang = Math.PI / 2 - a * deg;
          g.lineWidth = a % 10 === 0 ? 3 : 1.5;
          g.beginPath(); g.moveTo(w / 2 + Math.cos(ang) * r0, Math.sin(ang) * r0); g.lineTo(w / 2 + Math.cos(ang) * (r0 - len), Math.sin(ang) * (r0 - len)); g.stroke();
          if (a % 10 === 0) g.fillText(Math.abs(a), w / 2 + Math.cos(ang) * (r0 - 72), Math.sin(ang) * (r0 - 72));
        }
        g.fillStyle = "#dc2626"; g.beginPath(); g.arc(w / 2, 6, 9, 0, 7); g.fill();
      });
      const prot = H.mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshStandardMaterial({ map: protTex, transparent: true, side: THREE.DoubleSide, roughness: 0.3, depthWrite: false }));
      prot.position.set(PIV[0], PIV[1] - 0.1, PIV[2] - 0.014); prot.castShadow = false; scene.add(prot);
      ctx.reg("protractor", prot, "Rapporteur", [0, 0.06, 0]);

      /* Pendule */
      const pg = new THREE.Group(); pg.position.set(...PIV); scene.add(pg);
      const sg = new THREE.CylinderGeometry(0.0012, 0.0012, 1, 6); sg.translate(0, -0.5, 0);
      const string = H.mesh(sg, H.std(0xf5f5f0, { roughness: 0.9 })); pg.add(string);
      const bob = H.sphere(0.025, H.metal(0xc9a24a, 0.22), 0, -0.5, 0, 40); pg.add(bob);
      const hook = H.cyl(0.004, 0.004, 0.012, steel, 0, 0, 0, 8); pg.add(hook);
      st.pg = pg; st.string = string; st.bob = bob;
      ctx.reg("bob", bob, "Masse du pendule", [-0.14, 0.1, 0]);

      /* Barrière lumineuse (fourche) */
      const gate = new THREE.Group(); scene.add(gate);
      const gm = H.plastic(0x1f2937), red = H.plastic(0xdc2626);
      const prong1 = H.rbox(0.03, 0.09, 0.025, 0.006, gm); prong1.position.set(0, 0, 0.06);
      const prong2 = prong1.clone(); prong2.position.z = -0.06;
      const bridge = H.box(0.03, 0.025, 0.145, gm, 0, -0.055, 0);
      const led1 = H.cyl(0.006, 0.006, 0.004, red, 0, 0.0, 0.047); led1.rotation.x = Math.PI / 2;
      const beamMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.095, 6), beamMat); beam.rotation.x = Math.PI / 2;
      const post = H.cyl(0.007, 0.007, 1, steel, 0, 0, 0, 12); const footG = H.cyl(0.05, 0.055, 0.015, dark, 0, 0, 0);
      gate.add(prong1, prong2, bridge, led1, beam);
      scene.add(post, footG);
      st.gate = gate; st.gatePost = post; st.gateFoot = footG; st.beam = beam;
      ctx.reg("gate", gate, "Barrière lumineuse", [0.15, -0.07, 0.06]);

      /* Chronomètre électronique */
      const chrono = new THREE.Group(); chrono.position.set(0.45, TY, 0.12); chrono.rotation.y = 0.35; scene.add(chrono);
      const body = H.rbox(0.26, 0.14, 0.09, 0.015, H.plastic(0x2d3e52)); body.position.y = 0.07; chrono.add(body);
      const scr = H.screen(0.2, 0.065, 512, 166, (g, w, h, t, sub) => H.lcd(g, w, h, [{ t: t, size: 0.5, y: 0.42 }, { t: sub, size: 0.2, y: 0.84, color: "#9fe8cf", align: "left" }]));
      scr.mesh.position.set(0, 0.09, 0.046); chrono.add(scr.mesh); st.scr = scr;
      const brand = H.text("CHRONO · BARRIÈRE", 0.2, 0.02, { color: "#9fb6d1", size: 0.7 }); brand.position.set(0, 0.035, 0.046); chrono.add(brand);
      ["#22c55e", "#ef4444", "#f2b31b"].forEach((c, i) => { const b = H.cyl(0.009, 0.009, 0.01, H.plastic(new THREE.Color(c)), -0.06 + i * 0.06, 0.142, 0.01); chrono.add(b); });
      ctx.reg("chrono", chrono, "Chronomètre électronique", [0, 0.2, 0]);
      // câble barrière → chronomètre
      st.cable = null;

      TP.layout(ctx);
    },

    /* repositionne fil, masse, barrière quand L ou m change */
    layout(ctx) {
      const { H, THREE, scene } = ctx, st = ctx.state, TY = H.TY;
      const L = ctx.ctrl.L, M = MASSES[ctx.ctrl.m];
      st.r = M.r; st.Leff = L + M.r;
      st.string.scale.y = L;
      st.bob.scale.setScalar(M.r / 0.025); st.bob.position.y = -st.Leff;
      st.bob.material.color.setHex(M.c);
      const yb = PIV[1] - st.Leff;
      st.gate.position.set(PIV[0], yb, PIV[2]);
      const ph = yb - 0.0675 - TY; st.gatePost.scale.y = ph; st.gatePost.position.set(PIV[0], TY + ph / 2, PIV[2]);
      st.gateFoot.position.set(PIV[0], TY + 0.0075, PIV[2]);
      if (st.cable) { scene.remove(st.cable); st.cable.geometry.dispose(); }
      st.cable = H.tube([[0, TY + 0.012, PIV[2] + 0.05], [0.15, TY + 0.012, 0.0], [0.25, TY + 0.012, 0.1], [0.36, TY + 0.04, 0.1]], 0.004, H.plastic(0x111827));
      scene.add(st.cable);
    },

    onControl(ctx, id) {
      const st = ctx.state; st.touched = true;
      if (id === "L" || id === "m") TP.layout(ctx);
      if (id === "th0" && st.phase === "ecarte") { st.target = ctx.ctrl.th0 * deg; st.anim = true; }
    },

    onAction(ctx, id) {
      const st = ctx.state, ch = st.chrono;
      if (id === "ecarter") { st.phase = "ecarte"; st.target = ctx.ctrl.th0 * deg; st.anim = true; st.omega = 0; }
      if (id === "lacher") { st.phase = "oscille"; st.omega = 0; st.everReleased = true; ctx.toast("Pendule lâché. Laissez-le se stabiliser puis lancez la mesure.", "info", 2500); }
      if (id === "mesure") { Object.assign(ch, { armed: true, running: false, n: 0, t: 0, done: false, recorded: false }); }
      if (id === "stop") { st.phase = "repos"; st.target = 0; st.anim = true; st.omega = 0; ch.armed = false; ch.running = false; }
    },

    update(ctx, dt) {
      const st = ctx.state, ch = st.chrono, p = ctx.params;
      if (st.anim) { // mouvement « à la main »
        const d = st.target - st.theta; st.theta += Math.sign(d) * Math.min(Math.abs(d), dt * 1.4);
        if (Math.abs(d) < 1e-4) { st.theta = st.target; st.anim = false; }
      }
      if (st.phase === "oscille") {
        const n = 10, h = dt / n;
        for (let i = 0; i < n; i++) {
          const prev = st.theta;
          const a = th => -(p.g / st.Leff) * Math.sin(th);
          // Runge-Kutta 2 avec amortissement visqueux léger
          const k1t = st.omega, k1w = a(st.theta) - 2 * p.gamma * st.omega;
          const mt = st.theta + k1t * h / 2, mw = st.omega + k1w * h / 2;
          st.theta += mw * h; st.omega += (a(mt) - 2 * p.gamma * mw) * h;
          st.sim += h;
          // passage par la verticale → barrière lumineuse
          if (prev !== 0 && Math.sign(prev) !== Math.sign(st.theta)) {
            const tc = st.sim - h + h * prev / (prev - st.theta);
            st.flash = 0.12;
            if (ch.armed) {
              if (!ch.running) { ch.running = true; ch.start = tc; ch.n = 0; }
              else { ch.n++; if (ch.n >= 20) { ch.value = tc - ch.start; ch.t = ch.value; ch.running = false; ch.armed = false; ch.done = true; st.everMeasured = true; ctx.toast("Mesure terminée : 10 périodes en " + ch.value.toFixed(3).replace(".", ",") + " s. Enregistrez-la.", "success", 3500); } }
            }
          }
        }
        if (ch.running) ch.t = st.sim - ch.start;
      }
      st.pg.rotation.z = st.theta;
      st.flash = Math.max(0, (st.flash || 0) - dt);
      st.beam.material.opacity = st.flash > 0 ? 0.95 : 0.25;
      // écran du chronomètre
      const txt = (ch.running || ch.done ? ch.t : 0).toFixed(3).replace(".", ",") + " s";
      const sub = ch.armed && !ch.running ? "ATTENTE PASSAGE…" : ch.running ? "MESURE  " + Math.floor(ch.n / 2) + " / 10 T" : ch.done ? "TERMINÉ · 10 T" : "PRÊT";
      const key = txt + sub;
      if (key !== st.scr.last) { st.scr.last = key; st.scr.redraw(txt, sub); }
    },

    instruments(ctx) {
      const st = ctx.state, ch = st.chrono;
      return [
        { l: "Longueur du fil L", v: ctx.ctrl.L.toFixed(3).replace(".", ","), u: "m" },
        { l: "Masse", v: String(ctx.ctrl.m), u: "g" },
        { l: "Amplitude réglée θ0", v: String(ctx.ctrl.th0), u: "°" },
        { l: "Angle instantané θ", v: (st.theta / deg >= 0 ? "+" : "") + (st.theta / deg).toFixed(1).replace(".", ","), u: "°" },
        { l: "Chronomètre (10 T)", v: (ch.running || ch.done ? ch.t : 0).toFixed(3).replace(".", ","), u: "s", hl: true },
        { l: "Périodes comptées", v: Math.floor(ch.n / 2) + " / 10", u: "" }
      ];
    },

    steps: [
      { t: "Ouvrez l'onglet <b>Réglages</b> : choisissez une longueur L et une amplitude θ0 ≤ 15°.", done: c => !!c.state.touched },
      { t: "Cliquez sur <b>Écarter à θ0</b> puis sur <b>Lâcher</b>.", done: c => !!c.state.everReleased },
      { t: "Lancez <b>Mesurer 10 périodes</b> : la barrière lumineuse déclenche et arrête le chronomètre.", done: c => !!c.state.everMeasured },
      { t: "Ouvrez l'onglet <b>Mesures</b> et cliquez sur <b>Enregistrer la mesure</b>.", done: (c, r) => r.length >= 1 },
      { t: "Recommencez pour <b>au moins 6 longueurs</b> différentes entre 0,20 m et 1,20 m (θ0 ≤ 15°, m = 100 g).", done: (c, r) => new Set(r.filter(x => x.th0 <= 15).map(x => x.L)).size >= 6 },
      { t: "Pour une longueur fixée, testez <b>3 amplitudes</b> (10°, 30°, 45°) et <b>2 masses</b>.", done: (c, r) => new Set(r.map(x => x.th0)).size >= 3 && new Set(r.map(x => x.m)).size >= 2 },
      { t: "Passez à l'<b>exploitation</b> : tracez T² = f(L) et déduisez g." }
    ],
    minRows: 6,
    columns: [
      { key: "L", label: "L", unit: "m", digits: 2 },
      { key: "th0", label: "θ0", unit: "°", digits: 0 },
      { key: "m", label: "m", unit: "g", digits: 0 },
      { key: "t10", label: "10 T", unit: "s", digits: 3 },
      { key: "T", label: "T", unit: "s", digits: 4 }
    ],

    record(ctx) {
      const ch = ctx.state.chrono;
      if (!ch.done) return { error: "Aucune mesure disponible : lancez d'abord « Mesurer 10 périodes » et attendez la fin du comptage." };
      if (ch.recorded) return { error: "Cette mesure est déjà enregistrée. Lancez une nouvelle mesure." };
      ch.recorded = true;
      const t10 = Math.round((ch.value + ctx.E.noise(0.004)) * 1000) / 1000;
      return { row: { L: ctx.ctrl.L, th0: ctx.ctrl.th0, m: ctx.ctrl.m, t10, T: t10 / 10 } };
    },

    analyze(rows, params) {
      const small = rows.filter(r => r.th0 <= 15), big = rows.filter(r => r.th0 > 15);
      const pts = small.map(r => [r.L, r.T * r.T]);
      const fit = Plot.linreg(pts);
      const gData = fit ? 4 * Math.PI * Math.PI / fit.a : null;
      return {
        plot: {
          xLabel: "Longueur du fil L (m)", yLabel: "T² (s²)", zeroX: true, zeroY: true, legendLeft: true,
          series: [{ name: "θ0 ≤ 15°", points: pts, color: "#0e3a66" }].concat(big.length ? [{ name: "θ0 > 15°", points: big.map(r => [r.L, r.T * r.T]), color: "#dc2626" }] : []),
          lines: fit ? [{ a: fit.a, b: fit.b, color: "#f2b31b", label: "Régression T² = a·L + b" }] : []
        },
        computed: fit ? [
          { label: "Pente a", value: fit.a, unit: "s²/m", digits: 4 },
          { label: "Ordonnée à l'origine b", value: fit.b, unit: "s²", digits: 4 },
          { label: "Coefficient r²", value: fit.r2, unit: "", digits: 5 },
          { label: "Points utilisés (θ0 ≤ 15°)", value: pts.length, unit: "", digits: 0 }
        ] : [{ label: "Régression impossible", value: pts.length, unit: "point(s) à θ0 ≤ 15°", digits: 0 }],
        expected: { label: "g = 4π² / a", value: params.g, unit: "m/s²", digits: 3, tol: 0.02, data: gData },
        note: "Seuls les points mesurés aux petites amplitudes (θ0 ≤ 15°) sont utilisés pour la régression. À vous de calculer g à partir de la pente."
      };
    },
    questions: [
      { id: "q1", label: "1. La période dépend-elle de la masse suspendue ? Justifiez avec vos mesures." },
      { id: "q2", label: "2. Comment évolue la période lorsque θ0 augmente ? Pourquoi limite-t-on θ0 à 15° ?" },
      { id: "q3", label: "3. Que représente l'ordonnée à l'origine b de la droite T² = f(L) ?" }
    ],

    tour: [
      { title: "Bienvenue au TP du pendule simple", text: "Objectif : mesurer la période <b>T</b> d'un pendule simple et en déduire l'intensité de la pesanteur <b>g</b> grâce à la relation <span class='val'>T = 2π√(L/g)</span>. Cette visite présente le matériel, les réglages et les valeurs à mesurer.", cam: [[1.5, 2.1, 2.6], [0, 1.7, -0.2]] },
      { title: "Le statif (potence)", text: "Une tige verticale fixée sur un socle lourd porte une <b>noix de serrage</b> et une potence horizontale. Le fil est accroché au point de suspension fixe.", focus: "stand", cam: [[0.9, 2.5, 0.9], [0, 2.2, -0.4]] },
      { title: "Le pendule : fil + masse", text: "Un fil fin et inextensible de longueur <b>L</b> porte une masse sphérique. Trois masses sont disponibles : <span class='val'>50 g</span> aluminium, <span class='val'>100 g</span> laiton, <span class='val'>200 g</span> cuivre. Le centre de la sphère se trouve à <b>L + r</b> du point de suspension.", focus: "bob", cam: [[0.55, 2.0, 0.75], [0, 1.85, -0.15]] },
      { title: "Le rapporteur", text: "Placé juste derrière le fil, il permet de lire l'angle d'écartement <b>θ0</b> par rapport à la verticale. Pour rester dans l'approximation des petites oscillations, on travaille avec <span class='val'>θ0 ≤ 15°</span>.", focus: "protractor", cam: [[0.25, 2.3, 0.45], [0, 2.3, -0.15]] },
      { title: "La règle graduée", text: "Elle sert à vérifier la longueur du fil <b>L</b>, mesurée du point de suspension jusqu'au point d'attache de la sphère. Graduations en centimètres, chiffres en décimètres.", focus: "ruler", cam: [[0.6, 2.0, 0.6], [0, 1.95, -0.48]] },
      { title: "La barrière lumineuse", text: "Une fourche émet un faisceau infrarouge coupé à chaque passage de la sphère par la verticale. <b>Deux passages = une période.</b> Sa position suit automatiquement la longueur du fil.", focus: "gate", cam: [[0.5, 2.0, 0.55], [0, 1.85, -0.15]] },
      { title: "Le chronomètre électronique", text: "Relié à la barrière, il mesure la durée de <b>10 périodes</b> avec une résolution de <span class='val'>1 ms</span>. Mesurer 10 périodes divise l'incertitude sur T par 10.", focus: "chrono", cam: [[0.95, 1.35, 0.95], [0.45, 1.0, 0.12]] },
      { title: "Onglet Réglages", text: "Réglez <b>L</b> (0,20 à 1,20 m), <b>θ0</b> et la <b>masse</b>, puis utilisez les boutons : <b>Écarter à θ0</b> → <b>Lâcher</b> → <b>Mesurer 10 périodes</b>. Les réglages sont verrouillés pendant les oscillations.", panel: "#tab-ctrl", tab: "ctrl" },
      { title: "Instruments en direct", text: "Ce panneau affiche en permanence la longueur, la masse, l'angle instantané et la lecture du <b>chronomètre</b>. C'est la valeur surlignée en jaune que vous enregistrez.", panel: "#instrPanel" },
      { title: "Valeurs à mesurer", text: "Pour chaque mesure, notez <b>L</b>, <b>θ0</b>, <b>m</b> et la durée <b>10 T</b> ; la période T est calculée. Il faut <b>au moins 6 longueurs</b> différentes entre 0,20 m et 1,20 m, puis tester l'influence de θ0 et de la masse.", panel: "#tab-meas", tab: "meas" },
      { title: "À vous de jouer !", text: "Les consignes se cocheront automatiquement. Vous pouvez relancer cette visite à tout moment avec le bouton <b>Visite guidée</b> en haut à gauche de la scène.", cam: [[1.45, 1.9, 2.45], [0.12, 1.62, -0.12]], tab: "steps" }
    ]
  };
  window.TP_DEFS[TP.code] = TP;
})();
